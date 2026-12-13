"""
Ephora Native Desktop App Builder (macOS .app Bundle, Linux .desktop, Windows .bat)
Builds a double-clickable desktop application in ./dist/ with zero extra packaging dependencies:
  - macOS: ./dist/Ephora.app (Retina .icns icon + Info.plist + native launcher)
  - Linux: ./dist/Ephora.desktop + ./dist/ephora-desktop launcher
  - Windows: ./dist/Ephora-Desktop.bat
"""

import io
import math
import os
import platform
import plistlib
import shutil
import stat
import struct
import sys
from pathlib import Path

from PIL import Image, ImageDraw

BASE_DIR = Path(__file__).resolve().parent
DIST_DIR = BASE_DIR / "dist"


def render_ephora_icon_png(size: int = 1024) -> Image.Image:
    """Renders Ephora's signature indigo-violet-cyan hexagonal emblem at high DPI."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    pad = int(size * 0.06)
    radius = int(size * 0.22)
    draw.rounded_rectangle(
        [pad, pad, size - pad, size - pad],
        radius=radius,
        fill=(11, 16, 32, 255),
        outline=(99, 102, 241, 120),
        width=max(2, size // 128),
    )

    cx, cy = size * 0.5, size * 0.5
    hex_r = size * 0.31
    pts = []
    for i in range(6):
        angle = math.radians(-90 + i * 60)
        pts.append((cx + hex_r * math.cos(angle), cy + hex_r * math.sin(angle)))

    stroke_w = max(4, int(size * 0.048))
    for i in range(6):
        p1 = pts[i]
        p2 = pts[(i + 1) % 6]
        col = (99, 102, 241, 255) if i < 2 else ((139, 92, 246, 255) if i < 4 else (6, 182, 212, 255))
        draw.line([p1, p2], fill=col, width=stroke_w)

    spoke_inner = size * 0.165
    spoke_outer = size * 0.235
    spoke_w = max(3, int(size * 0.034))
    for i in range(6):
        angle = math.radians(-90 + i * 60)
        x1 = cx + spoke_inner * math.cos(angle)
        y1 = cy + spoke_inner * math.sin(angle)
        x2 = cx + spoke_outer * math.cos(angle)
        y2 = cy + spoke_outer * math.sin(angle)
        draw.line([(x1, y1), (x2, y2)], fill=(226, 232, 240, 255), width=spoke_w)

    core_r = int(size * 0.125)
    draw.ellipse([cx - core_r, cy - core_r, cx + core_r, cy + core_r], fill=(99, 102, 241, 255))
    inner_r = int(size * 0.065)
    draw.ellipse([cx - inner_r, cy - inner_r, cx + inner_r, cy + inner_r], fill=(6, 182, 212, 255))
    return img


def build_macos_app_bundle() -> Path:
    app_dir = DIST_DIR / "Ephora.app"
    contents_dir = app_dir / "Contents"
    macos_dir = contents_dir / "MacOS"
    res_dir = contents_dir / "Resources"

    if app_dir.exists():
        shutil.rmtree(app_dir)
    macos_dir.mkdir(parents=True, exist_ok=True)
    res_dir.mkdir(parents=True, exist_ok=True)

    # Generate modern Retina Apple .icns (ic07=128, ic08=256, ic09=512, ic10=1024 PNG chunks)
    master_icon = render_ephora_icon_png(1024)
    icns_path = res_dir / "Ephora.icns"
    chunks = []
    for ostype, px in ((b"ic07", 128), (b"ic08", 256), (b"ic09", 512), (b"ic10", 1024)):
        buf = io.BytesIO()
        resized = master_icon if px == 1024 else master_icon.resize((px, px), Image.Resampling.LANCZOS)
        resized.save(buf, format="PNG")
        png_bytes = buf.getvalue()
        chunks.append(struct.pack(">4sI", ostype, len(png_bytes) + 8) + png_bytes)
    body = b"".join(chunks)
    icns_path.write_bytes(struct.pack(">4sI", b"icns", len(body) + 8) + body)

    info_plist = {
        "CFBundleName": "Ephora",
        "CFBundleDisplayName": "Ephora",
        "CFBundleIdentifier": "dev.ephora.desktop",
        "CFBundleVersion": "3.0.0",
        "CFBundleShortVersionString": "3.0.0",
        "CFBundlePackageType": "APPL",
        "CFBundleExecutable": "Ephora",
        "CFBundleIconFile": "Ephora",
        "NSHighResolutionCapable": True,
        "LSMinimumSystemVersion": "12.0",
    }
    with open(contents_dir / "Info.plist", "wb") as fp:
        plistlib.dump(info_plist, fp)

    python_bin = sys.executable
    launcher_script = f"""#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
mkdir -p "$HOME/.ephora"
cd "{BASE_DIR}" || exit 1
exec "{python_bin}" "{BASE_DIR / 'desktop.py'}" "$@" >> "$HOME/.ephora/desktop.log" 2>&1
"""
    exec_path = macos_dir / "Ephora"
    exec_path.write_text(launcher_script, encoding="utf-8")
    exec_path.chmod(exec_path.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    return app_dir


def build_linux_launcher() -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    icon_png = DIST_DIR / "ephora.png"
    render_ephora_icon_png(256).save(icon_png)

    desktop_entry = DIST_DIR / "Ephora.desktop"
    desktop_entry.write_text(
        f"""[Desktop Entry]
Type=Application
Name=Ephora
Comment=Local-First Multi-Provider AI Desktop Workspace
Exec="{sys.executable}" "{BASE_DIR / 'desktop.py'}"
Path={BASE_DIR}
Icon={icon_png}
Terminal=false
Categories=Development;Utility;
""",
        encoding="utf-8",
    )
    desktop_entry.chmod(0o755)
    return desktop_entry


def build_windows_launcher() -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    bat_path = DIST_DIR / "Ephora-Desktop.bat"
    bat_path.write_text(
        f'@echo off\r\ncd /d "{BASE_DIR}"\r\nstart "" "{sys.executable}" "{BASE_DIR / "desktop.py"}"\r\n',
        encoding="utf-8",
    )
    return bat_path


def main() -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    sys_name = platform.system()
    if sys_name == "Darwin":
        out = build_macos_app_bundle()
        print(f"Built native macOS Desktop Bundle: {out}")
        print("You can double-click dist/Ephora.app in Finder or drag it to /Applications.")
    elif sys_name == "Windows":
        out = build_windows_launcher()
        print(f"Built Windows Desktop Launcher: {out}")
    else:
        out = build_linux_launcher()
        print(f"Built Linux Desktop Entry: {out}")


if __name__ == "__main__":
    main()
