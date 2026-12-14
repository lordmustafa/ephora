"""
Ephora Desktop Runtime — Local-First Multi-Provider AI Desktop Application
Launches Ephora's local loopback FastAPI engine (with ~/.ephora/session_vault.json
auto-persistence) and opens a native desktop window:
  1. Native OS WebView (Cocoa WebKit / EdgeWebView2 / GTK) via pywebview if installed,
     including native Always-on-Top window pinning and native folder picker bridge.
  2. Standalone chromeless Native App-Mode Desktop Window on macOS, Windows, and Linux.
"""

import argparse
import json
import multiprocessing
import os
import platform
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path
from typing import Optional

import uvicorn

from app import app as ephora_fastapi_app

BASE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))


def ensure_stdio_streams() -> None:
    """Redirects stdout/stderr to ~/.ephora/desktop.log when running as a frozen GUI app (--noconsole)."""
    if sys.stdout is not None and sys.stderr is not None:
        return
    try:
        log_dir = Path.home() / ".ephora"
        log_dir.mkdir(parents=True, exist_ok=True)
        log_fp = open(log_dir / "desktop.log", "a", encoding="utf-8", buffering=1)
        if sys.stdout is None:
            sys.stdout = log_fp
        if sys.stderr is None:
            sys.stderr = log_fp
    except OSError:
        pass


def is_ephora_running_on_port(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/status", timeout=0.6) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return data.get("app") == "Ephora"
    except Exception:
        pass
    return False


def find_free_port(preferred: int = 8000) -> int:
    if preferred > 0:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            if sock.connect_ex(("127.0.0.1", preferred)) != 0:
                return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def wait_until_server_ready(port: int, timeout_sec: float = 12.0) -> bool:
    deadline = time.monotonic() + timeout_sec
    while time.monotonic() < deadline:
        if is_ephora_running_on_port(port):
            return True
        time.sleep(0.12)
    return False


class EphoraDesktopBridge:
    """JavaScript <-> Native OS bridge exposed when running inside pywebview."""

    def __init__(self) -> None:
        self._window = None
        self._on_top = False

    def bind_window(self, win) -> None:
        self._window = win

    def toggle_always_on_top(self) -> bool:
        if self._window is None:
            return False
        self._on_top = not self._on_top
        try:
            self._window.on_top = self._on_top
        except Exception:
            pass
        return self._on_top

    def pick_workspace_folder(self) -> Optional[str]:
        if self._window is None:
            return None
        try:
            import webview  # type: ignore

            chosen = self._window.create_file_dialog(webview.FOLDER_DIALOG)
            if chosen and len(chosen) > 0:
                return str(chosen[0])
        except Exception:
            pass
        return None

    def reveal_vault(self) -> bool:
        vpath = Path(os.getenv("EPHORA_VAULT_PATH", str(Path.home() / ".ephora" / "session_vault.json"))).expanduser()
        vpath.parent.mkdir(parents=True, exist_ok=True)
        target = str(vpath if vpath.is_file() else vpath.parent)
        sys_name = platform.system()
        try:
            if sys_name == "Darwin":
                cmd = ["open", "-R", target] if vpath.is_file() else ["open", target]
                subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            elif sys_name == "Windows":
                subprocess.Popen(["explorer", str(vpath.parent)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                subprocess.Popen(["xdg-open", str(vpath.parent)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        except OSError:
            return False


def find_windows_browser_executables() -> list[str]:
    candidates: list[str] = []
    for cmd_name in ("msedge", "chrome"):
        found = shutil.which(cmd_name)
        if found:
            candidates.append(found)
    roots = [
        os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"),
        os.environ.get("ProgramFiles", r"C:\Program Files"),
        os.environ.get("LOCALAPPDATA", ""),
    ]
    rel_paths = [
        r"Microsoft\Edge\Application\msedge.exe",
        r"Google\Chrome\Application\chrome.exe",
        r"BraveSoftware\Brave-Browser\Application\brave.exe",
    ]
    for r in roots:
        if not r:
            continue
        for rel in rel_paths:
            full = os.path.join(r, rel)
            if os.path.isfile(full) and full not in candidates:
                candidates.append(full)
    return candidates


def launch_native_app_window(url: str, width: int = 1380, height: int = 880) -> bool:
    system = platform.system()
    size_arg = f"--window-size={width},{height}"

    if system == "Darwin":
        mac_browsers = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
        ]
        for binary in mac_browsers:
            if os.path.exists(binary):
                try:
                    subprocess.Popen(
                        [binary, f"--app={url}", size_arg],
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL,
                    )
                    return True
                except OSError:
                    continue
    elif system == "Windows":
        creation_flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        for binary in find_windows_browser_executables():
            try:
                subprocess.Popen(
                    [binary, f"--app={url}", size_arg],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    creationflags=creation_flags,
                )
                return True
            except OSError:
                continue
    else:
        for binary in ("google-chrome", "chromium-browser", "chromium", "brave-browser", "microsoft-edge"):
            try:
                subprocess.Popen(
                    [binary, f"--app={url}", size_arg],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                return True
            except OSError:
                continue
    return False


def run_smoke_test(port: int) -> int:
    smoke_out = os.getenv("EPHORA_SMOKE_OUT", "").strip()
    if not wait_until_server_ready(port, timeout_sec=15.0):
        msg = "SMOKE_TEST_FAIL: Local FastAPI server did not become ready in time."
        print(msg)
        if smoke_out:
            Path(smoke_out).write_text(msg, encoding="utf-8")
        return 1
    with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=5.0) as resp:
        html = resp.read().decode("utf-8", errors="replace")
        if resp.status != 200 or "Ephora" not in html:
            msg = "SMOKE_TEST_FAIL: Root UI HTML check failed."
            print(msg)
            if smoke_out:
                Path(smoke_out).write_text(msg, encoding="utf-8")
            return 1
    msg = f"SMOKE_TEST_OK: Ephora Desktop verified on http://127.0.0.1:{port}"
    print(msg)
    if smoke_out:
        Path(smoke_out).write_text(msg, encoding="utf-8")
    return 0


def main() -> None:
    ensure_stdio_streams()
    try:
        os.chdir(str(BASE_DIR))
    except OSError:
        pass

    parser = argparse.ArgumentParser(description="Ephora Local Desktop Application")
    parser.add_argument("--port", type=int, default=int(os.getenv("PORT", "8000")), help="Preferred local loopback port")
    parser.add_argument("--new-port", action="store_true", help="Always allocate a fresh port instead of reusing running local server")
    parser.add_argument("--companion", action="store_true", help="Launch in compact 500x780 Companion Window dimensions")
    parser.add_argument("--headless", action="store_true", help="Start local desktop server without opening a GUI window")
    parser.add_argument("--smoke-test", action="store_true", help="Boot embedded engine, verify UI and API health, and exit 0")
    args = parser.parse_args()

    win_w = 500 if args.companion else 1380
    win_h = 780 if args.companion else 880

    reused_existing = False
    if not args.new_port and not args.smoke_test and is_ephora_running_on_port(args.port):
        port = args.port
        reused_existing = True
    else:
        port = find_free_port(0 if args.smoke_test else args.port)

    url = f"http://127.0.0.1:{port}"
    server_thread: Optional[threading.Thread] = None

    if not reused_existing:
        server_thread = threading.Thread(
            target=uvicorn.run,
            kwargs={
                "app": ephora_fastapi_app,
                "host": "127.0.0.1",
                "port": port,
                "log_level": "warning",
                "log_config": None,
            },
            daemon=True,
        )
        server_thread.start()
        wait_until_server_ready(port)

    if args.smoke_test:
        raise SystemExit(run_smoke_test(port))

    vault_path = Path(os.getenv("EPHORA_VAULT_PATH", str(Path.home() / ".ephora" / "session_vault.json"))).expanduser()
    print(f"Ephora Desktop v3.0 running locally at {url}")
    print(f"Local JSON Session & Secrets Vault: {vault_path}")

    if args.headless:
        if server_thread is not None:
            try:
                while server_thread.is_alive():
                    time.sleep(1)
            except KeyboardInterrupt:
                print("\nEphora Desktop stopped.")
        return

    try:
        import webview  # type: ignore

        bridge = EphoraDesktopBridge()
        win = webview.create_window(
            "Ephora — Local AI Desktop Workspace",
            url,
            js_api=bridge,
            width=win_w,
            height=win_h,
            min_size=(420, 560),
            text_select=True,
        )
        bridge.bind_window(win)
        webview.start()
        sys.exit(0)
    except Exception:
        if not launch_native_app_window(url, width=win_w, height=win_h):
            webbrowser.open(url)
        if server_thread is not None:
            try:
                while server_thread.is_alive():
                    time.sleep(1)
            except KeyboardInterrupt:
                print("\nShutting down Ephora Desktop. Your session is safely stored in ~/.ephora/session_vault.json.")


if __name__ == "__main__":
    multiprocessing.freeze_support()
    main()
