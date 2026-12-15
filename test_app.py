import base64
import io
import os
import re
import stat
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient
from PIL import Image

import app as ephora_app


class FakeStreamResponse:
    def __init__(self, status_code: int, lines: list[str], raw_body: bytes = b""):
        self.status_code = status_code
        self._lines = lines
        self._raw_body = raw_body

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc, tb):
        return False

    async def aiter_lines(self):
        for line in self._lines:
            yield line

    async def aread(self):
        return self._raw_body


class EphoraWorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(ephora_app.app)

    def test_no_emojis_and_no_studio_word_anywhere(self):
        emoji_pattern = re.compile(
            "["
            "\U0001F300-\U0001F9FF"
            "\U0001FA00-\U0001FAFF"
            "\U00002600-\U000027BF"
            "]"
        )
        base = Path(ephora_app.__file__).resolve().parent
        for rel in (
            "templates/index.html",
            "static/app.js",
            "static/style.css",
            "static/manifest.json",
            "desktop.py",
            "build_desktop.py",
            "docs/index.html",
            "docs/style.css",
            "README.md",
            "app.py",
        ):
            raw = (base / rel).read_text(encoding="utf-8")
            if rel in ("templates/index.html", "static/app.js", "static/style.css", "docs/index.html", "docs/style.css"):
                m = emoji_pattern.search(raw)
                self.assertIsNone(m, f"Unexpected emoji in {rel}")

            # Strip Google's official domain URL aistudio.google.com before checking for any 'studio' or 'استوديو' words
            scrubbed = raw.replace("aistudio.google.com", "")
            self.assertNotIn("studio", scrubbed.lower(), f"Found prohibited word 'studio' in {rel}")
            self.assertNotIn("استوديو", scrubbed, f"Found prohibited word 'استوديو' in {rel}")

    def test_memory_panel_and_builders_present_in_html(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        for marker in (
            'id="side-inspector" class="side-inspector collapsed"',
            'id="topbar-menu-btn"',
            'id="topbar-dropdown"',
            'id="insp-tab-memory"',
            'id="insp-tab-tools"',
            'id="insp-tab-preview"',
            'data-view="providers"',
            'id="prov-screen-directory"',
            'id="prov-screen-detail"',
            'id="prov-pane-models"',
            'id="prov-pane-guide"',
            'id="prov-tour-stepper"',
            'data-view="plugins"',
            'data-view="skills"',
            'data-view="workflows"',
            'data-view="images"',
            'data-view="video"',
            'id="skills-screen-list"',
            'id="skills-screen-create"',
            'id="generate-skill-ai-btn"',
            'id="wf-screen-list"',
            'id="wf-screen-create"',
            'id="generate-wf-ai-btn"',
            'id="stats-screen-local"',
            'id="stats-screen-cloud"',
        ):
            self.assertIn(marker, res.text)
        self.assertNotIn("صارم", res.text)

        base = Path(ephora_app.__file__).resolve().parent
        js = (base / "static/app.js").read_text(encoding="utf-8")
        html_ids = set(re.findall(r'id="([^"]+)"', res.text))
        js_ids = set(re.findall(r'\$\("([^"]+)"\)', js)) - {"send-img-to-chat-btn"}
        self.assertEqual(js_ids - html_ids, set(), f"Missing HTML IDs referenced in app.js: {js_ids - html_ids}")

    def test_providers_catalog_and_status(self):
        res = self.client.get("/api/providers")
        self.assertEqual(res.status_code, 200)
        ids = {p["id"] for p in res.json()["data"]}
        for expected in ("openrouter", "gemini", "groq", "cerebras", "mistral", "github", "huggingface", "ollama", "custom"):
            self.assertIn(expected, ids)

        status = self.client.get("/api/status")
        self.assertEqual(status.status_code, 200)
        self.assertTrue(status.json()["zero_storage"])
        self.assertEqual(status.headers.get("X-Ephora-Storage"), "zero-server-persistence")

        for prov in ("openrouter", "gemini", "groq", "pollinations", "ollama"):
            exp = self.client.get(f"/api/providers/explorer?provider={prov}")
            self.assertEqual(exp.status_code, 200)
            body = exp.json()
            self.assertEqual(body["provider"], prov)
            self.assertGreater(len(body["free_models"]), 0, f"Expected free models for {prov}")
            if prov != "ollama":
                self.assertGreater(len(body["paid_models"]), 0, f"Expected paid models for {prov}")

    def test_generic_provider_chat_streaming_and_ssrf_guard(self):
        sse_lines = [
            'data: {"model":"llama-3.3-70b-versatile","choices":[{"delta":{"content":"Fast Groq stream!"}}],"usage":{"total_tokens":14}}',
            "data: [DONE]",
        ]

        def fake_stream(self_client, method, url, **kwargs):
            self.assertEqual(url, "https://api.groq.com/openai/v1/chat/completions")
            return FakeStreamResponse(200, sse_lines)

        with patch.object(httpx.AsyncClient, "stream", new=fake_stream):
            res = self.client.post(
                "/api/chat",
                headers={"X-API-Key": "gsk_test"},
                json={
                    "provider": "groq",
                    "model": "llama-3.3-70b-versatile",
                    "messages": [{"role": "user", "content": "Hi"}],
                },
            )
            self.assertEqual(res.status_code, 200)
            self.assertIn("Fast Groq stream!", res.text)

        blocked = self.client.post(
            "/api/chat",
            headers={"X-API-Key": "any"},
            json={
                "provider": "custom",
                "base_url": "https://169.254.169.254/v1",
                "model": "x",
                "messages": [{"role": "user", "content": "Hi"}],
            },
        )
        self.assertEqual(blocked.status_code, 400)

    def test_multi_provider_media_models_and_generation(self):
        # Verify distinct image & video model lists per provider
        for kind in ("image", "video"):
            seen_first_ids = set()
            for prov in ("pollinations", "gemini", "openrouter", "huggingface", "groq"):
                res = self.client.get(f"/api/media/models?kind={kind}&provider={prov}")
                self.assertEqual(res.status_code, 200)
                items = res.json()["data"]
                self.assertGreater(len(items), 0, f"Empty {kind} models for {prov}")
                seen_first_ids.add((prov, items[0]["id"]))
            self.assertEqual(len(seen_first_ids), 5)

        # Verify JSON Scene Blueprint -> SVG image compilation via Google Gemini native :generateContent
        fake_gemini_blueprint = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"sky":["#0f172a","#1e1b4b","#4f46e5"],"ambient_glow":"#818cf8","horizon_y":0.68,"ground":["#111827","#030712"],"sun_or_moon":{"show":true,"x":0.65,"y":0.3,"r":0.1,"color":"#e0e7ff"},"atmosphere":"stars","layers":[{"kind":"planet","color":"#4f46e5","accent":"#c7d2fe","x":0.5,"y":0.45,"scale":1.1,"opacity":0.95},{"kind":"mountains","color":"#1e293b","accent":"#6366f1","x":0.5,"y":0.72,"scale":1.0,"opacity":0.95}]}'
                            }
                        ]
                    }
                }
            ]
        }

        class FakeJsonResp:
            def __init__(self, status_code, payload):
                self.status_code = status_code
                self._payload = payload
                self.text = httpx.Response(status_code, json=payload).text
                self.headers = {"content-type": "application/json"}

            def json(self):
                return self._payload

        async def fake_post(self_client, url, **kwargs):
            return FakeJsonResp(200, fake_gemini_blueprint)

        with patch.object(httpx.AsyncClient, "post", new=fake_post):
            img_res = self.client.post(
                "/api/media/image",
                headers={"X-API-Key": "AIza_test"},
                json={
                    "provider": "gemini",
                    "model": "svg:gemini-3.5-flash-lite",
                    "prompt": "Glowing indigo planet",
                    "width": 1024,
                    "height": 1024,
                },
            )
            self.assertEqual(img_res.status_code, 200)
            self.assertTrue(img_res.json()["data_url"].startswith("data:image/svg+xml;base64,"))
            self.assertEqual(img_res.json()["provider"], "Google Gemini")

        # Verify animated motion video + storyboard generation
        fake_motion_reply = {
            "model": "google/gemma-3-27b-it:free",
            "choices": [
                {
                    "message": {
                        "content": (
                            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">'
                            '<rect width="1280" height="720" fill="#0b1020"/>'
                            '<circle cx="640" cy="360" r="90" fill="#f59e0b">'
                            '<animate attributeName="r" values="80;110;80" dur="3s" repeatCount="indefinite"/>'
                            "</circle></svg>\n---STORYBOARD---\nSlow aerial dolly shot at sunset."
                        )
                    }
                }
            ],
        }

        async def fake_motion_post(self_client, url, **kwargs):
            return FakeJsonResp(200, fake_motion_reply)

        with patch.object(httpx.AsyncClient, "post", new=fake_motion_post):
            vid_res = self.client.post(
                "/api/media/video",
                headers={"X-API-Key": "sk-or-test"},
                json={
                    "provider": "openrouter",
                    "model": "motion:google/gemma-3-27b-it:free",
                    "prompt": "Golden sunset waves",
                    "width": 1280,
                    "height": 720,
                },
            )
            self.assertEqual(vid_res.status_code, 200)
            vdata = vid_res.json()
            self.assertEqual(vdata["kind"], "motion_svg")
            self.assertIn("<animate", vdata["svg_markup"])
            self.assertIn("Slow aerial dolly shot", vdata["storyboard"])

        # Verify blueprint return on video generation + stateless in-memory animated GIF encoding
        with patch.object(httpx.AsyncClient, "post", new=fake_post):
            vid_bp_res = self.client.post(
                "/api/media/video",
                headers={"X-API-Key": "AIza_test"},
                json={
                    "provider": "gemini",
                    "model": "motion:gemini-3.5-flash-lite",
                    "prompt": "Glowing indigo planet",
                    "width": 1280,
                    "height": 720,
                },
            )
            self.assertEqual(vid_bp_res.status_code, 200)
            self.assertIsInstance(vid_bp_res.json().get("blueprint"), dict)

        frames_b64 = []
        for c in ((15, 23, 42), (79, 70, 229), (245, 158, 11)):
            buf = io.BytesIO()
            Image.new("RGB", (160, 90), color=c).save(buf, format="PNG")
            frames_b64.append("data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii"))

        gif_res = self.client.post("/api/media/encode-gif", json={"frames": frames_b64, "fps": 10})
        self.assertEqual(gif_res.status_code, 200)
        gbody = gif_res.json()
        self.assertTrue(gbody["data_url"].startswith("data:image/gif;base64,"))
        raw_gif = base64.b64decode(gbody["data_url"].split(",", 1)[1])
        self.assertTrue(raw_gif.startswith(b"GIF89a"))
        self.assertEqual(gbody["frames_count"], 3)

    def test_typography_and_no_broken_legacy_links(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("IBM+Plex+Sans+Arabic", res.text)
        for broken in (
            "LTX-Video-Playground",
            "spaces/tencent/HunyuanVideo",
            "spaces/Wan-AI/Wan2.1",
            "github.com/marketplace/models",
        ):
            self.assertNotIn(broken, res.text)

    def test_local_json_vault_and_workspace_security(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            vault_file = Path(tmpdir) / "vault_dir" / "session_vault.json"
            secret_env = Path(tmpdir) / ".env"
            secret_env.write_text("SECRET_TOKEN=topsecret", encoding="utf-8")
            sample_py = Path(tmpdir) / "hello.py"
            sample_py.write_text("print('Hello Ephora Desktop!')\n", encoding="utf-8")

            with patch.dict(os.environ, {"EPHORA_VAULT_PATH": str(vault_file)}):
                init_get = self.client.get("/api/vault")
                self.assertEqual(init_get.status_code, 200)
                self.assertTrue(init_get.json()["enabled"])
                self.assertFalse(init_get.json()["exists"])

                put_res = self.client.put(
                    "/api/vault",
                    json={
                        "activeProvider": "openrouter",
                        "storageMode": "vault",
                        "providerConfigs": {"openrouter": {"apiKey": "sk-or-test-local"}},
                        "threads": [{"id": "th_1", "title": "Saved Desktop Session", "messages": []}],
                    },
                )
                self.assertEqual(put_res.status_code, 200)
                self.assertTrue(vault_file.is_file())
                if os.name != "nt":
                    file_mode = stat.S_IMODE(vault_file.stat().st_mode)
                    self.assertEqual(file_mode, 0o600)

                read_back = self.client.get("/api/vault")
                self.assertEqual(read_back.status_code, 200)
                vdoc = read_back.json()["vault"]
                self.assertEqual(vdoc["providerConfigs"]["openrouter"]["apiKey"], "sk-or-test-local")
                self.assertEqual(vdoc["threads"][0]["title"], "Saved Desktop Session")

                # Workspace file listing must expose hello.py and hide .env & vault files
                ws_list = self.client.post("/api/workspace/list", json={"folder": tmpdir})
                self.assertEqual(ws_list.status_code, 200)
                listed_names = {f["rel_path"] for f in ws_list.json()["files"]}
                self.assertIn("hello.py", listed_names)
                self.assertNotIn(".env", listed_names)

                ws_read = self.client.post("/api/workspace/read", json={"folder": tmpdir, "rel_path": "hello.py"})
                self.assertEqual(ws_read.status_code, 200)
                self.assertIn("Hello Ephora Desktop!", ws_read.json()["content"])

                # Sensitive .env and path traversal ../ must be strictly rejected
                blocked_env = self.client.post("/api/workspace/read", json={"folder": tmpdir, "rel_path": ".env"})
                self.assertEqual(blocked_env.status_code, 403)
                blocked_trav = self.client.post("/api/workspace/read", json={"folder": tmpdir, "rel_path": "../app.py"})
                self.assertEqual(blocked_trav.status_code, 403)

                del_res = self.client.delete("/api/vault")
                self.assertEqual(del_res.status_code, 200)
                self.assertFalse(vault_file.exists())

            with patch.dict(os.environ, {"EPHORA_DISABLE_LOCAL_VAULT": "true"}):
                disabled_put = self.client.put("/api/vault", json={"activeProvider": "openrouter"})
                self.assertEqual(disabled_put.status_code, 403)


if __name__ == "__main__":
    unittest.main()
