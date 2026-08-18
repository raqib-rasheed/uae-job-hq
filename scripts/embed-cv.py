#!/usr/bin/env python3
"""Embed cv/uae-frontend/main.tex into tracker/cv-master.js for file:// copy-paste."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
tex = (root / "cv/uae-frontend/main.tex").read_text(encoding="utf-8")
(root / "tracker/cv-master.js").write_text(
    "window.CV_MASTER_TEX = " + json.dumps(tex) + ";\n",
    encoding="utf-8",
)
print("Wrote tracker/cv-master.js")
