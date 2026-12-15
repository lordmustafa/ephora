# Ephora — Local-First Multi-Provider AI Desktop & Web Workspace

**Ephora** *(Ephemeral + Agora)* is an open-source, local-first multi-provider AI desktop application and web workspace built with Python & FastAPI. Connect **9+ free and local AI providers** — **OpenRouter**, **Google Gemini**, **GroqCloud**, **Cerebras**, **Mistral AI**, **GitHub Models**, **Hugging Face**, **Pollinations AI**, **Local Ollama**, or **any Generic OpenAI-Compatible Endpoint** — attach **local project files**, generate **AI Skills and Multi-Step Workflows**, preview **live interactive HTML/SVG/Mermaid artifacts** side-by-side, and export **multi-format AI videos (`MP4`, `WebM`, `GIF`, `HTML5`, `SVG`)**.

- **Official Website & Downloads (Cloudflare)**: [https://ephora.m0stafa.dev](https://ephora.m0stafa.dev)
- **GitHub Pages Mirror**: [https://lordmustafa.github.io/ephora/](https://lordmustafa.github.io/ephora/)
- **Latest Desktop Installers (Releases)**: [https://github.com/lordmustafa/ephora/releases/latest](https://github.com/lordmustafa/ephora/releases/latest)
- **Source Repository**: [https://github.com/lordmustafa/ephora](https://github.com/lordmustafa/ephora)

---

## Direct Desktop Installers (Zero Python Setup Required)

| Platform | Primary Installer | Alternate Formats | One-Line Terminal Install |
| --- | --- | --- | --- |
| **macOS 12+** *(Apple Silicon & Intel)* | [**Ephora-macOS.dmg**](https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-macOS.dmg) | [`.pkg` Installer](https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-macOS-Installer.pkg) · [`.zip` App](https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-macOS.zip) | `curl -fsSL https://ephora.m0stafa.dev/install.sh \| bash` |
| **Windows 10 / 11** *(64-bit)* | [**Ephora-Windows-Setup.exe**](https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-Windows-Setup.exe) | [Portable `.zip`](https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-Windows-Portable.zip) · [`SHA256SUMS.txt`](https://github.com/lordmustafa/ephora/releases/latest/download/SHA256SUMS.txt) | `irm https://ephora.m0stafa.dev/install.ps1 \| iex` |

---

## Key Desktop & Privacy Capabilities

1. **Protected Local JSON Session & Secrets Vault (`~/.ephora/session_vault.json`)**:
   - Automatically persists your added provider API keys, conversation threads, compacted memory summaries, custom skills, and workflows in a local JSON file inside your home directory (`~/.ephora/session_vault.json`) with owner-only `0600` permissions (`0700` directory) and atomic writes.
   - Stored strictly outside the repository so your secrets can never be accidentally committed to Git.
   - Switch anytime between **Local JSON Vault Mode**, **Browser-Only Mode**, or **Temporary RAM-Only Mode**, plus a **1-Click Panic Wipe**.
   - When deployed remotely, localhost-only vault and filesystem endpoints automatically disable themselves to preserve **Zero-Cloud-Server-Storage**.

2. **Desktop-Grade Productivity (Inspired by Claude Desktop, ChatGPT Desktop & Antigravity)**:
   - **Local Project Workspace Explorer (`Cmd/Ctrl + Shift + F` or `/files`)**: Browse and attach source files directly from any local project folder (with automatic blocking of `.env` and secret files), plus drag-and-drop file attachment and clipboard image paste.
   - **Companion Focus Mode (`Cmd/Ctrl + .`) & Native Always-on-Top**: Compact distraction-free window mode for side-by-side coding, plus native window pinning when running via `pywebview`.
   - **Command Palette (`Cmd/Ctrl + K`) & Rich Hotkeys**: `Cmd+N` (New Chat), `Cmd+,` (Vault & Privacy Settings), `Cmd+I` (Memory & Live Preview Inspector), `Cmd+.` (Companion Mode).
   - **Split-Pane Live Preview & Smart Context Memory**: Live interactive rendering for `HTML`, `SVG`, and `Mermaid` diagrams, GFM Markdown tables, real-time token budget meter, sliding-window optimization, and 1-click AI memory compaction (`/compact`).

3. **AI Providers Hub, Skills & Workflows Builders, and 5-Format Video Exporter**:
   - **Providers Hub**: Interactive Free vs. Paid models explorer + 4-step account creation & key setup walkthroughs for every provider.
   - **AI-Powered Builders**: Describe any behavioral rule or multi-step pipeline in one sentence and let your connected AI build the Skill or Workflow automatically.
   - **Multi-Provider Media & 5-Format Video Export**: Generate raster/vector images and export animated video scenes + director storyboards as **MP4 (`.mp4`)**, **HD WebM (`.webm`)**, **Animated GIF (`.gif`)**, **Standalone HTML5 (`.html`)**, or **Vector SVG (`.svg`)**.
   - **Bilingual Arabic (`RTL`) & English (`LTR`) UI**: Crafted with `IBM Plex Sans Arabic`, `Plus Jakarta Sans`, `JetBrains Mono`, Dark/Light themes, and crisp inline vector SVG icons.

---

## Quick Start (Local Desktop App & Native macOS `.app` Bundle)

```bash
git clone https://github.com/lordmustafa/ephora.git
cd ephora
pip install -r requirements.txt

# Launch Ephora Local Desktop Window:
python3 desktop.py

# Optional: Install pywebview for native OS WebKit window + Always-on-Top pinning:
pip install pywebview
python3 desktop.py

# Build a double-clickable native Desktop App in ./dist/ (dist/Ephora.app on macOS):
python3 build_desktop.py
```

Or run the local web server directly:

```bash
python3 -m uvicorn app:app --host 127.0.0.1 --port 8000
```

---

## Running Tests

```bash
python3 -m unittest -v test_app.py
```

---

## License

Released under the [MIT License](LICENSE).
