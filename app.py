"""One more click: an interactive dot-growing puzzle built with Streamlit.

The game runs client-side inside a single full-viewport component so the
animations never get interrupted by Streamlit reruns. Python's job is to load
message.txt from the repository, keep it in st.session_state, and inject it
into the page. The text is only shown after the player clicks "Reveal Your Surprise".
"""
import json
import re
from urllib.parse import quote_plus
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

# ---- Message font: change these two lines to restyle ONLY the message text ----
# Any family from https://fonts.google.com works (type the name exactly, e.g. "Reenie Beanie",
# "Gloria Hallelujah", "Playfair Display", "Special Elite"). The weight must exist for that
# font (400 and 700 are the usual ones), otherwise the browser falls back to a default font.
# Fonts already on people's devices (see SYSTEM_FONTS) need no download.
MESSAGE_FONT = "Times New Roman"
MESSAGE_FONT_WEIGHT = 400
# -------------------------------------------------------------------------------

# Built-in fonts: used straight from the device, with similar fallbacks for Android/Linux.
SYSTEM_FONTS = {
    "times new roman": '"Times New Roman", Times, "Liberation Serif", "Noto Serif", serif',
    "georgia": 'Georgia, "Noto Serif", serif',
    "arial": 'Arial, Helvetica, "Liberation Sans", sans-serif',
    "courier new": '"Courier New", Courier, "Liberation Mono", monospace',
    "verdana": "Verdana, Geneva, sans-serif",
}

BASE_DIR = Path(__file__).resolve().parent
ASSETS = BASE_DIR / "assets"
MESSAGE_FILE = BASE_DIR / "message.txt"
FALLBACK = (
    "Couldn't load the message.\n"
    "Make sure message.txt is in the repo next to app.py and isn't empty."
)

st.set_page_config(
    page_title="One more click",
    page_icon="🔵",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Remove Streamlit chrome and stretch the game iframe over the whole viewport.
st.markdown(
    """
    <style>
    #MainMenu, header, footer, [data-testid="stToolbar"], [data-testid="stDecoration"],
    [data-testid="stSidebar"], [data-testid="stSidebarCollapsedControl"],
    [data-testid="collapsedControl"], [data-testid="stStatusWidget"] { display: none !important; }
    html, body, .stApp, [data-testid="stAppViewContainer"], .main { background:#05060f !important; overflow:hidden !important; }
    .block-container, [data-testid="stMainBlockContainer"] { padding:0 !important; max-width:100% !important; }
    iframe { position:fixed !important; inset:0; width:100vw !important; height:100vh !important;
             height:100dvh !important; border:0 !important; z-index:999999; }
    </style>
    """,
    unsafe_allow_html=True,
)


def read_file(path: Path):
    try:
        return path.read_text(encoding="utf-8")
    except Exception:
        return None


def load_message():
    """Return (text, ok). Never raises."""
    text = read_file(MESSAGE_FILE)
    if text is None or not text.strip():
        return FALLBACK, False
    return text.strip("\n"), True


# Persist across reruns so the same page content is sent each time
# (identical HTML means the component is not remounted and the game keeps its state).
if "message" not in st.session_state:
    st.session_state.message, st.session_state.message_ok = load_message()

def read_asset(name: str):
    """Look in assets/ first, then next to app.py (flat repo layout)."""
    for folder in (ASSETS, BASE_DIR):
        text = read_file(folder / name)
        if text:
            return text
    return None


css = read_asset("styles.css") or ""
js = read_asset("script.js") or ""

if not css or not js:
    st.error("styles.css or script.js is missing. Put both in the repository, next to app.py or inside an assets/ folder.")
    st.stop()


def js_json(value) -> str:
    # "</" would let the text close the <script> tag early.
    return json.dumps(value, ensure_ascii=False).replace("</", "<\\/")


PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" rel="stylesheet">
@@FONTLINK@@
<style>:root{--msg-font:@@FONT@@;--msg-weight:@@WEIGHT@@}
@@CSS@@</style></head>
<body>
<main class="stage" id="stage">
  <div class="wrap" id="wrap"><button class="dot" id="dot" aria-label="Click the dot to make it grow"></button></div>
</main>
<div class="hud" id="hud">
  <div class="bar"><i id="bar"></i></div>
  <p class="count" id="count">0 of 24</p>
</div>
<section class="done" id="done" aria-live="polite">
  <h1>Done.</h1>
  <p>Go ahead, press it.</p>
  <button class="reveal" id="reveal">Reveal Your Surprise</button>
</section>
<section class="msg" id="msg" aria-live="polite"><div class="lines" id="lines"></div></section>
<div class="glow" id="glow" aria-hidden="true"></div>
<canvas id="fx" aria-hidden="true"></canvas>
<script>window.__MESSAGE__ = @@MESSAGE@@; window.__MESSAGE_OK__ = @@OK@@;</script>
<script>@@JS@@</script>
</body></html>"""

# Single pass, so placeholders are never matched inside the inserted CSS/JS/message text.
_font = re.sub(r"[^A-Za-z0-9 ]", "", MESSAGE_FONT).strip() or "Caveat"
_weight = int(MESSAGE_FONT_WEIGHT)
_system = SYSTEM_FONTS.get(_font.lower())
_parts = {
    "CSS": css,
    "JS": js,
    "MESSAGE": js_json(st.session_state.message),
    "OK": "true" if st.session_state.message_ok else "false",
    "FONT": _system or f'"{_font}"',
    "WEIGHT": str(_weight),
    "FONTLINK": "" if _system else
    f'<link href="https://fonts.googleapis.com/css2?family={quote_plus(_font)}:wght@{_weight}&display=swap" rel="stylesheet">',
}
html = re.sub(r"@@(\w+)@@", lambda m: _parts[m.group(1)], PAGE)

components.html(html, height=700, scrolling=False)
