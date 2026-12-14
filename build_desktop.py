"""
Ephora Cross-Platform Native Desktop & Installer Builder (macOS & Windows & Linux)
Supports two modes:
  1. Default local mode (`python3 build_desktop.py`):
     Builds instant zero-dependency local desktop app bundles & launchers in ./dist/.
  2. Standalone redistributable installer mode (`python3 build_desktop.py --standalone`):
     Uses PyInstaller + native OS packaging tools to build self-contained installers
     requiring zero Python installation on the target machine:
       - macOS:   dist/Ephora-macOS.dmg + dist/Ephora-macOS-Installer.pkg + dist/Ephora.app
       - Windows: dist/Ephora-Windows-Setup.exe (Inno Setup) + dist/Ephora-Windows-Portable.zip
       - Linux:   dist/Ephora-Linux-x64.tar.gz + dist/Ephora.desktop
"""

import argparse
import io
import math
import os
import platform
import plistlib
import shutil
import stat
import struct
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Optional

from PIL import Image, ImageDraw

APP_VERSION = "3.0.0"
APP_BUNDLE_ID = "dev.ephora.desktop"
BASE_DIR = Path(__file__).resolve().parent
DIST_DIR = BASE_DIR / "dist"
ICONS_DIR = DIST_DIR / "icons"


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


def generate_all_icons() -> dict[str, Path]:
    """Generates macOS .icns, Windows .ico, and Linux .png icons in dist/icons/."""
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    master = render_ephora_icon_png(1024)

    # 1. macOS Retina .icns
    icns_path = ICONS_DIR / "Ephora.icns"
    chunks = []
    for ostype, px in ((b"ic07", 128), (b"ic08", 256), (b"ic09", 512), (b"ic10", 1024)):
        buf = io.BytesIO()
        resized = master if px == 1024 else master.resize((px, px), Image.Resampling.LANCZOS)
        resized.save(buf, format="PNG")
        png_bytes = buf.getvalue()
        chunks.append(struct.pack(">4sI", ostype, len(png_bytes) + 8) + png_bytes)
    body = b"".join(chunks)
    icns_path.write_bytes(struct.pack(">4sI", b"icns", len(body) + 8) + body)

    # 2. Windows Multi-Resolution .ico
    ico_path = ICONS_DIR / "Ephora.ico"
    ico_base = master.resize((256, 256), Image.Resampling.LANCZOS)
    ico_base.save(
        ico_path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )

    # 3. High-DPI .png
    png_path = ICONS_DIR / "ephora.png"
    master.resize((512, 512), Image.Resampling.LANCZOS).save(png_path, format="PNG")

    return {"icns": icns_path, "ico": ico_path, "png": png_path}


def write_inno_setup_script(app_folder: Path, ico_path: Path, output_dir: Path) -> Path:
    """Generates an Inno Setup 6 installer script for Ephora-Windows-Setup.exe."""
    iss_path = DIST_DIR / "Ephora-Windows.iss"
    app_src = str(app_folder.resolve())
    ico_src = str(ico_path.resolve())
    out_src = str(output_dir.resolve())
    license_src = str((BASE_DIR / "LICENSE").resolve())

    iss_content = f"""; Ephora Windows Native Installer Script (Inno Setup 6)
[Setup]
AppId={{{{8E4B52E9-72C0-4D31-9E55-EF04A3000001}}}}
AppName=Ephora
AppVersion={APP_VERSION}
AppVerName=Ephora {APP_VERSION}
AppPublisher=Ephora Open-Source
AppPublisherURL=https://ephora.m0stafa.dev
AppSupportURL=https://github.com/lordmustafa/ephora
AppUpdatesURL=https://github.com/lordmustafa/ephora/releases
DefaultDirName={{autopf}}\\Ephora
DefaultGroupName=Ephora
DisableProgramGroupPage=yes
LicenseFile={license_src}
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir={out_src}
OutputBaseFilename=Ephora-Windows-Setup
SetupIconFile={ico_src}
UninstallDisplayIcon={{app}}\\Ephora.exe
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{{cm:CreateDesktopIcon}}"; GroupDescription: "{{cm:AdditionalIcons}}"

[Files]
Source: "{app_src}\\*"; DestDir: "{{app}}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{{autoprograms}}\\Ephora"; Filename: "{{app}}\\Ephora.exe"
Name: "{{autodesktop}}\\Ephora"; Filename: "{{app}}\\Ephora.exe"; Tasks: desktopicon

[Run]
Filename: "{{app}}\\Ephora.exe"; Description: "Launch Ephora"; Flags: nowait postinstall skipifsilent
"""
    iss_path.write_text(iss_content, encoding="utf-8")
    return iss_path


def run_pyinstaller(icon_path: Path) -> Path:
    """Runs PyInstaller to produce a standalone frozen Ephora desktop bundle."""
    sep = ";" if platform.system() == "Windows" else ":"
    build_tmp = BASE_DIR / "build" / "pyinstaller"
    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--noconfirm",
        "--clean",
        "--onedir",
        "--windowed",
        "--name",
        "Ephora",
        "--icon",
        str(icon_path),
        "--distpath",
        str(DIST_DIR),
        "--workpath",
        str(build_tmp),
        "--specpath",
        str(build_tmp),
        "--add-data",
        f"{BASE_DIR / 'templates'}{sep}templates",
        "--add-data",
        f"{BASE_DIR / 'static'}{sep}static",
        "--hidden-import",
        "app",
        "--hidden-import",
        "jinja2",
        "--hidden-import",
        "dotenv",
        "--hidden-import",
        "httpx",
        "--collect-data",
        "certifi",
        "--hidden-import",
        "uvicorn.logging",
        "--hidden-import",
        "uvicorn.loops.auto",
        "--hidden-import",
        "uvicorn.protocols.http.auto",
        "--hidden-import",
        "uvicorn.protocols.websockets.auto",
        "--hidden-import",
        "uvicorn.lifespan.on",
    ]
    if platform.system() == "Darwin":
        cmd.extend(["--osx-bundle-identifier", APP_BUNDLE_ID])

    cmd.append(str(BASE_DIR / "desktop.py"))
    print("Running PyInstaller:", " ".join(cmd))
    subprocess.run(cmd, check=True)
    if platform.system() == "Darwin":
        return DIST_DIR / "Ephora.app"
    return DIST_DIR / "Ephora"


def build_macos_local_app_bundle(icns_path: Path) -> Path:
    app_dir = DIST_DIR / "Ephora.app"
    contents_dir = app_dir / "Contents"
    macos_dir = contents_dir / "MacOS"
    res_dir = contents_dir / "Resources"

    if app_dir.exists():
        shutil.rmtree(app_dir)
    macos_dir.mkdir(parents=True, exist_ok=True)
    res_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(icns_path, res_dir / "Ephora.icns")

    info_plist = {
        "CFBundleName": "Ephora",
        "CFBundleDisplayName": "Ephora",
        "CFBundleIdentifier": APP_BUNDLE_ID,
        "CFBundleVersion": APP_VERSION,
        "CFBundleShortVersionString": APP_VERSION,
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


def package_macos_installers(app_dir: Path) -> list[Path]:
    """Creates redistributable macOS .pkg, .dmg, and .zip installers from Ephora.app."""
    outputs: list[Path] = []

    # 0. Native macOS .zip App Archive via ditto (preserves bundle permissions & resources)
    mac_zip_path = DIST_DIR / "Ephora-macOS.zip"
    if mac_zip_path.exists():
        mac_zip_path.unlink()
    if shutil.which("ditto"):
        try:
            subprocess.run(
                ["ditto", "-c", "-k", "--sequesterRsrc", "--keepParent", str(app_dir), str(mac_zip_path)],
                check=True,
            )
            outputs.append(mac_zip_path)
            print(f"Built macOS .zip App Bundle: {mac_zip_path}")
        except subprocess.CalledProcessError as exc:
            print(f"Warning: ditto failed ({exc})")

    # 1. Native macOS .pkg Installer (installs Ephora.app directly to /Applications)
    pkg_path = DIST_DIR / "Ephora-macOS-Installer.pkg"
    if pkg_path.exists():
        pkg_path.unlink()
    if shutil.which("pkgbuild"):
        try:
            subprocess.run(
                [
                    "pkgbuild",
                    "--component",
                    str(app_dir),
                    "--install-location",
                    "/Applications",
                    "--identifier",
                    APP_BUNDLE_ID,
                    "--version",
                    APP_VERSION,
                    str(pkg_path),
                ],
                check=True,
            )
            outputs.append(pkg_path)
            print(f"Built macOS .pkg Installer: {pkg_path}")
        except subprocess.CalledProcessError as exc:
            print(f"Warning: pkgbuild failed ({exc})")

    # 2. Native macOS .dmg Disk Image (with Ephora.app + /Applications drag shortcut)
    dmg_path = DIST_DIR / "Ephora-macOS.dmg"
    if dmg_path.exists():
        dmg_path.unlink()
    if shutil.which("hdiutil"):
        with tempfile.TemporaryDirectory(prefix="ephora_dmg_") as stage_raw:
            stage_dir = Path(stage_raw)
            shutil.copytree(app_dir, stage_dir / "Ephora.app", symlinks=True)
            os.symlink("/Applications", stage_dir / "Applications")
            try:
                subprocess.run(
                    [
                        "hdiutil",
                        "create",
                        "-volname",
                        "Ephora",
                        "-srcfolder",
                        str(stage_dir),
                        "-ov",
                        "-format",
                        "UDZO",
                        str(dmg_path),
                    ],
                    check=True,
                )
                outputs.append(dmg_path)
                print(f"Built macOS .dmg Disk Image: {dmg_path}")
            except subprocess.CalledProcessError as exc:
                print(f"Warning: hdiutil failed ({exc})")

    return outputs


def find_inno_setup_compiler() -> Optional[str]:
    found = shutil.which("ISCC") or shutil.which("iscc")
    if found:
        return found
    for root in (
        os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"),
        os.environ.get("ProgramFiles", r"C:\Program Files"),
    ):
        candidate = os.path.join(root, "Inno Setup 6", "ISCC.exe")
        if os.path.isfile(candidate):
            return candidate
    return None


def package_windows_installers(app_folder: Path, ico_path: Path) -> list[Path]:
    """Creates Ephora-Windows-Setup.exe (via Inno Setup) and Ephora-Windows-Portable.zip."""
    outputs: list[Path] = []
    iss_path = write_inno_setup_script(app_folder, ico_path, DIST_DIR)

    # 1. Portable .zip archive
    zip_base = DIST_DIR / "Ephora-Windows-Portable"
    zip_file = DIST_DIR / "Ephora-Windows-Portable.zip"
    if zip_file.exists():
        zip_file.unlink()
    archived = shutil.make_archive(str(zip_base), "zip", root_dir=str(DIST_DIR), base_dir=app_folder.name)
    outputs.append(Path(archived))
    print(f"Built Windows Portable ZIP: {archived}")

    # 2. Inno Setup .exe Installer
    iscc = find_inno_setup_compiler()
    if iscc:
        subprocess.run([iscc, str(iss_path)], check=True)
        exe_installer = DIST_DIR / "Ephora-Windows-Setup.exe"
        if exe_installer.exists():
            outputs.append(exe_installer)
            print(f"Built Windows Native Setup Installer: {exe_installer}")
    else:
        print(f"Inno Setup compiler (ISCC.exe) not found; generated script at {iss_path}")

    return outputs


def build_windows_local_launcher(ico_path: Path) -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    bat_path = DIST_DIR / "Ephora-Desktop.bat"
    bat_path.write_text(
        f'@echo off\r\ncd /d "{BASE_DIR}"\r\nstart "" "{sys.executable}" "{BASE_DIR / "desktop.py"}"\r\n',
        encoding="utf-8",
    )
    write_inno_setup_script(DIST_DIR, ico_path, DIST_DIR)
    return bat_path


def build_linux_launcher(png_path: Path) -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    desktop_entry = DIST_DIR / "Ephora.desktop"
    desktop_entry.write_text(
        f"""[Desktop Entry]
Type=Application
Name=Ephora
Comment=Local-First Multi-Provider AI Desktop Workspace
Exec="{sys.executable}" "{BASE_DIR / 'desktop.py'}"
Path={BASE_DIR}
Icon={png_path}
Terminal=false
Categories=Development;Utility;
""",
        encoding="utf-8",
    )
    desktop_entry.chmod(0o755)
    return desktop_entry


def main() -> None:
    parser = argparse.ArgumentParser(description="Ephora Native Desktop & Installer Builder")
    parser.add_argument(
        "--standalone",
        action="store_true",
        help="Bundle standalone self-contained native app & OS installers via PyInstaller",
    )
    parser.add_argument(
        "--package-installers",
        action="store_true",
        help="Also package .dmg/.pkg on macOS or .exe/.zip on Windows",
    )
    args = parser.parse_args()

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    icons = generate_all_icons()
    sys_name = platform.system()

    if sys_name == "Darwin":
        if args.standalone:
            app_dir = run_pyinstaller(icons["icns"])
            # Ad-hoc codesign so macOS Gatekeeper / Apple Silicon runs cleanly without broken signature errors
            if shutil.which("codesign"):
                subprocess.run(["codesign", "--force", "--deep", "--sign", "-", str(app_dir)], check=False)
        else:
            app_dir = build_macos_local_app_bundle(icons["icns"])
        print(f"Built macOS App Bundle: {app_dir}")
        if args.standalone or args.package_installers:
            package_macos_installers(app_dir)
    elif sys_name == "Windows":
        if args.standalone:
            app_folder = run_pyinstaller(icons["ico"])
            package_windows_installers(app_folder, icons["ico"])
        else:
            out = build_windows_local_launcher(icons["ico"])
            print(f"Built Windows Desktop Launcher: {out}")
    else:
        if args.standalone:
            app_folder = run_pyinstaller(icons["png"])
            tar_path = shutil.make_archive(str(DIST_DIR / "Ephora-Linux-x64"), "gztar", root_dir=str(DIST_DIR), base_dir=app_folder.name)
            print(f"Built Linux Standalone Archive: {tar_path}")
        else:
            out = build_linux_launcher(icons["png"])
            print(f"Built Linux Desktop Entry: {out}")


if __name__ == "__main__":
    main()
