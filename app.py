import asyncio
import base64
import datetime
import io
import ipaddress
import json
import os
import platform
import re
import subprocess
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any, AsyncGenerator, Optional, Union

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from PIL import Image
from pydantic import BaseModel, Field

load_dotenv()

APP_NAME = "Ephora"
APP_TAGLINE = "Local-First & Zero-Cloud-Storage Multi-Provider AI Desktop Workspace"
APP_VERSION = "3.0.0"

IS_FROZEN_BUNDLE = bool(getattr(sys, "frozen", False))
BASE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
DEFAULT_WORKSPACE_DIR = Path.home() if IS_FROZEN_BUNDLE else BASE_DIR
DEFAULT_PROVIDER = "openrouter"
DEFAULT_FREE_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free"

ALLOW_SERVER_ENV_KEY = os.getenv("EPHORA_ALLOW_ENV_KEY", "false").lower() in ("1", "true", "yes")
ALLOW_LOCALHOST_PROVIDERS = os.getenv("EPHORA_ALLOW_LOCAL_PROVIDERS", "true").lower() in ("1", "true", "yes")

# Built-in Free AI Providers Catalog + Generic Custom OpenAI-Compatible Support
PROVIDERS_CATALOG: dict[str, dict[str, Any]] = {
    "openrouter": {
        "id": "openrouter",
        "name": "OpenRouter (Free Tier)",
        "badge": "15+ Free Models",
        "base_url": "https://openrouter.ai/api/v1",
        "requires_key": True,
        "key_url": "https://openrouter.ai/settings/keys",
        "key_placeholder": "sk-or-v1-...",
        "default_model": DEFAULT_FREE_MODEL,
        "filter_free_only": True,
        "onboarding_steps": [
            "Open openrouter.ai/settings/keys and sign in with Google or GitHub (free, no credit card needed).",
            "Click 'Create Key', give it any name (e.g. Ephora), and copy the sk-or-v1-... token.",
            "Paste the key below and click 'Verify & Connect' — all :free models work at $0 cost.",
        ],
        "fallback_models": [
            {"id": DEFAULT_FREE_MODEL, "name": "NVIDIA: Nemotron 3 Ultra 550B (free)", "context_length": 131072, "supports_vision": False},
            {"id": "openrouter/free", "name": "OpenRouter: Auto Free Router", "context_length": 131072, "supports_vision": True},
            {"id": "meta-llama/llama-3.3-70b-instruct:free", "name": "Meta: Llama 3.3 70B Instruct (free)", "context_length": 131072, "supports_vision": False},
            {"id": "google/gemma-3-27b-it:free", "name": "Google: Gemma 3 27B Vision (free)", "context_length": 131072, "supports_vision": True},
            {"id": "mistralai/mistral-small-3.1-24b-instruct:free", "name": "Mistral: Small 3.1 24B Vision (free)", "context_length": 128000, "supports_vision": True},
        ],
    },
    "gemini": {
        "id": "gemini",
        "name": "Google Gemini (Free API)",
        "badge": "Free API Quota",
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
        "requires_key": True,
        "key_url": "https://aistudio.google.com/apikey",
        "key_placeholder": "AIzaSy...",
        "default_model": "gemini-3.5-flash-lite",
        "filter_free_only": False,
        "onboarding_steps": [
            "Open the official Google Gemini key page and sign in with your Google account.",
            "Click 'Create API key' (free tier requires zero billing setup) and copy the AIzaSy... key.",
            "Paste it below to unlock Gemini Flash & Pro with native multimodal vision.",
        ],
        "fallback_models": [
            {"id": "gemini-3.5-flash-lite", "name": "Gemini 3.5 Flash-Lite (Fast Free Tier)", "context_length": 1048576, "supports_vision": True},
            {"id": "gemini-flash-lite-latest", "name": "Gemini Flash-Lite Latest (Free Tier)", "context_length": 1048576, "supports_vision": True},
            {"id": "gemini-flash-latest", "name": "Gemini Flash Latest (Free Tier)", "context_length": 1048576, "supports_vision": True},
        ],
    },
    "groq": {
        "id": "groq",
        "name": "GroqCloud (Ultra-Fast Free LPU)",
        "badge": "500+ tok/s Free",
        "base_url": "https://api.groq.com/openai/v1",
        "requires_key": True,
        "key_url": "https://console.groq.com/keys",
        "key_placeholder": "gsk_...",
        "default_model": "llama-3.3-70b-versatile",
        "filter_free_only": False,
        "onboarding_steps": [
            "Open console.groq.com/keys and create a free developer account.",
            "Click 'Create API Key', name it Ephora, and copy the gsk_... key.",
            "Paste it below for instant 500+ tokens/sec streaming on Llama & Qwen models.",
        ],
        "fallback_models": [
            {"id": "llama-3.3-70b-versatile", "name": "Llama 3.3 70B Versatile (Groq Free)", "context_length": 131072, "supports_vision": False},
            {"id": "llama-3.1-8b-instant", "name": "Llama 3.1 8B Instant (Groq Free)", "context_length": 131072, "supports_vision": False},
            {"id": "meta-llama/llama-4-scout-17b-16e-instruct", "name": "Llama 4 Scout 17B Vision (Groq Free)", "context_length": 131072, "supports_vision": True},
            {"id": "qwen/qwen3-32b", "name": "Qwen 3 32B Reasoning (Groq Free)", "context_length": 131072, "supports_vision": False},
        ],
    },
    "cerebras": {
        "id": "cerebras",
        "name": "Cerebras (Wafer-Scale Free)",
        "badge": "1M Free Tok/Day",
        "base_url": "https://api.cerebras.ai/v1",
        "requires_key": True,
        "key_url": "https://cloud.cerebras.ai/",
        "key_placeholder": "csk-...",
        "default_model": "llama-3.3-70b",
        "filter_free_only": False,
        "onboarding_steps": [
            "Go to cloud.cerebras.ai and sign up for the free developer tier (no credit card).",
            "Open the 'API Keys' section and copy your csk-... key.",
            "Paste it below for ultra-fast wafer-scale streaming.",
        ],
        "fallback_models": [
            {"id": "llama-3.3-70b", "name": "Llama 3.3 70B (Cerebras Free)", "context_length": 128000, "supports_vision": False},
            {"id": "llama3.1-8b", "name": "Llama 3.1 8B (Cerebras Free)", "context_length": 128000, "supports_vision": False},
            {"id": "qwen-3-32b", "name": "Qwen 3 32B (Cerebras Free)", "context_length": 128000, "supports_vision": False},
        ],
    },
    "mistral": {
        "id": "mistral",
        "name": "Mistral La Plateforme (Free Tier)",
        "badge": "Experiment Free",
        "base_url": "https://api.mistral.ai/v1",
        "requires_key": True,
        "key_url": "https://console.mistral.ai/api-keys",
        "key_placeholder": "Mistral API key...",
        "default_model": "mistral-small-latest",
        "filter_free_only": False,
        "onboarding_steps": [
            "Open console.mistral.ai and activate the free 'Experiment' plan.",
            "Navigate to 'API Keys' -> 'Create new key' and copy the key.",
            "Paste it below to use Codestral, Pixtral Vision, and Mistral Small for free.",
        ],
        "fallback_models": [
            {"id": "mistral-small-latest", "name": "Mistral Small Latest (Vision)", "context_length": 128000, "supports_vision": True},
            {"id": "codestral-latest", "name": "Codestral Latest (Code Specialist)", "context_length": 256000, "supports_vision": False},
            {"id": "pixtral-12b-2409", "name": "Pixtral 12B Vision", "context_length": 128000, "supports_vision": True},
        ],
    },
    "github": {
        "id": "github",
        "name": "GitHub Models (Free with GitHub)",
        "badge": "Free via GitHub PAT",
        "base_url": "https://models.inference.ai.azure.com",
        "requires_key": True,
        "key_url": "https://github.com/settings/tokens",
        "key_placeholder": "github_pat_... or ghp_...",
        "default_model": "gpt-4o-mini",
        "filter_free_only": False,
        "onboarding_steps": [
            "Open github.com/settings/tokens while logged into any free GitHub account.",
            "Generate a Fine-grained Personal Access Token (with Models read access, or standard empty-scope PAT).",
            "Paste the token below to test GPT-4o-mini, DeepSeek-R1, and Llama 3.3 for free.",
        ],
        "fallback_models": [
            {"id": "gpt-4o-mini", "name": "OpenAI GPT-4o Mini (GitHub Free)", "context_length": 128000, "supports_vision": True},
            {"id": "gpt-4o", "name": "OpenAI GPT-4o (GitHub Rate-Limited Free)", "context_length": 128000, "supports_vision": True},
            {"id": "DeepSeek-R1", "name": "DeepSeek R1 Reasoning (GitHub Free)", "context_length": 64000, "supports_vision": False},
            {"id": "Llama-3.3-70B-Instruct", "name": "Meta Llama 3.3 70B (GitHub Free)", "context_length": 128000, "supports_vision": False},
            {"id": "Phi-4", "name": "Microsoft Phi-4 (GitHub Free)", "context_length": 16384, "supports_vision": False},
        ],
    },
    "huggingface": {
        "id": "huggingface",
        "name": "Hugging Face Router (Free Tier)",
        "badge": "Open-Weights Free",
        "base_url": "https://router.huggingface.co/v1",
        "requires_key": True,
        "key_url": "https://huggingface.co/settings/tokens",
        "key_placeholder": "hf_...",
        "default_model": "Qwen/Qwen2.5-Coder-32B-Instruct",
        "filter_free_only": False,
        "onboarding_steps": [
            "Go to huggingface.co/settings/tokens and sign in for free.",
            "Create a new 'Read' or Fine-grained Inference token starting with hf_...",
            "Paste it below — works for both Chat LLMs and Hugging Face Image synthesis.",
        ],
        "fallback_models": [
            {"id": "Qwen/Qwen2.5-Coder-32B-Instruct", "name": "Qwen 2.5 Coder 32B Instruct", "context_length": 32768, "supports_vision": False},
            {"id": "meta-llama/Llama-3.3-70B-Instruct", "name": "Meta Llama 3.3 70B Instruct", "context_length": 128000, "supports_vision": False},
            {"id": "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B", "name": "DeepSeek R1 Distill Qwen 32B", "context_length": 32768, "supports_vision": False},
        ],
    },
    "ollama": {
        "id": "ollama",
        "name": "Local Ollama / Local Server (Offline)",
        "badge": "100% Local • No Key",
        "base_url": "http://127.0.0.1:11434/v1",
        "requires_key": False,
        "key_url": "https://ollama.com/download",
        "key_placeholder": "Optional (leave empty for local Ollama)",
        "default_model": "llama3.2",
        "filter_free_only": False,
        "onboarding_steps": [
            "Install Ollama (ollama.com) or any local OpenAI-compatible runtime on your computer.",
            "Run 'ollama run llama3.2' (or start your local server on port 11434 / 1234).",
            "No API key required — select Ollama and chat 100% offline!",
        ],
        "fallback_models": [
            {"id": "llama3.2", "name": "Llama 3.2 (Local Ollama)", "context_length": 128000, "supports_vision": False},
            {"id": "qwen2.5-coder", "name": "Qwen 2.5 Coder (Local Ollama)", "context_length": 32768, "supports_vision": False},
            {"id": "deepseek-r1", "name": "DeepSeek R1 (Local Ollama)", "context_length": 64000, "supports_vision": False},
        ],
    },
    "custom": {
        "id": "custom",
        "name": "Custom OpenAI-Compatible API",
        "badge": "Generic Endpoint",
        "base_url": "",
        "requires_key": False,
        "key_url": "",
        "key_placeholder": "Bearer API key (optional for local servers)",
        "default_model": "",
        "filter_free_only": False,
        "onboarding_steps": [
            "Enter any OpenAI-compatible Base URL (e.g. https://api.together.xyz/v1, https://api.deepseek.com/v1, LiteLLM, or vLLM).",
            "Paste your Bearer API key if the endpoint requires authentication.",
            "Enter a default model ID or click Refresh Models to auto-discover /models.",
        ],
        "fallback_models": [],
    },
}

FREE_IMAGE_MODELS = [
    {
        "id": "flux",
        "provider": "pollinations",
        "name": "FLUX.1 Schnell (Free • No Key Needed)",
        "requires_key": False,
    },
    {
        "id": "turbo",
        "provider": "pollinations",
        "name": "SDXL Turbo (Free • Fast Drafts)",
        "requires_key": False,
    },
    {
        "id": "hf:black-forest-labs/FLUX.1-schnell",
        "provider": "huggingface",
        "name": "FLUX.1 Schnell (Hugging Face Free Tier)",
        "requires_key": True,
    },
    {
        "id": "hf:stabilityai/stable-diffusion-xl-base-1.0",
        "provider": "huggingface",
        "name": "Stable Diffusion XL 1.0 (Hugging Face Free Tier)",
        "requires_key": True,
    },
]

app = FastAPI(
    title=f"{APP_NAME} — {APP_TAGLINE}",
    version=APP_VERSION,
    description="Stateless, zero-storage multi-provider open-source AI workspace.",
)

app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(system|user|assistant)$")
    content: Union[str, list[dict[str, Any]]]


class ChatRequest(BaseModel):
    provider: str = DEFAULT_PROVIDER
    base_url: Optional[str] = None
    model: str = DEFAULT_FREE_MODEL
    messages: list[ChatMessage]
    temperature: Optional[float] = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: Optional[int] = Field(default=None, ge=64, le=32768)


class VerifyKeyRequest(BaseModel):
    provider: str = DEFAULT_PROVIDER
    base_url: Optional[str] = None
    model: Optional[str] = None


class ImageGenRequest(BaseModel):
    provider: str = Field(default="pollinations")
    base_url: Optional[str] = None
    prompt: str = Field(..., min_length=1, max_length=2000)
    negative_prompt: Optional[str] = Field(default="")
    model: str = Field(default="flux")
    width: int = Field(default=1024, ge=256, le=1536)
    height: int = Field(default=1024, ge=256, le=1536)
    seed: Optional[int] = Field(default=None)
    enhance: bool = Field(default=False)


class VideoGenRequest(BaseModel):
    provider: str = Field(default="openrouter")
    base_url: Optional[str] = None
    prompt: str = Field(..., min_length=1, max_length=2000)
    model: str = Field(default="")
    width: int = Field(default=1280, ge=256, le=1920)
    height: int = Field(default=720, ge=256, le=1920)
    duration_seconds: int = Field(default=5, ge=3, le=10)


def validate_and_resolve_base_url(provider_id: str, custom_base_url: Optional[str]) -> str:
    """Resolves provider base URL and protects against SSRF in public deployments."""
    raw_url = (custom_base_url or "").strip().rstrip("/")
    if not raw_url:
        preset = PROVIDERS_CATALOG.get(provider_id)
        if not preset or not preset.get("base_url"):
            raise HTTPException(status_code=400, detail="A valid OpenAI-compatible Base URL is required for this provider.")
        raw_url = str(preset["base_url"]).rstrip("/")

    parsed = urllib.parse.urlparse(raw_url)
    if parsed.scheme not in ("https", "http") or not parsed.hostname:
        raise HTTPException(status_code=400, detail="Base URL must start with https:// (or http://localhost for local models).")

    host = parsed.hostname.lower()
    is_loopback = host in ("localhost", "127.0.0.1", "::1")

    if not is_loopback:
        if parsed.scheme != "https":
            raise HTTPException(status_code=400, detail="Remote AI provider Base URLs must use HTTPS.")
        try:
            ip = ipaddress.ip_address(host)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                raise HTTPException(status_code=400, detail="Private network IP addresses are not permitted.")
        except ValueError:
            # Standard domain hostname
            pass
    elif not ALLOW_LOCALHOST_PROVIDERS:
        raise HTTPException(status_code=403, detail="Localhost providers are disabled on this public deployment.")

    return raw_url


def resolve_api_key(
    header_api_key: Optional[str],
    legacy_or_key: Optional[str] = None,
    provider_id: str = DEFAULT_PROVIDER,
    env_var: str = "OPENROUTER_API_KEY",
) -> str:
    direct = (header_api_key or "").strip() or (legacy_or_key or "").strip()
    if direct:
        return direct
    if ALLOW_SERVER_ENV_KEY and provider_id == "openrouter":
        return os.getenv(env_var, "").strip()
    return ""


def build_upstream_headers(api_key: str, provider_id: str, request: Request) -> dict[str, str]:
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    if provider_id == "openrouter":
        headers["HTTP-Referer"] = str(request.base_url).rstrip("/")
        headers["X-Title"] = APP_NAME
    return headers


def is_free_openrouter_model(model_item: dict[str, Any]) -> bool:
    model_id = str(model_item.get("id", ""))
    low = model_id.lower()
    if any(skip in low for skip in ("lyria", "tts", "whisper", "embed", "moderation", "audio")):
        return False
    arch = model_item.get("architecture") or {}
    out_mods = [str(x).lower() for x in (arch.get("output_modalities") or [])]
    if out_mods and "text" not in out_mods:
        return False
    if model_id.endswith(":free") or model_id == "openrouter/free":
        return True
    pricing = model_item.get("pricing") or {}
    try:
        return float(pricing.get("prompt", "1")) == 0.0 and float(pricing.get("completion", "1")) == 0.0
    except (TypeError, ValueError):
        return False


@app.middleware("http")
async def zero_trace_headers(request: Request, call_next):
    response: Response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["X-Ephora-Storage"] = "zero-server-persistence"
    return response


@app.get("/", response_class=HTMLResponse)
async def index(request: Request) -> HTMLResponse:
    has_env = ALLOW_SERVER_ENV_KEY and bool(os.getenv("OPENROUTER_API_KEY", "").strip())
    has_mgmt = ALLOW_SERVER_ENV_KEY and bool(os.getenv("OPENROUTER_MANAGEMENT_KEY", "").strip())
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "app_name": APP_NAME,
            "app_tagline": APP_TAGLINE,
            "app_version": APP_VERSION,
            "default_model": DEFAULT_FREE_MODEL,
            "has_server_key": has_env,
            "has_management_key": has_mgmt,
        },
    )


@app.get("/api/status")
async def api_status(request: Request) -> dict[str, Any]:
    local_ok = is_local_desktop_request(request)
    vpath = get_local_vault_path()
    return {
        "app": APP_NAME,
        "version": APP_VERSION,
        "zero_storage": True,
        "multi_provider": True,
        "desktop_local_mode": local_ok,
        "local_vault_enabled": local_ok,
        "local_vault_path": format_home_display_path(vpath) if local_ok else "",
        "has_server_key": ALLOW_SERVER_ENV_KEY and bool(os.getenv("OPENROUTER_API_KEY", "").strip()),
        "has_management_key": ALLOW_SERVER_ENV_KEY and bool(os.getenv("OPENROUTER_MANAGEMENT_KEY", "").strip()),
        "default_provider": DEFAULT_PROVIDER,
        "default_model": DEFAULT_FREE_MODEL,
    }


@app.get("/api/providers")
async def list_providers() -> dict[str, Any]:
    return {"data": list(PROVIDERS_CATALOG.values()), "image_models": FREE_IMAGE_MODELS}


CURATED_PROVIDER_PAID_MODELS: dict[str, list[dict[str, Any]]] = {
    "openrouter": [
        {"id": "anthropic/claude-sonnet-4", "name": "Anthropic: Claude Sonnet 4", "context_length": 200000, "price": "$3.00 / 1M tok", "capabilities": ["chat", "code", "vision"]},
        {"id": "openai/gpt-5", "name": "OpenAI: GPT-5", "context_length": 400000, "price": "$1.25 / 1M tok", "capabilities": ["chat", "code", "vision", "reasoning"]},
        {"id": "google/gemini-3-pro", "name": "Google: Gemini 3 Pro", "context_length": 1048576, "price": "$1.25 / 1M tok", "capabilities": ["chat", "code", "vision", "reasoning"]},
        {"id": "google/gemini-2.5-flash-image", "name": "Google: Nano Banana (Gemini Flash Image)", "context_length": 131072, "price": "حسب الصورة", "capabilities": ["image"]},
        {"id": "black-forest-labs/flux-3-1-image", "name": "Black Forest Labs: FLUX 3.1 Image", "context_length": None, "price": "حسب الصورة", "capabilities": ["image"]},
        {"id": "deepseek/deepseek-r1", "name": "DeepSeek: R1 Full (Paid High-Throughput)", "context_length": 163840, "price": "$0.55 / 1M tok", "capabilities": ["chat", "code", "reasoning"]},
    ],
    "gemini": [
        {"id": "gemini-3.5-pro", "name": "Gemini 3.5 Pro (Pay-as-you-go)", "context_length": 2097152, "price": "فوترة Google Cloud", "capabilities": ["chat", "code", "vision", "reasoning"]},
        {"id": "gemini-2.5-flash-image", "name": "Gemini Flash Image (صورة نقطية Native)", "context_length": 131072, "price": "فوترة Google Cloud", "capabilities": ["image", "vision"]},
        {"id": "imagen-3.0-generate-002", "name": "Google Imagen 3 (توليد صور احترافية)", "context_length": None, "price": "$0.03 / image", "capabilities": ["image"]},
        {"id": "veo-3.1-fast-generate-preview", "name": "Google Veo 3.1 Fast (توليد فيديو MP4)", "context_length": None, "price": "فوترة Google Cloud", "capabilities": ["video"]},
    ],
    "groq": [
        {"id": "llama-3.3-70b-versatile-pro", "name": "Llama 3.3 70B (Developer Pay-as-you-go — سعة عالية)", "context_length": 131072, "price": "$0.59 / 1M tok", "capabilities": ["chat", "code"]},
        {"id": "deepseek-r1-distill-llama-70b", "name": "DeepSeek R1 Distill Llama 70B (سعة إنتاجية مفتوحة)", "context_length": 131072, "price": "$0.75 / 1M tok", "capabilities": ["chat", "reasoning"]},
        {"id": "whisper-large-v3-turbo", "name": "Whisper Large V3 Turbo (تحويل صوت عالي السعة)", "context_length": None, "price": "$0.04 / hour", "capabilities": ["audio"]},
    ],
    "cerebras": [
        {"id": "qwen-3-235b-a22b", "name": "Qwen 3 235B Wafer-Scale (Developer Tier)", "context_length": 131072, "price": "$0.60 / 1M tok", "capabilities": ["chat", "code", "reasoning"]},
        {"id": "llama-3.3-70b-dedicated", "name": "Llama 3.3 70B Production (+2000 tok/s بلا حدود يومية)", "context_length": 128000, "price": "$0.60 / 1M tok", "capabilities": ["chat", "code"]},
    ],
    "mistral": [
        {"id": "mistral-large-latest", "name": "Mistral Large (أقوى نموذج من Mistral)", "context_length": 131072, "price": "$2.00 / 1M tok", "capabilities": ["chat", "code", "reasoning"]},
        {"id": "mistral-medium-latest", "name": "Mistral Medium 3", "context_length": 131072, "price": "$0.40 / 1M tok", "capabilities": ["chat", "code", "vision"]},
        {"id": "codestral-pro", "name": "Codestral Production (بدون حدود التجربة)", "context_length": 256000, "price": "$0.30 / 1M tok", "capabilities": ["code"]},
    ],
    "github": [
        {"id": "azure-gpt-4o-production", "name": "GPT-4o Production (عبر فوترة Azure / GitHub Models Paid)", "context_length": 128000, "price": "حسب استهلاك Azure", "capabilities": ["chat", "code", "vision"]},
        {"id": "azure-o3-mini", "name": "OpenAI o3-mini / Reasoning (فوترة إنتاجية)", "context_length": 200000, "price": "حسب استهلاك Azure", "capabilities": ["chat", "code", "reasoning"]},
    ],
    "huggingface": [
        {"id": "black-forest-labs/FLUX.1-dev", "name": "FLUX.1 Dev High-Res (اشتراك HF PRO / رصيد إضافي)", "context_length": None, "price": "HF PRO $9/mo", "capabilities": ["image"]},
        {"id": "Wan-AI/Wan2.2-TI2V-5B", "name": "Alibaba Wan 2.2 Video MP4 (رصيد Inference Providers)", "context_length": None, "price": "HF PRO / Pay-as-you-go", "capabilities": ["video"]},
        {"id": "Qwen/Qwen2.5-72B-Instruct-Dedicated", "name": "Dedicated Inference Endpoints (سيرفرات مخصصة)", "context_length": 131072, "price": "حسب الساعة", "capabilities": ["chat", "code"]},
    ],
    "pollinations": [
        {"id": "bytedance-seed/seedream-5-5", "name": "ByteDance Seedream 5.5 (رصيد Pollen)", "context_length": None, "price": "Pollen Credits", "capabilities": ["image"]},
        {"id": "black-forest-labs/flux-3-1-image", "name": "FLUX 3.1 Image (رصيد Pollen)", "context_length": None, "price": "Pollen Credits", "capabilities": ["image"]},
        {"id": "alibaba/wan-2.2-fast", "name": "Alibaba Wan 2.2 Video MP4 (رصيد Pollen)", "context_length": None, "price": "Pollen Credits", "capabilities": ["video"]},
        {"id": "kwaivgi/kling-v4.0-flash", "name": "Kling 4.0 Flash Video MP4 (رصيد Pollen)", "context_length": None, "price": "Pollen Credits", "capabilities": ["video"]},
        {"id": "google/veo-3.1-fast", "name": "Google Veo 3.1 Fast Video MP4 (رصيد Pollen)", "context_length": None, "price": "Pollen Credits", "capabilities": ["video"]},
    ],
    "ollama": [],
    "custom": [
        {"id": "deepseek-chat", "name": "DeepSeek API Official (api.deepseek.com/v1)", "context_length": 128000, "price": "$0.27 / 1M tok", "capabilities": ["chat", "code"]},
        {"id": "together-llama-70b", "name": "Together AI / Fireworks AI Endpoints", "context_length": 131072, "price": "حسب المزود الخارجي", "capabilities": ["chat", "code", "image"]},
    ],
}


@app.get("/api/providers/explorer")
async def explore_provider_models(
    request: Request,
    provider: str = Query(default=DEFAULT_PROVIDER),
    base_url: Optional[str] = Query(default=None),
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    """Returns both Free and Paid models available for a given AI provider (live + curated)."""
    prov = provider.strip().lower()
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=prov)
    paid_out: list[dict[str, Any]] = list(CURATED_PROVIDER_PAID_MODELS.get(prov, []))
    free_out: list[dict[str, Any]] = []
    source = "curated"

    if prov == "openrouter":
        try:
            async with httpx.AsyncClient(timeout=9.0) as client:
                r = await client.get("https://openrouter.ai/api/v1/models")
                if r.status_code == 200:
                    source = "live"
                    raw_list = r.json().get("data") or []
                    live_paid: list[dict[str, Any]] = []
                    for m in raw_list:
                        if not isinstance(m, dict) or not m.get("id"):
                            continue
                        mid = str(m["id"])
                        arch = m.get("architecture") or {}
                        in_mods = [str(x).lower() for x in (arch.get("input_modalities") or [])]
                        out_mods = [str(x).lower() for x in (arch.get("output_modalities") or [])]
                        caps = ["chat"]
                        if "image" in in_mods:
                            caps.append("vision")
                        if "image" in out_mods:
                            caps = ["image"]
                        if any(k in mid.lower() for k in ("coder", "code")):
                            caps.append("code")
                        if any(k in mid.lower() for k in ("r1", "thinking", "o3", "reason")):
                            caps.append("reasoning")

                        if is_free_openrouter_model(m):
                            free_out.append({
                                "id": mid,
                                "name": str(m.get("name") or mid),
                                "context_length": m.get("context_length"),
                                "price": "$0 مجاني",
                                "capabilities": caps,
                            })
                        elif any(
                            lead in mid.lower()
                            for lead in ("anthropic/claude", "openai/gpt-5", "openai/gpt-4.1", "google/gemini-3", "deepseek/deepseek-r1", "x-ai/grok-3", "x-ai/grok-4")
                        ) and len(live_paid) < 14:
                            pricing = m.get("pricing") or {}
                            try:
                                p_per_m = float(pricing.get("prompt") or 0) * 1_000_000
                                price_str = f"${p_per_m:.2f} / 1M tok" if p_per_m > 0 else "مدفوع بالرصيد"
                            except (TypeError, ValueError):
                                price_str = "مدفوع بالرصيد"
                            live_paid.append({
                                "id": mid,
                                "name": str(m.get("name") or mid),
                                "context_length": m.get("context_length"),
                                "price": price_str,
                                "capabilities": caps,
                            })
                    if live_paid:
                        seen_paid = {item["id"] for item in live_paid}
                        for cur in paid_out:
                            if cur["id"] not in seen_paid:
                                live_paid.append(cur)
                        paid_out = live_paid[:16]
        except httpx.HTTPError:
            pass

        if not free_out:
            for fm in PROVIDERS_CATALOG["openrouter"]["fallback_models"]:
                free_out.append({
                    "id": fm["id"],
                    "name": fm["name"],
                    "context_length": fm.get("context_length"),
                    "price": "$0 مجاني",
                    "capabilities": ["chat", "vision"] if fm.get("supports_vision") else ["chat", "code"],
                })
        return {"provider": prov, "free_models": free_out[:24], "paid_models": paid_out, "source": source}

    if prov == "pollinations":
        free_out = [
            {"id": "zimage", "name": "Tongyi Z-Image Turbo", "context_length": None, "price": "$0 بدون مفتاح", "capabilities": ["image"]},
            {"id": "klein", "name": "FLUX.2 Klein 4B", "context_length": None, "price": "$0 بدون مفتاح", "capabilities": ["image"]},
            {"id": "flux", "name": "FLUX.1 Schnell", "context_length": None, "price": "$0 بدون مفتاح", "capabilities": ["image"]},
            {"id": "flux-2-flex", "name": "FLUX.2 Flex", "context_length": None, "price": "$0 بدون مفتاح", "capabilities": ["image"]},
            {"id": "microsoft/mai-image-2.7-flash", "name": "Microsoft MAI Image 2.7 Flash", "context_length": None, "price": "$0 مجاني", "capabilities": ["image"]},
        ]
        try:
            async with httpx.AsyncClient(timeout=7.0) as client:
                r = await client.get("https://gen.pollinations.ai/v1/models")
                if r.status_code == 200:
                    source = "live"
                    seen_f = {x["id"] for x in free_out}
                    for item in (r.json().get("data") or []):
                        mid = str(item.get("id") or "")
                        if not mid or mid.startswith("community/") or mid in seen_f:
                            continue
                        cat = str(item.get("category") or "text")
                        if not item.get("paid_only") and len(free_out) < 14:
                            free_out.append({
                                "id": mid,
                                "name": str(item.get("title") or mid),
                                "context_length": None,
                                "price": "$0 مجاني",
                                "capabilities": ["image"] if cat == "image" else (["video"] if cat == "video" else ["chat"]),
                            })
                            seen_f.add(mid)
        except httpx.HTTPError:
            pass
        return {"provider": prov, "free_models": free_out, "paid_models": paid_out, "source": source}

    # All other providers: reuse list_provider_models for live/curated free tier + curated paid tier
    models_resp = await list_provider_models(
        request=request,
        provider=prov,
        base_url=base_url,
        x_api_key=x_api_key,
        x_openrouter_key=x_openrouter_key,
    )
    source = str(models_resp.get("source") or "curated")
    price_tag = "$0 محلي بالكامل" if prov == "ollama" else ("حسب الرابط المخصص" if prov == "custom" else "$0 حصة مجانية")
    for m in (models_resp.get("data") or [])[:20]:
        caps = ["chat", "code"]
        if m.get("supports_vision"):
            caps.append("vision")
        free_out.append({
            "id": m["id"],
            "name": m.get("name") or m["id"],
            "context_length": m.get("context_length"),
            "price": price_tag,
            "capabilities": caps,
        })

    if prov == "huggingface":
        free_out.append({
            "id": "black-forest-labs/FLUX.1-schnell",
            "name": "FLUX.1 Schnell (توليد صور ضمن الرصيد الشهري المجاني)",
            "context_length": None,
            "price": "$0 رصيد شهري مجاني",
            "capabilities": ["image"],
        })
    elif prov == "custom" and not free_out:
        free_out = [
            {"id": "local-vllm-or-lmserver", "name": "Local vLLM / Local OpenAI Server (http://localhost:...)", "context_length": 128000, "price": "$0 محلي", "capabilities": ["chat", "code"]},
        ]

    return {"provider": prov, "free_models": free_out, "paid_models": paid_out, "source": source}


@app.post("/api/verify-key")
async def verify_provider_key(
    request: Request,
    verify_req: Optional[VerifyKeyRequest] = None,
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
) -> JSONResponse:
    """Statelessly verifies connectivity and credentials for ANY supported or custom provider."""
    provider_id = verify_req.provider if verify_req else DEFAULT_PROVIDER
    custom_base = verify_req.base_url if verify_req else None
    preset = PROVIDERS_CATALOG.get(provider_id, PROVIDERS_CATALOG["custom"])

    base_url = validate_and_resolve_base_url(provider_id, custom_base)
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=provider_id)

    if preset.get("requires_key") and not api_key:
        raise HTTPException(status_code=401, detail="Please enter an API key for this provider.")

    headers = build_upstream_headers(api_key, provider_id, request)
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            if provider_id == "openrouter":
                resp = await client.get(f"{base_url}/auth/key", headers=headers)
                if resp.status_code == 200:
                    data = resp.json().get("data") or {}
                    return JSONResponse(
                        content={
                            "valid": True,
                            "provider": provider_id,
                            "label": data.get("label") or "OpenRouter Key Active",
                        }
                    )
                return JSONResponse(
                    status_code=401,
                    content={"valid": False, "detail": "Invalid or expired OpenRouter API key."},
                )

            if provider_id == "github":
                # GitHub Models validates via a tiny 1-token chat completion probe
                probe_model = (verify_req.model if verify_req and verify_req.model else None) or "gpt-4o-mini"
                resp = await client.post(
                    f"{base_url}/chat/completions",
                    headers=headers,
                    json={"model": probe_model, "messages": [{"role": "user", "content": "hi"}], "max_tokens": 1},
                )
                if resp.status_code == 200:
                    return JSONResponse(content={"valid": True, "provider": provider_id, "label": "GitHub Models Active"})
                return JSONResponse(
                    status_code=401,
                    content={"valid": False, "detail": f"GitHub Models rejected token (HTTP {resp.status_code})."},
                )

            # Standard OpenAI-compatible GET {base_url}/models probe (Gemini, Groq, Cerebras, Mistral, HF, Ollama, Custom)
            resp = await client.get(f"{base_url}/models", headers=headers)
            if resp.status_code == 200:
                models_count = len(resp.json().get("data") or [])
                label = f"Connected ({models_count} models)" if models_count else "Endpoint Connected"
                return JSONResponse(content={"valid": True, "provider": provider_id, "label": label})

            return JSONResponse(
                status_code=401 if resp.status_code in (401, 403) else resp.status_code,
                content={"valid": False, "detail": f"Provider returned HTTP {resp.status_code}. Check your key & URL."},
            )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Could not reach {base_url}: {exc}") from exc


@app.get("/api/models")
async def list_provider_models(
    request: Request,
    provider: str = Query(default=DEFAULT_PROVIDER),
    base_url: Optional[str] = Query(default=None),
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    preset = PROVIDERS_CATALOG.get(provider, PROVIDERS_CATALOG["custom"])
    fallback = preset.get("fallback_models", [])
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=provider)

    try:
        resolved_url = validate_and_resolve_base_url(provider, base_url)
    except HTTPException:
        return {"data": fallback, "provider": provider, "source": "fallback"}

    # If provider requires an API key to even list /models (e.g. Groq, Gemini, Mistral, Cerebras) and user hasn't entered one yet,
    # return curated free models immediately without an unnecessary 401 round-trip.
    if provider != "openrouter" and preset.get("requires_key") and not api_key:
        return {"data": fallback, "provider": provider, "source": "curated"}

    if provider == "github":
        return {"data": fallback, "provider": provider, "source": "curated"}

    headers = build_upstream_headers(api_key, provider, request)
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.get(f"{resolved_url}/models", headers=headers)
            resp.raise_for_status()
            payload = resp.json()
    except (httpx.HTTPError, ValueError):
        return {"data": fallback, "provider": provider, "source": "fallback"}

    raw_models = payload.get("data") if isinstance(payload, dict) else (payload if isinstance(payload, list) else [])
    if not isinstance(raw_models, list):
        raw_models = []

    models_out = []
    filter_free = bool(preset.get("filter_free_only")) and provider == "openrouter"

    for m in raw_models:
        if not isinstance(m, dict) or not m.get("id"):
            continue
        if filter_free and not is_free_openrouter_model(m):
            continue

        model_id = str(m["id"])
        # Normalize Gemini OpenAI-compat ids like "models/gemini-2.5-flash" -> "gemini-2.5-flash"
        if provider == "gemini" and model_id.startswith("models/"):
            model_id = model_id[len("models/"):]

        arch = m.get("architecture") or {}
        modality = arch.get("modality") or ""
        input_mods = arch.get("input_modalities") or []
        supports_vision = (
            "image" in input_mods
            or "image" in str(modality).split("->")[0]
            or any(tag in model_id.lower() for tag in ("vision", "gemini-2", "pixtral", "gpt-4o", "scout"))
        )
        models_out.append(
            {
                "id": model_id,
                "name": m.get("name") or m.get("display_name") or model_id,
                "context_length": m.get("context_length") or m.get("context_window"),
                "supports_vision": supports_vision,
            }
        )

    if not models_out:
        return {"data": fallback, "provider": provider, "source": "fallback"}

    default_id = preset.get("default_model")
    if provider == "openrouter" and DEFAULT_FREE_MODEL not in {m["id"] for m in models_out}:
        models_out.insert(0, fallback[0])

    models_out.sort(
        key=lambda item: (
            0 if item["id"] == default_id else (1 if item["id"] == "openrouter/free" else 2),
            str(item["name"]).lower(),
        )
    )
    return {"data": models_out, "provider": provider, "source": "live"}


@app.post("/api/chat")
async def stream_chat(
    chat_req: ChatRequest,
    request: Request,
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
) -> StreamingResponse:
    provider_id = (chat_req.provider or DEFAULT_PROVIDER).strip()
    preset = PROVIDERS_CATALOG.get(provider_id, PROVIDERS_CATALOG["custom"])
    base_url = validate_and_resolve_base_url(provider_id, chat_req.base_url)
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=provider_id)

    if preset.get("requires_key") and not api_key:
        raise HTTPException(
            status_code=401,
            detail=f"Missing API key for {preset.get('name', provider_id)}. Configure your key in Onboarding or Settings.",
        )

    if not chat_req.messages:
        raise HTTPException(status_code=400, detail="At least one message is required.")

    chosen_model = chat_req.model.strip() or str(preset.get("default_model") or DEFAULT_FREE_MODEL)
    headers = build_upstream_headers(api_key, provider_id, request)

    upstream_payload: dict[str, Any] = {
        "model": chosen_model,
        "stream": True,
        "messages": [m.model_dump() for m in chat_req.messages],
    }
    if chat_req.temperature is not None:
        upstream_payload["temperature"] = chat_req.temperature
    if chat_req.max_tokens is not None:
        upstream_payload["max_tokens"] = chat_req.max_tokens

    async def event_generator() -> AsyncGenerator[str, None]:
        timeout = httpx.Timeout(connect=20.0, read=180.0, write=20.0, pool=20.0)
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                async with client.stream(
                    "POST",
                    f"{base_url}/chat/completions",
                    headers=headers,
                    json=upstream_payload,
                ) as resp:
                    if resp.status_code != 200:
                        raw_err = await resp.aread()
                        decoded = raw_err.decode("utf-8", errors="replace")
                        try:
                            parsed_err = json.loads(decoded)
                            if isinstance(parsed_err, list) and parsed_err:
                                parsed_err = parsed_err[0]
                            err_obj = parsed_err.get("error") if isinstance(parsed_err, dict) else None
                            err_msg = (
                                (err_obj.get("message") if isinstance(err_obj, dict) else err_obj)
                                or (parsed_err.get("detail") if isinstance(parsed_err, dict) else None)
                                or decoded[:400]
                            )
                        except json.JSONDecodeError:
                            err_msg = decoded[:400]
                        yield f"data: {json.dumps({'error': f'Provider error ({resp.status_code}): {err_msg}'})}\n\n"
                        yield "data: [DONE]\n\n"
                        return

                    async for line in resp.aiter_lines():
                        if await request.is_disconnected():
                            break
                        if not line or line.startswith(":"):
                            continue
                        if not line.startswith("data:"):
                            continue

                        data_str = line[5:].strip()
                        if data_str == "[DONE]":
                            yield "data: [DONE]\n\n"
                            break

                        try:
                            chunk = json.loads(data_str)
                        except json.JSONDecodeError:
                            continue

                        if "error" in chunk and chunk["error"]:
                            err_detail = chunk["error"]
                            if isinstance(err_detail, dict):
                                err_detail = err_detail.get("message") or json.dumps(err_detail)
                            yield f"data: {json.dumps({'error': str(err_detail)})}\n\n"
                            continue

                        out_event: dict[str, Any] = {}
                        choices = chunk.get("choices") or []
                        if choices:
                            delta = choices[0].get("delta") or {}
                            content = delta.get("content")
                            reasoning = delta.get("reasoning") or delta.get("reasoning_content")
                            if content:
                                out_event["content"] = content
                            if reasoning:
                                out_event["reasoning"] = reasoning
                            if choices[0].get("finish_reason"):
                                out_event["finish_reason"] = choices[0]["finish_reason"]

                        if chunk.get("model"):
                            out_event["model"] = chunk["model"]
                        if chunk.get("usage"):
                            out_event["usage"] = chunk["usage"]

                        if out_event:
                            yield f"data: {json.dumps(out_event)}\n\n"
        except httpx.HTTPError as exc:
            yield f"data: {json.dumps({'error': f'Network error connecting to {base_url}: {exc}'})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


def compute_aspect_ratio_label(width: int, height: int) -> str:
    if width > height * 1.2:
        return "16:9"
    if height > width * 1.2:
        return "9:16"
    return "1:1"


def sanitize_and_validate_svg(raw_text: str, width: int, height: int) -> Optional[str]:
    """Extracts, sanitizes, and XML-validates a self-contained SVG from model output."""
    if not raw_text:
        return None
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", raw_text, flags=re.IGNORECASE)
    cleaned = re.sub(r"```(?:svg|xml|html)?", "", cleaned, flags=re.IGNORECASE).strip()

    start_idx = cleaned.lower().find("<svg")
    if start_idx == -1:
        return None
    end_idx = cleaned.lower().rfind("</svg>")
    if end_idx != -1:
        svg_str = cleaned[start_idx : end_idx + 6]
    else:
        svg_str = cleaned[start_idx:] + "</svg>"

    # Remove scripts, inline event handlers, and external http(s) image references
    svg_str = re.sub(r"<script[\s\S]*?</script>", "", svg_str, flags=re.IGNORECASE)
    svg_str = re.sub(r"\son[a-z]+\s*=\s*(['\"]).*?\1", "", svg_str, flags=re.IGNORECASE)
    svg_str = re.sub(r"<image\b[^>]*https?://[^>]*/?>", "", svg_str, flags=re.IGNORECASE)
    svg_str = re.sub(r"&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)", "&amp;", svg_str)

    # Ensure root <svg> carries xmlns, viewBox, width, and height
    open_tag_match = re.match(r"<svg\b([^>]*)>", svg_str, flags=re.IGNORECASE)
    if not open_tag_match:
        return None
    attrs = open_tag_match.group(1)
    if "xmlns=" not in attrs:
        attrs += ' xmlns="http://www.w3.org/2000/svg"'
    if "viewbox=" not in attrs.lower():
        attrs += f' viewBox="0 0 {width} {height}"'
    if not re.search(r"\bwidth\s*=", attrs, flags=re.IGNORECASE):
        attrs += f' width="{width}"'
    if not re.search(r"\bheight\s*=", attrs, flags=re.IGNORECASE):
        attrs += f' height="{height}"'

    svg_str = f"<svg{attrs}>" + svg_str[open_tag_match.end() :]

    try:
        ET.fromstring(svg_str)
        return svg_str
    except ET.ParseError:
        return None


def safe_hex_color(val: Any, fallback: str = "#3b82f6") -> str:
    s = str(val or "").strip()
    if re.match(r"^#[0-9a-fA-F]{3,8}$", s):
        return s
    if re.match(r"^(rgb|hsl)a?\([0-9.,%\s]+\)$", s):
        return s
    return fallback


def clamp_float(val: Any, lo: float, hi: float, default: float) -> float:
    try:
        return max(lo, min(hi, float(val)))
    except (TypeError, ValueError):
        return default


def extract_json_blueprint(raw_text: str) -> Optional[dict[str, Any]]:
    if not raw_text:
        return None
    cleaned = re.sub(r"<(?:think|thought)>[\s\S]*?</(?:think|thought)>", "", raw_text, flags=re.IGNORECASE)
    cleaned = re.sub(r"<(?:think|thought)>[\s\S]*$", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"```(?:json)?", "", cleaned, flags=re.IGNORECASE).strip()
    try:
        obj = json.loads(cleaned)
        if isinstance(obj, dict):
            return obj
    except ValueError:
        pass

    decoder = json.JSONDecoder()
    best_dict: Optional[dict[str, Any]] = None
    pos = 0
    while True:
        brace_idx = cleaned.find("{", pos)
        if brace_idx == -1:
            break
        try:
            obj, end_pos = decoder.raw_decode(cleaned, brace_idx)
            if isinstance(obj, dict):
                if any(k in obj for k in ("sky", "layers", "storyboard")):
                    return obj
                best_dict = obj
            pos = max(brace_idx + 1, end_pos)
        except ValueError:
            pos = brace_idx + 1

    if best_dict:
        return best_dict

    # Auto-repair slightly truncated JSON blueprints from thinking models
    sky_anchor = cleaned.rfind('"sky"')
    start = cleaned.rfind("{", 0, sky_anchor) if sky_anchor != -1 else cleaned.find("{")
    if start != -1:
        frag = cleaned[start:]
        last_complete_item = frag.rfind("}")
        if last_complete_item > 10:
            candidate = frag[: last_complete_item + 1].rstrip(", \n\t")
            open_sq = candidate.count("[") - candidate.count("]")
            open_br = candidate.count("{") - candidate.count("}")
            repaired = candidate + ("]" * max(0, open_sq)) + ("}" * max(0, open_br))
            try:
                obj = json.loads(repaired)
                if isinstance(obj, dict):
                    return obj
            except ValueError:
                pass
    return None


def compile_scene_blueprint_to_svg(
    blueprint: dict[str, Any],
    width: int,
    height: int,
    animated: bool = False,
) -> str:
    """Deterministically compiles an AI JSON Scene Blueprint into rich, 100% XML-valid high-res SVG or 60fps Animated Motion SVG."""
    w, h = int(width), int(height)
    sky_raw = blueprint.get("sky") if isinstance(blueprint.get("sky"), list) else []
    sky_top = safe_hex_color(sky_raw[0] if len(sky_raw) > 0 else "#0f172a", "#0f172a")
    sky_mid = safe_hex_color(sky_raw[1] if len(sky_raw) > 1 else "#1e293b", "#1e293b")
    sky_bot = safe_hex_color(sky_raw[2] if len(sky_raw) > 2 else "#f59e0b", "#334155")
    glow_col = safe_hex_color(blueprint.get("ambient_glow"), sky_bot)
    horizon = clamp_float(blueprint.get("horizon_y"), 0.35, 0.85, 0.66)
    hy = int(h * horizon)

    ground_raw = blueprint.get("ground") if isinstance(blueprint.get("ground"), list) else []
    g_far = safe_hex_color(ground_raw[0] if len(ground_raw) > 0 else "#111827", "#111827")
    g_near = safe_hex_color(ground_raw[1] if len(ground_raw) > 1 else "#030712", "#030712")

    cel = blueprint.get("sun_or_moon") if isinstance(blueprint.get("sun_or_moon"), dict) else {}
    show_cel = cel.get("show", True) is not False
    cx = int(w * clamp_float(cel.get("x"), 0.12, 0.88, 0.68))
    cy = int(h * clamp_float(cel.get("y"), 0.12, 0.72, 0.30))
    cr = int(min(w, h) * clamp_float(cel.get("r"), 0.04, 0.22, 0.095))
    ccol = safe_hex_color(cel.get("color"), "#fde047")

    parts: list[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        "<defs>",
        '  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">',
        f'    <stop offset="0%" stop-color="{sky_top}"/>',
        f'    <stop offset="56%" stop-color="{sky_mid}"/>',
        f'    <stop offset="100%" stop-color="{sky_bot}"/>',
        "  </linearGradient>",
        '  <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">',
        f'    <stop offset="0%" stop-color="{g_far}"/>',
        f'    <stop offset="100%" stop-color="{g_near}"/>',
        "  </linearGradient>",
        '  <radialGradient id="ambientGlow" cx="50%" cy="50%" r="50%">',
        f'    <stop offset="0%" stop-color="{ccol}" stop-opacity="0.85"/>',
        f'    <stop offset="45%" stop-color="{glow_col}" stop-opacity="0.32"/>',
        f'    <stop offset="100%" stop-color="{glow_col}" stop-opacity="0"/>',
        "  </radialGradient>",
        '  <filter id="softBlur" x="-25%" y="-25%" width="150%" height="150%">',
        '    <feGaussianBlur stdDeviation="14"/>',
        "  </filter>",
        "</defs>",
        f'<rect width="{w}" height="{h}" fill="url(#skyGrad)"/>',
        f'<rect x="0" y="{hy}" width="{w}" height="{h - hy}" fill="url(#groundGrad)"/>',
    ]

    # Atmosphere particles (stars, clouds, rain, snow, particles, mist)
    atmos = str(blueprint.get("atmosphere") or "particles").lower()
    if atmos in ("stars", "particles", "snow"):
        for idx in range(28):
            sx = (idx * 137 + 53) % w
            sy = (idx * 89 + 29) % (hy if atmos == "stars" else h)
            sr = 1.4 + (idx % 3) * 1.1
            col = "#ffffff" if atmos != "particles" else glow_col
            op = round(0.35 + (idx % 5) * 0.12, 2)
            if animated and atmos == "snow":
                dur = 5 + (idx % 5)
                parts.append(
                    f'<circle cx="{sx}" cy="{sy}" r="{sr:.1f}" fill="{col}" opacity="{op}">'
                    f'<animate attributeName="cy" values="{-10};{h + 10}" dur="{dur}s" begin="-{idx % dur}s" repeatCount="indefinite"/>'
                    f"</circle>"
                )
            elif animated:
                dur = round(2.2 + (idx % 4) * 0.8, 1)
                parts.append(
                    f'<circle cx="{sx}" cy="{sy}" r="{sr:.1f}" fill="{col}" opacity="{op}">'
                    f'<animate attributeName="opacity" values="0.2;0.95;0.2" dur="{dur}s" begin="-{idx % 3}s" repeatCount="indefinite"/>'
                    f"</circle>"
                )
            else:
                parts.append(f'<circle cx="{sx}" cy="{sy}" r="{sr:.1f}" fill="{col}" opacity="{op}"/>')
    elif atmos == "rain":
        for idx in range(26):
            rx = (idx * 97 + 31) % w
            ry = (idx * 71) % h
            if animated:
                dur = round(0.9 + (idx % 3) * 0.35, 2)
                parts.append(
                    f'<line x1="{rx}" y1="{ry}" x2="{rx - 10}" y2="{ry + 34}" stroke="{glow_col}" stroke-width="1.6" opacity="0.42">'
                    f'<animateTransform attributeName="transform" type="translate" from="0 -{h}" to="-24 {h}" dur="{dur}s" begin="-{round((idx % 5)*0.2,2)}s" repeatCount="indefinite"/>'
                    f"</line>"
                )
            else:
                parts.append(
                    f'<line x1="{rx}" y1="{ry}" x2="{rx - 10}" y2="{ry + 32}" stroke="{glow_col}" stroke-width="1.5" opacity="0.38"/>'
                )
    elif atmos in ("clouds", "mist"):
        for idx in range(5):
            clx = int(w * (0.14 + idx * 0.2))
            cly = int(h * (0.16 + (idx % 3) * 0.09))
            clw = int(w * (0.16 + (idx % 2) * 0.06))
            clh = int(h * 0.045)
            anim_tag = (
                f'<animateTransform attributeName="transform" type="translate" values="-45 0; 55 0; -45 0" dur="{14 + idx * 3}s" repeatCount="indefinite"/>'
                if animated
                else ""
            )
            parts.append(
                f'<ellipse cx="{clx}" cy="{cly}" rx="{clw}" ry="{clh}" fill="#ffffff" opacity="0.16" filter="url(#softBlur)">{anim_tag}</ellipse>'
            )

    # Celestial Sun / Moon & Halo
    if show_cel:
        halo_anim = (
            f'<animate attributeName="r" values="{int(cr * 3.1)};{int(cr * 3.65)};{int(cr * 3.1)}" dur="5s" repeatCount="indefinite"/>'
            if animated
            else ""
        )
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{int(cr * 3.3)}" fill="url(#ambientGlow)">{halo_anim}</circle>')
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{cr}" fill="{ccol}" opacity="0.96"/>')
        # Subtle horizon shimmer reflection
        parts.append(
            f'<ellipse cx="{cx}" cy="{min(h - 12, hy + int((h - hy) * 0.25))}" rx="{int(cr * 1.9)}" ry="{max(8, int(cr * 0.28))}" fill="{ccol}" opacity="0.22" filter="url(#softBlur)"/>'
        )

    # Render AI-composed foreground/midground layers
    layers = blueprint.get("layers") if isinstance(blueprint.get("layers"), list) else []
    for idx, layer in enumerate(layers[:12]):
        if not isinstance(layer, dict):
            continue
        kind = str(layer.get("kind") or "mountains").lower().strip()
        col = safe_hex_color(layer.get("color"), "#1e293b")
        acc = safe_hex_color(layer.get("accent"), glow_col)
        ly = int(h * clamp_float(layer.get("y"), 0.1, 0.96, 0.65))
        lx = int(w * clamp_float(layer.get("x"), 0.05, 0.95, 0.5))
        sc = clamp_float(layer.get("scale"), 0.35, 2.2, 1.0)
        op = clamp_float(layer.get("opacity"), 0.15, 1.0, 0.92)
        speed = clamp_float(layer.get("speed"), 2.0, 24.0, 7.0)
        motion = str(layer.get("motion") or ("drift" if animated else "none")).lower()

        g_anim = ""
        if animated and motion != "none":
            if motion in ("wave", "drift"):
                dx = int(26 * sc)
                g_anim = f'<animateTransform attributeName="transform" type="translate" values="-{dx} 0; {dx} 0; -{dx} 0" dur="{speed}s" repeatCount="indefinite"/>'
            elif motion == "float":
                dy = int(14 * sc)
                g_anim = f'<animateTransform attributeName="transform" type="translate" values="0 -{dy}; 0 {dy}; 0 -{dy}" dur="{speed}s" repeatCount="indefinite"/>'
            elif motion == "fly":
                g_anim = f'<animateTransform attributeName="transform" type="translate" values="-{int(w * 0.45)} 8; {int(w * 0.45)} -12; -{int(w * 0.45)} 8" dur="{max(5.0, speed * 1.4)}s" repeatCount="indefinite"/>'
            elif motion == "pulse":
                g_anim = f'<animate attributeName="opacity" values="{max(0.2, op - 0.28):.2f};{min(1.0, op + 0.08):.2f};{max(0.2, op - 0.28):.2f}" dur="{max(2.5, speed * 0.6)}s" repeatCount="indefinite"/>'

        parts.append(f'<g opacity="{op:.2f}">')
        if g_anim:
            parts.append(g_anim)

        if kind in ("mountains", "hills", "dunes"):
            peak_h = int(h * (0.24 if kind == "mountains" else 0.13) * sc)
            pts = [f"-60,{h}", f"-60,{ly}"]
            steps = 7
            for s in range(1, steps + 1):
                px = int((w + 120) * (s / steps) - 60)
                offset = peak_h if s % 2 == 1 else int(peak_h * 0.35)
                py = max(40, ly - offset + ((idx * 29 + s * 17) % 38))
                pts.append(f"{px},{py}")
            pts.append(f"{w + 60},{h}")
            parts.append(f'<polygon points="{" ".join(pts)}" fill="{col}"/>')
        elif kind == "waves":
            amp = max(10, int(18 * sc))
            d_wave = (
                f"M -80 {ly} Q {int(w * 0.18)} {ly - amp}, {int(w * 0.36)} {ly} "
                f"T {int(w * 0.72)} {ly} T {w + 80} {ly} L {w + 80} {h} L -80 {h} Z"
            )
            parts.append(f'<path d="{d_wave}" fill="{col}"/>')
            parts.append(
                f'<path d="M -60 {ly + 6} Q {int(w * 0.25)} {ly - amp + 6}, {int(w * 0.5)} {ly + 6} T {w + 60} {ly + 6}" fill="none" stroke="{acc}" stroke-width="2.2" opacity="0.55"/>'
            )
        elif kind in ("cityline", "buildings"):
            count = 13
            bw = int((w / count) * 0.88)
            for b in range(count):
                bx = int(b * (w / count) + 6)
                bh = int(h * (0.11 + ((b * 37 + idx * 19) % 24) / 100.0) * sc)
                by = max(50, ly - bh)
                parts.append(f'<rect x="{bx}" y="{by}" width="{bw}" height="{h - by}" rx="2" fill="{col}"/>')
                # Illuminated windows
                for wy in range(by + 12, min(h - 16, by + bh), 18):
                    for wx in range(bx + 8, bx + bw - 8, 14):
                        if (wx + wy + idx) % 3 != 0:
                            parts.append(f'<rect x="{wx}" y="{wy}" width="6" height="8" fill="{acc}" opacity="0.72"/>')
        elif kind in ("castle", "tower"):
            tw = int(w * 0.14 * sc)
            th = int(h * 0.28 * sc)
            tx = lx - tw // 2
            ty = max(40, ly - th)
            parts.append(f'<rect x="{tx}" y="{ty}" width="{tw}" height="{th}" rx="3" fill="{col}"/>')
            parts.append(f'<polygon points="{tx - 10},{ty} {lx},{ty - int(th * 0.32)} {tx + tw + 10},{ty}" fill="{acc}"/>')
            parts.append(f'<rect x="{lx - 10}" y="{ty + int(th * 0.25)}" width="20" height="32" rx="10" fill="{ccol}" opacity="0.85"/>')
        elif kind == "trees":
            for t in range(9):
                tx = int((w * 0.08) + t * (w * 0.105) + ((idx * 23) % 25))
                th = int(h * 0.11 * sc)
                parts.append(f'<rect x="{tx - 4}" y="{ly - 14}" width="8" height="24" fill="#291d12"/>')
                parts.append(f'<polygon points="{tx - int(th * 0.42)},{ly - 10} {tx},{ly - th} {tx + int(th * 0.42)},{ly - 10}" fill="{col}"/>')
        elif kind in ("planet", "ring"):
            pr = int(min(w, h) * 0.13 * sc)
            parts.append(f'<circle cx="{lx}" cy="{ly}" r="{pr}" fill="{col}"/>')
            parts.append(
                f'<ellipse cx="{lx}" cy="{ly}" rx="{int(pr * 1.95)}" ry="{max(8, int(pr * 0.36))}" fill="none" stroke="{acc}" stroke-width="{max(3, int(6 * sc))}" opacity="0.78" transform="rotate(-16 {lx} {ly})"/>'
            )
        elif kind == "ship":
            sw = int(w * 0.09 * sc)
            sh = int(sw * 0.36)
            parts.append(f'<ellipse cx="{lx}" cy="{ly}" rx="{sw}" ry="{sh}" fill="{col}"/>')
            parts.append(f'<ellipse cx="{lx + int(sw * 0.2)}" cy="{ly - int(sh * 0.35)}" rx="{int(sw * 0.35)}" ry="{int(sh * 0.45)}" fill="{acc}" opacity="0.88"/>')
            parts.append(f'<ellipse cx="{lx - sw}" cy="{ly}" rx="{int(sw * 0.45)}" ry="{max(4, int(sh * 0.3))}" fill="{ccol}" opacity="0.8" filter="url(#softBlur)"/>')
        elif kind == "bridge":
            parts.append(f'<rect x="0" y="{ly}" width="{w}" height="{max(8, int(14 * sc))}" fill="{col}"/>')
            for p_i in range(1, 5):
                px = int(w * (p_i / 5))
                parts.append(f'<rect x="{px - 8}" y="{ly - int(95 * sc)}" width="16" height="{h - (ly - int(95 * sc))}" fill="{col}"/>')
                parts.append(f'<path d="M {px} {ly - int(90 * sc)} Q {px + int(w * 0.1)} {ly - 6}, {px + int(w * 0.2)} {ly}" fill="none" stroke="{acc}" stroke-width="2.5"/>')
        elif kind == "sunbeams":
            for b_i in range(5):
                bx2 = int(w * (0.15 + b_i * 0.18))
                parts.append(f'<polygon points="{cx},{cy} {bx2 - 55},{h} {bx2 + 55},{h}" fill="{acc}" opacity="0.09"/>')
        elif kind == "custom_path" and layer.get("d"):
            raw_d = re.sub(r"[^0-9a-zA-Z.,\-\s]", "", str(layer.get("d")))
            if raw_d:
                sx_ratio = round(w / 1000.0, 3)
                sy_ratio = round(h / 1000.0, 3)
                parts.append(f'<path d="{raw_d}" fill="{col}" stroke="{acc}" stroke-width="2" transform="scale({sx_ratio} {sy_ratio})"/>')
        else:
            # Generic organic island / silhouette
            rw = int(w * 0.24 * sc)
            rh = int(h * 0.08 * sc)
            parts.append(f'<ellipse cx="{lx}" cy="{ly}" rx="{rw}" ry="{rh}" fill="{col}"/>')

        parts.append("</g>")

    parts.append("</svg>")
    compiled = "\n".join(parts)
    # Guarantee valid XML
    ET.fromstring(compiled)
    return compiled


SCENE_BLUEPRINT_SYS_PROMPT = (
    "You are an AI Visual Scene & Motion Architect. Output ONLY a single valid JSON object (no markdown fences, no commentary) "
    "with this schema:\n"
    "{\n"
    '  "sky": ["#hexTop", "#hexMid", "#hexHorizon"],\n'
    '  "ambient_glow": "#hex",\n'
    '  "horizon_y": 0.65,\n'
    '  "ground": ["#hexFar", "#hexNear"],\n'
    '  "sun_or_moon": {"show": true, "x": 0.7, "y": 0.28, "r": 0.09, "color": "#hex"},\n'
    '  "atmosphere": "stars" | "clouds" | "rain" | "snow" | "particles" | "mist",\n'
    '  "layers": [\n'
    '    {"kind": "mountains"|"hills"|"dunes"|"waves"|"cityline"|"buildings"|"castle"|"tower"|"trees"|"planet"|"ship"|"bridge"|"sunbeams"|"custom_path", '
    '"color": "#hex", "accent": "#hex", "x": 0.5, "y": 0.66, "scale": 1.0, "opacity": 0.92, "motion": "drift"|"wave"|"float"|"fly"|"pulse"|"none", "speed": 7}\n'
    "  ],\n"
    '  "storyboard": "Concise cinematic camera movement, lighting, and ready-to-copy video prompt"\n'
    "}\n"
    "Compose 6 to 9 rich layers ordered back-to-front with harmonious colors matching the user's description."
)


_OR_FREE_MODELS_CACHE: dict[str, Any] = {"ts": 0.0, "ids": []}


async def get_cached_openrouter_free_ids() -> list[str]:
    import time

    now = time.monotonic()
    if _OR_FREE_MODELS_CACHE["ids"] and (now - float(_OR_FREE_MODELS_CACHE["ts"])) < 300.0:
        return list(_OR_FREE_MODELS_CACHE["ids"])
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            r = await client.get("https://openrouter.ai/api/v1/models")
            if r.status_code == 200:
                ids = [
                    str(m.get("id"))
                    for m in (r.json().get("data") or [])
                    if m.get("id") and is_free_openrouter_model(m)
                ]
                if ids:
                    _OR_FREE_MODELS_CACHE["ts"] = now
                    _OR_FREE_MODELS_CACHE["ids"] = ids
                    return ids
    except Exception:
        pass
    return [
        "google/gemma-3-27b-it:free",
        "mistralai/mistral-small-3.1-24b-instruct:free",
        "meta-llama/llama-3.3-70b-instruct:free",
        "openrouter/free",
    ]


async def call_provider_scene_architect(
    provider_id: str,
    custom_base_url: Optional[str],
    api_key: str,
    model_id: str,
    user_prompt: str,
    request: Request,
) -> tuple[str, str]:
    """Fast, resilient multi-provider LLM caller for Scene Blueprints (supports Gemini native JSON, Ollama think=false, and OpenRouter fast cascade)."""
    prov = provider_id.strip().lower()
    preset = PROVIDERS_CATALOG.get(prov, PROVIDERS_CATALOG["custom"])
    if preset.get("requires_key") and not api_key:
        raise HTTPException(
            status_code=401,
            detail=f"يرجى ربط مفتاح {preset.get('name', prov)} أولاً أو اختيار مزود متصل.",
        )

    # 1. Google Gemini Native JSON (:generateContent with thinkingBudget=0 & responseMimeType="application/json")
    if prov == "gemini":
        candidates = [model_id]
        for fb in (
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.1-flash-lite-preview",
            "gemini-flash-lite-latest",
            "gemini-flash-latest",
        ):
            if fb not in candidates:
                candidates.append(fb)
        timeout = httpx.Timeout(connect=8.0, read=16.0, write=8.0, pool=8.0)
        last_err = "لم يستجب Google Gemini."
        async with httpx.AsyncClient(timeout=timeout) as client:
            for cand in candidates:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{cand}:generateContent"
                base_gen_cfg: dict[str, Any] = {
                    "responseMimeType": "application/json",
                    "temperature": 0.6,
                    "maxOutputTokens": 4096,
                    "thinkingConfig": {"thinkingBudget": 0},
                }
                for attempt_idx in range(2):
                    gen_cfg = dict(base_gen_cfg)
                    if attempt_idx == 1:
                        gen_cfg.pop("thinkingConfig", None)
                    payload = {
                        "contents": [
                            {
                                "parts": [
                                    {"text": f"{SCENE_BLUEPRINT_SYS_PROMPT}\n\nUser visual concept: {user_prompt}"}
                                ]
                            }
                        ],
                        "generationConfig": gen_cfg,
                    }
                    try:
                        resp = await client.post(
                            url,
                            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                            json=payload,
                        )
                    except httpx.HTTPError as exc:
                        last_err = str(exc) or "انتهت مهلة الاتصال بـ Gemini"
                        break

                    if resp.status_code == 200:
                        cands_out = resp.json().get("candidates") or []
                        for c_item in cands_out:
                            text_chunks = [
                                str(pt["text"]).strip()
                                for pt in ((c_item.get("content") or {}).get("parts") or [])
                                if not pt.get("thought") and pt.get("text") and str(pt["text"]).strip()
                            ]
                            joined = "\n".join(text_chunks).strip()
                            if joined and extract_json_blueprint(joined):
                                return joined, cand
                        last_err = "Empty or incomplete Gemini candidate JSON"
                        break

                    err_txt = resp.text[:260]
                    try:
                        err_txt = resp.json().get("error", {}).get("message") or err_txt
                    except ValueError:
                        pass
                    last_err = f"HTTP {resp.status_code}: {err_txt}"
                    if resp.status_code == 400 and "thinking" in err_txt.lower() and attempt_idx == 0:
                        continue
                    break
        raise HTTPException(status_code=502, detail=f"تعذر التوليد عبر Google Gemini: {last_err}")

    # 2. Local Ollama Fast Native JSON (/api/chat with think=false & format="json")
    base_url = validate_and_resolve_base_url(prov, custom_base_url)
    if prov == "ollama":
        ollama_root = base_url[:-3] if base_url.endswith("/v1") else base_url
        timeout = httpx.Timeout(connect=5.0, read=38.0, write=10.0, pool=10.0)
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                resp = await client.post(
                    f"{ollama_root}/api/chat",
                    json={
                        "model": model_id,
                        "think": False,
                        "format": "json",
                        "stream": False,
                        "options": {"temperature": 0.55, "num_predict": 800},
                        "messages": [
                            {"role": "system", "content": SCENE_BLUEPRINT_SYS_PROMPT},
                            {"role": "user", "content": f"Visual scene concept: {user_prompt}"},
                        ],
                    },
                )
                if resp.status_code == 200:
                    msg_content = ((resp.json().get("message") or {}).get("content") or "").strip()
                    if msg_content:
                        return msg_content, model_id
                raise HTTPException(
                    status_code=502,
                    detail=f"Ollama HTTP {resp.status_code}: {resp.text[:240] or 'Model unavailable'}",
                )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"تعذر الاتصال بـ Ollama المحلي: {exc}") from exc

    # 3. OpenRouter & Standard OpenAI-Compatible Providers (fast 10s failover skipping slow giant reasoning models)
    headers = build_upstream_headers(api_key, prov, request)
    candidate_models = [model_id]
    if prov == "openrouter":
        live_ids = await get_cached_openrouter_free_ids()
        fast_instruct = [
            mid
            for mid in live_ids
            if not any(slow in mid.lower() for slow in ("550b", "405b", "r1", "thinking", "ultra"))
            and any(fast in mid.lower() for fast in ("flash", "lite", "small", "mini", "llama-3.3", "gemma", "mistral", "qwen", "lightning"))
        ]
        for fb_id in [*fast_instruct[:4], "openrouter/free", *live_ids[:3]]:
            if fb_id not in candidate_models and len(candidate_models) < 5:
                candidate_models.append(fb_id)

    per_read_timeout = 15.0 if prov == "openrouter" else 24.0
    timeout = httpx.Timeout(connect=8.0, read=per_read_timeout, write=8.0, pool=8.0)
    last_error = "لم يرجع المزود محتوى صالحاً."

    async with httpx.AsyncClient(timeout=timeout) as client:
        for cand_model in candidate_models:
            payload: dict[str, Any] = {
                "model": cand_model,
                "stream": False,
                "temperature": 0.6,
                "max_tokens": 2600,
                "messages": [
                    {"role": "system", "content": SCENE_BLUEPRINT_SYS_PROMPT},
                    {"role": "user", "content": f"Visual scene concept: {user_prompt}"},
                ],
            }

            try:
                resp = await client.post(f"{base_url}/chat/completions", headers=headers, json=payload)
            except httpx.HTTPError as exc:
                last_error = str(exc) or "انتهت مهلة انتظار استجابة النموذج"
                continue

            if resp.status_code != 200:
                err_txt = resp.text[:280]
                try:
                    err_json = resp.json()
                    if isinstance(err_json, list) and err_json:
                        err_json = err_json[0]
                    err_obj = err_json.get("error") if isinstance(err_json, dict) else None
                    err_txt = (err_obj.get("message") if isinstance(err_obj, dict) else err_obj) or err_txt
                except ValueError:
                    pass
                last_error = f"HTTP {resp.status_code}: {err_txt or 'خطأ من المزود'}"
                if resp.status_code in (400, 404, 429, 500, 502, 503) and len(candidate_models) > 1:
                    continue
                break

            body_text = resp.text.strip()
            if body_text.startswith("data:"):
                collected = []
                for line in body_text.splitlines():
                    if not line.startswith("data:"):
                        continue
                    d = line[5:].strip()
                    if d == "[DONE]":
                        break
                    try:
                        chunk = json.loads(d)
                        delta = (chunk.get("choices") or [{}])[0].get("delta") or {}
                        if delta.get("content"):
                            collected.append(delta["content"])
                    except ValueError:
                        pass
                text_out = "".join(collected).strip()
                if text_out and (extract_json_blueprint(text_out) or "<svg" in text_out.lower()):
                    return text_out, cand_model
                last_error = "النموذج لم يرجع مخطط مشهد صالح"
            else:
                try:
                    data = resp.json()
                    choices = data.get("choices") or []
                    if choices:
                        msg = choices[0].get("message") or {}
                        content = msg.get("content") or ""
                        if isinstance(content, list):
                            content = "\n".join(
                                str(part.get("text", "")) for part in content if isinstance(part, dict)
                            )
                        actual_model = str(data.get("model") or cand_model)
                        c_str = str(content).strip()
                        if c_str and (extract_json_blueprint(c_str) or "<svg" in c_str.lower()):
                            return c_str, actual_model
                        reasoning_fallback = str(msg.get("reasoning") or msg.get("reasoning_content") or "").strip()
                        if reasoning_fallback and extract_json_blueprint(reasoning_fallback):
                            return reasoning_fallback, actual_model
                    last_error = "النموذج لم يرجع مخطط مشهد مكتمل"
                except ValueError:
                    last_error = "تعذر قراءة استجابة المزود"

    raise HTTPException(status_code=502, detail=f"تعذر التوليد عبر المزود ({prov}): {last_error}")


@app.get("/api/media/models")
async def list_media_models(
    request: Request,
    kind: str = Query(default="image", pattern="^(image|video)$"),
    provider: str = Query(default="pollinations"),
    base_url: Optional[str] = Query(default=None),
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
    x_hf_token: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    """Returns provider-specific models for Image Generation or Video Generation."""
    prov = provider.strip().lower()
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=prov)
    hf_key = (x_hf_token or "").strip() or (api_key if prov == "huggingface" else "")
    timeout = httpx.Timeout(connect=6.0, read=10.0, write=6.0, pool=6.0)

    if prov == "pollinations":
        if kind == "image":
            curated = [
                {"id": "zimage", "name": "Tongyi Z-Image Turbo (سريع • مجاني بدون مفتاح)", "mode": "raster", "free": True, "requires_key": False},
                {"id": "klein", "name": "FLUX.2 Klein 4B (مجاني بدون مفتاح)", "mode": "raster", "free": True, "requires_key": False},
                {"id": "flux", "name": "FLUX.1 Schnell (مجاني بدون مفتاح)", "mode": "raster", "free": True, "requires_key": False},
                {"id": "flux-2-flex", "name": "FLUX.2 Flex (مجاني بدون مفتاح)", "mode": "raster", "free": True, "requires_key": False},
                {"id": "microsoft/mai-image-2.7-flash", "name": "Microsoft MAI Image 2.7 Flash (مجاني)", "mode": "raster", "free": True, "requires_key": False},
                {"id": "black-forest-labs/flux.1.1-pro", "name": "FLUX 1.1 Pro (مجاني)", "mode": "raster", "free": True, "requires_key": False},
            ]
            seen = {m["id"] for m in curated}
            try:
                async with httpx.AsyncClient(timeout=timeout) as client:
                    r = await client.get("https://gen.pollinations.ai/v1/models")
                    if r.status_code == 200:
                        for item in r.json().get("data", []):
                            if item.get("category") != "image":
                                continue
                            paid_only = bool(item.get("paid_only", False))
                            if paid_only and not api_key:
                                continue
                            mid = str(item.get("id", "")).strip()
                            aliases = item.get("aliases") or []
                            if not mid or mid in seen or any(a in seen for a in aliases) or mid.startswith("community/"):
                                continue
                            title = str(item.get("title") or mid)
                            tag = "بمفتاح Pollinations" if paid_only else "مجاني"
                            curated.append({
                                "id": mid,
                                "name": f"{title} ({tag})",
                                "mode": "raster",
                                "free": not paid_only,
                                "requires_key": paid_only,
                            })
                            seen.add(mid)
            except httpx.HTTPError:
                pass
            return {"data": curated, "provider": prov, "kind": kind}

        # Pollinations video models
        vid_models = [
            {"id": "alibaba/wan-2.2-fast", "name": "Alibaba Wan 2.2 Fast (MP4 • بمفتاح Pollinations)", "mode": "mp4", "free": False, "requires_key": True},
            {"id": "lightricks/ltx-2.5-fast", "name": "Lightricks LTX 2.5 Fast (MP4 • بمفتاح Pollinations)", "mode": "mp4", "free": False, "requires_key": True},
            {"id": "bytedance/seedance-2.5-flash", "name": "ByteDance Seedance 2.5 Flash (MP4 • بمفتاح Pollinations)", "mode": "mp4", "free": False, "requires_key": True},
            {"id": "kwaivgi/kling-v4.0-flash", "name": "Kling 4.0 Flash (MP4 • بمفتاح Pollinations)", "mode": "mp4", "free": False, "requires_key": True},
            {"id": "google/veo-3.1-fast", "name": "Google Veo 3.1 Fast (MP4 • بمفتاح Pollinations)", "mode": "mp4", "free": False, "requires_key": True},
        ]
        return {"data": vid_models, "provider": prov, "kind": kind}

    if prov == "gemini":
        discovered_raster: list[dict[str, Any]] = []
        discovered_veo: list[dict[str, Any]] = []
        discovered_text: list[tuple[str, str]] = []
        if api_key:
            try:
                async with httpx.AsyncClient(timeout=timeout) as client:
                    r = await client.get(
                        "https://generativelanguage.googleapis.com/v1beta/models",
                        params={"key": api_key},
                    )
                    if r.status_code == 200:
                        for m in r.json().get("models", []):
                            raw_name = str(m.get("name", ""))
                            mid = raw_name.split("models/")[-1] if "models/" in raw_name else raw_name
                            disp = str(m.get("displayName") or mid)
                            methods = m.get("supportedGenerationMethods") or []
                            low = mid.lower()
                            if "veo" in low and "predictLongRunning" in methods:
                                discovered_veo.append({
                                    "id": mid,
                                    "name": f"{disp} (فيديو MP4 Native)",
                                    "mode": "mp4",
                                    "free": False,
                                    "requires_key": True,
                                })
                            elif "imagen" in low or ("image" in low and "generateContent" in methods):
                                discovered_raster.append({
                                    "id": mid,
                                    "name": f"{disp} (صورة نقطية Native)",
                                    "mode": "raster",
                                    "free": True,
                                    "requires_key": True,
                                })
                            elif (
                                "gemini" in low
                                and "generateContent" in methods
                                and not any(skip in low for skip in ("tts", "embedding", "aqa", "1.5", "2.0", "2.5", "computer-use", "robotics"))
                            ):
                                discovered_text.append((mid, disp))
            except httpx.HTTPError:
                pass

        # Sort newest Gemini 3.5 / 3 / flash-lite models first
        def gemini_rank(item: tuple[str, str]) -> tuple[int, str]:
            m_low = item[0].lower()
            if m_low == "gemini-3.5-flash-lite":
                return (0, m_low)
            if "3.5" in m_low and "flash" in m_low:
                return (1, m_low)
            if m_low == "gemini-flash-lite-latest":
                return (2, m_low)
            if "3" in m_low and "flash" in m_low:
                return (3, m_low)
            if "latest" in m_low:
                return (4, m_low)
            return (5, m_low)

        discovered_text.sort(key=gemini_rank)
        base_gemini_text: list[tuple[str, str]] = []
        seen_txt: set[str] = set()
        for mid, disp in discovered_text[:8]:
            if mid not in seen_txt:
                base_gemini_text.append((mid, disp))
                seen_txt.add(mid)

        for fb_mid, fb_disp in [
            ("gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite"),
            ("gemini-flash-lite-latest", "Gemini Flash-Lite Latest"),
            ("gemini-flash-latest", "Gemini Flash Latest"),
        ]:
            if fb_mid not in seen_txt:
                base_gemini_text.append((fb_mid, fb_disp))
                seen_txt.add(fb_mid)

        if kind == "image":
            out_img: list[dict[str, Any]] = []
            for mid, disp in base_gemini_text:
                out_img.append({
                    "id": f"svg:{mid}",
                    "name": f"{disp} — رسم فيكتور عالي الدقة (مجاني)",
                    "mode": "svg",
                    "free": True,
                    "requires_key": True,
                })
            out_img.extend(discovered_raster[:4])
            return {"data": out_img, "provider": prov, "kind": kind}

        out_vid: list[dict[str, Any]] = []
        for mid, disp in base_gemini_text:
            out_vid.append({
                "id": f"motion:{mid}",
                "name": f"{disp} — مشهد فيديو متحرك + سيناريو (مجاني)",
                "mode": "motion",
                "free": True,
                "requires_key": True,
            })
        out_vid.extend(discovered_veo[:3])
        return {"data": out_vid, "provider": prov, "kind": kind}

    if prov == "openrouter":
        chat_res = await list_provider_models(
            request=request,
            provider="openrouter",
            base_url=base_url,
            x_api_key=x_api_key,
            x_openrouter_key=x_openrouter_key,
        )
        all_free = chat_res.get("data", [])

        def or_media_rank(item: dict[str, Any]) -> tuple[int, str]:
            mid = str(item.get("id", "")).lower()
            if any(slow in mid for slow in ("550b", "405b", "r1", "thinking", "ultra")):
                return (3, mid)
            if any(fast in mid for fast in ("lightning", "flash", "lite", "small", "llama-3.3", "gemma", "mistral", "qwen")):
                return (0, mid)
            if mid == "openrouter/free":
                return (1, mid)
            return (2, mid)

        sorted_free = sorted(all_free, key=or_media_rank)[:12]

        if kind == "image":
            out_or_img: list[dict[str, Any]] = []
            for m in sorted_free:
                clean_name = str(m["name"]).replace("(free)", "").strip()
                out_or_img.append({
                    "id": f"svg:{m['id']}",
                    "name": f"{clean_name} — رسم فيكتور عالي الدقة (مجاني)",
                    "mode": "svg",
                    "free": True,
                    "requires_key": True,
                })

            native_or_imgs = [
                {"id": "google/gemini-2.5-flash-image", "name": "Google Nano Banana — Gemini 2.5 Flash Image (رصيد OpenRouter)", "mode": "raster", "free": False, "requires_key": True},
                {"id": "google/gemini-3.1-flash-lite-image", "name": "Google Nano Banana 2 Lite (رصيد OpenRouter)", "mode": "raster", "free": False, "requires_key": True},
                {"id": "microsoft/mai-image-2.7-flash", "name": "Microsoft MAI Image 2.7 Flash (رصيد OpenRouter)", "mode": "raster", "free": False, "requires_key": True},
                {"id": "black-forest-labs/flux-3-image-klein", "name": "Black Forest Labs FLUX 3 Klein (رصيد OpenRouter)", "mode": "raster", "free": False, "requires_key": True},
                {"id": "qwen/qwen-image-2.1-turbo", "name": "Qwen Image 2.1 Turbo (رصيد OpenRouter)", "mode": "raster", "free": False, "requires_key": True},
            ]
            out_or_img.extend(native_or_imgs)
            return {"data": out_or_img, "provider": prov, "kind": kind}

        out_or_vid: list[dict[str, Any]] = []
        for m in sorted_free:
            clean_name = str(m["name"]).replace("(free)", "").strip()
            out_or_vid.append({
                "id": f"motion:{m['id']}",
                "name": f"{clean_name} — مشهد فيديو متحرك + سيناريو (مجاني)",
                "mode": "motion",
                "free": True,
                "requires_key": True,
            })
        return {"data": out_or_vid, "provider": prov, "kind": kind}

    if prov == "huggingface":
        if kind == "image":
            return {
                "data": [
                    {"id": "black-forest-labs/FLUX.1-schnell", "name": "FLUX.1 Schnell (Hugging Face Diffusion)", "mode": "raster", "free": True, "requires_key": True},
                    {"id": "black-forest-labs/FLUX.1-dev", "name": "FLUX.1 Dev (Hugging Face Diffusion)", "mode": "raster", "free": True, "requires_key": True},
                    {"id": "stabilityai/stable-diffusion-xl-base-1.0", "name": "Stable Diffusion XL 1.0 (Hugging Face)", "mode": "raster", "free": True, "requires_key": True},
                    {"id": "Qwen/Qwen-Image", "name": "Qwen Image (Hugging Face)", "mode": "raster", "free": True, "requires_key": True},
                    {"id": "svg:Qwen/Qwen2.5-Coder-32B-Instruct", "name": "Qwen 2.5 Coder 32B — رسم فيكتور SVG", "mode": "svg", "free": True, "requires_key": True},
                ],
                "provider": prov,
                "kind": kind,
                "has_token": bool(hf_key),
            }
        return {
            "data": [
                {"id": "Wan-AI/Wan2.2-TI2V-5B", "name": "Alibaba Wan 2.2 TI2V 5B (فيديو MP4 • Hugging Face)", "mode": "mp4", "free": True, "requires_key": True},
                {"id": "Lightricks/LTX-Video", "name": "Lightricks LTX-Video (فيديو MP4 • Hugging Face)", "mode": "mp4", "free": True, "requires_key": True},
                {"id": "ali-vilab/text-to-video-ms-1.7b", "name": "ModelScope Text-to-Video (فيديو MP4 • Hugging Face)", "mode": "mp4", "free": True, "requires_key": True},
                {"id": "motion:Qwen/Qwen2.5-Coder-32B-Instruct", "name": "Qwen 2.5 Coder 32B — مشهد فيديو متحرك + سيناريو", "mode": "motion", "free": True, "requires_key": True},
            ],
            "provider": prov,
            "kind": kind,
            "has_token": bool(hf_key),
        }

    # Generic handler for groq, mistral, cerebras, github, ollama, custom
    chat_res = await list_provider_models(
        request=request,
        provider=prov,
        base_url=base_url,
        x_api_key=x_api_key,
        x_openrouter_key=x_openrouter_key,
    )
    provider_models = chat_res.get("data", [])[:12]
    if prov == "ollama":
        # Prefer fast non-reasoning models before heavy R1 thinking models
        provider_models = sorted(
            provider_models,
            key=lambda m: (1 if "r1" in str(m.get("id", "")).lower() else 0, str(m.get("id", "")).lower()),
        )
    out_generic: list[dict[str, Any]] = []

    if kind == "image":
        if prov == "custom":
            out_generic.extend([
                {"id": "openai-img:gpt-image-1", "name": "OpenAI Compatible (/images/generations) — gpt-image-1", "mode": "raster", "free": False, "requires_key": False},
                {"id": "openai-img:flux", "name": "OpenAI Compatible (/images/generations) — flux", "mode": "raster", "free": False, "requires_key": False},
            ])
        for m in provider_models:
            out_generic.append({
                "id": f"svg:{m['id']}",
                "name": f"{m['name']} — رسم فيكتور عالي الدقة",
                "mode": "svg",
                "free": True,
                "requires_key": bool(PROVIDERS_CATALOG.get(prov, {}).get("requires_key", False)),
            })
        return {"data": out_generic, "provider": prov, "kind": kind}

    for m in provider_models:
        out_generic.append({
            "id": f"motion:{m['id']}",
            "name": f"{m['name']} — مشهد فيديو متحرك + سيناريو",
            "mode": "motion",
            "free": True,
            "requires_key": bool(PROVIDERS_CATALOG.get(prov, {}).get("requires_key", False)),
        })
    return {"data": out_generic, "provider": prov, "kind": kind}


@app.post("/api/media/image")
async def generate_free_image(
    img_req: ImageGenRequest,
    request: Request,
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
    x_hf_token: Optional[str] = Header(default=None),
) -> JSONResponse:
    prov = (img_req.provider or "pollinations").strip().lower()
    model_id = (img_req.model or "flux").strip()

    # Backwards-compatible prefix support
    if model_id.startswith("hf:"):
        prov = "huggingface"
        model_id = model_id[3:]

    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=prov)
    full_prompt = img_req.prompt.strip()
    if img_req.negative_prompt and img_req.negative_prompt.strip():
        full_prompt = f"{full_prompt} (avoid: {img_req.negative_prompt.strip()})"

    timeout = httpx.Timeout(connect=15.0, read=90.0, write=15.0, pool=15.0)

    # 1. AI Vector / SVG High-Resolution Renderer (works on ANY connected LLM provider at $0!)
    if model_id.startswith("svg:"):
        target_llm = model_id[4:].strip()
        raw_out, actual_model = await call_provider_scene_architect(
            provider_id=prov,
            custom_base_url=img_req.base_url,
            api_key=api_key,
            model_id=target_llm,
            user_prompt=f"{full_prompt} (Canvas {img_req.width}x{img_req.height})",
            request=request,
        )
        valid_svg = sanitize_and_validate_svg(raw_out, img_req.width, img_req.height)
        if not valid_svg:
            bp = extract_json_blueprint(raw_out)
            if bp:
                valid_svg = compile_scene_blueprint_to_svg(bp, img_req.width, img_req.height, animated=False)

        if not valid_svg:
            raise HTTPException(status_code=502, detail="لم يتمكن هذا النموذج من إخراج رسم SVG صالح، جرّب نموذجاً آخر من القائمة.")

        b64 = base64.b64encode(valid_svg.encode("utf-8")).decode("ascii")
        prov_label = PROVIDERS_CATALOG.get(prov, {}).get("name", prov).split(" (")[0]
        return JSONResponse(
            content={
                "data_url": f"data:image/svg+xml;base64,{b64}",
                "model": actual_model,
                "provider": prov_label,
                "mode": "svg",
                "width": img_req.width,
                "height": img_req.height,
            }
        )

    # 2. Hugging Face Serverless Diffusion Models
    if prov == "huggingface":
        hf_token = (x_hf_token or "").strip() or api_key
        if not hf_token:
            raise HTTPException(
                status_code=401,
                detail="هذا النموذج يحتاج مفتاح Hugging Face مجاني (أضفه من الإعدادات أو اختر مزوداً متصلاً).",
            )
        hf_url = f"https://router.huggingface.co/hf-inference/models/{model_id}"
        payload: dict[str, Any] = {
            "inputs": img_req.prompt.strip(),
            "parameters": {"width": img_req.width, "height": img_req.height},
        }
        if img_req.negative_prompt:
            payload["parameters"]["negative_prompt"] = img_req.negative_prompt.strip()
        if img_req.seed is not None:
            payload["parameters"]["seed"] = img_req.seed

        try:
            async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
                resp = await client.post(
                    hf_url,
                    headers={"Authorization": f"Bearer {hf_token}"},
                    json=payload,
                )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"فشل الاتصال بـ Hugging Face: {exc}") from exc

        if resp.status_code != 200:
            detail = resp.text[:300]
            try:
                detail = resp.json().get("error") or detail
            except ValueError:
                pass
            raise HTTPException(status_code=resp.status_code, detail=f"Hugging Face: {detail}")

        mime = resp.headers.get("content-type", "image/jpeg").split(";")[0]
        b64 = base64.b64encode(resp.content).decode("ascii")
        return JSONResponse(
            content={
                "data_url": f"data:{mime};base64,{b64}",
                "model": model_id,
                "provider": "Hugging Face",
                "mode": "raster",
                "width": img_req.width,
                "height": img_req.height,
            }
        )

    # 3. Google Gemini Native Image Generation (:generateContent IMAGE modality or Imagen :predict)
    if prov == "gemini":
        if not api_key:
            raise HTTPException(status_code=401, detail="يرجى ربط مفتاح Google Gemini أولاً.")

        aspect = compute_aspect_ratio_label(img_req.width, img_req.height)
        async with httpx.AsyncClient(timeout=timeout) as client:
            if model_id.lower().startswith("imagen"):
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:predict"
                resp = await client.post(
                    url,
                    headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                    json={
                        "instances": [{"prompt": full_prompt}],
                        "parameters": {"sampleCount": 1, "aspectRatio": aspect},
                    },
                )
                if resp.status_code == 200:
                    preds = resp.json().get("predictions") or []
                    if preds and preds[0].get("bytesBase64Encoded"):
                        mime = preds[0].get("mimeType") or "image/png"
                        return JSONResponse(
                            content={
                                "data_url": f"data:{mime};base64,{preds[0]['bytesBase64Encoded']}",
                                "model": model_id,
                                "provider": "Google Gemini",
                                "mode": "raster",
                                "width": img_req.width,
                                "height": img_req.height,
                            }
                        )
                err_msg = resp.text[:320]
                try:
                    err_msg = resp.json().get("error", {}).get("message") or err_msg
                except ValueError:
                    pass
                if "billed" in err_msg.lower() or resp.status_code == 429:
                    raise HTTPException(
                        status_code=resp.status_code,
                        detail=f"نموذج ({model_id}) يتطلب تفعيل الفوترة المدفوعة في Google — اختر نماذج Gemini 2.5 Flash (رسم فيكتور مجاني) من القائمة للتوليد المجاني بنفس مفتاحك. ({err_msg})",
                    )
                raise HTTPException(status_code=resp.status_code, detail=f"Google Gemini: {err_msg}")

            # Native Gemini Flash Image (:generateContent with TEXT + IMAGE modalities)
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent"
            resp = await client.post(
                url,
                headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                json={
                    "contents": [{"parts": [{"text": f"Generate a high-resolution image: {full_prompt}"}]}],
                    "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
                },
            )
            if resp.status_code == 200:
                candidates = resp.json().get("candidates") or []
                for cand in candidates:
                    parts = (cand.get("content") or {}).get("parts") or []
                    for part in parts:
                        inline = part.get("inlineData") or part.get("inline_data")
                        if inline and inline.get("data"):
                            mime = inline.get("mimeType") or inline.get("mime_type") or "image/png"
                            return JSONResponse(
                                content={
                                    "data_url": f"data:{mime};base64,{inline['data']}",
                                    "model": model_id,
                                    "provider": "Google Gemini",
                                    "mode": "raster",
                                    "width": img_req.width,
                                    "height": img_req.height,
                                }
                            )
            err_msg = resp.text[:320]
            try:
                err_msg = resp.json().get("error", {}).get("message") or err_msg
            except ValueError:
                pass
            if resp.status_code == 429 or "limit: 0" in err_msg.lower() or "billed" in err_msg.lower():
                raise HTTPException(
                    status_code=resp.status_code,
                    detail=f"الحصة المجانية للصورة النقطية ({model_id}) غير متاحة على هذا المفتاح بدون فوترة — اختر Gemini 2.5 Flash (رسم فيكتور مجاني) من نفس القائمة للتوليد المجاني الفوري.",
                )
            raise HTTPException(status_code=resp.status_code, detail=f"Google Gemini: {err_msg}")

    # 4. OpenRouter Native Image Generation (/api/v1/images or chat modalities)
    if prov == "openrouter":
        if not api_key:
            raise HTTPException(status_code=401, detail="يرجى ربط مفتاح OpenRouter أولاً.")
        headers = build_upstream_headers(api_key, "openrouter", request)
        aspect = compute_aspect_ratio_label(img_req.width, img_req.height)
        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/images",
                headers=headers,
                json={"model": model_id, "prompt": full_prompt, "aspect_ratio": aspect},
            )
            if resp.status_code == 200:
                items = resp.json().get("data") or []
                if items:
                    first = items[0]
                    if first.get("b64_json"):
                        mime = first.get("media_type") or "image/png"
                        return JSONResponse(
                            content={
                                "data_url": f"data:{mime};base64,{first['b64_json']}",
                                "model": model_id,
                                "provider": "OpenRouter",
                                "mode": "raster",
                                "width": img_req.width,
                                "height": img_req.height,
                            }
                        )
                    if first.get("url"):
                        img_dl = await client.get(first["url"])
                        if img_dl.status_code == 200:
                            mime = img_dl.headers.get("content-type", "image/png").split(";")[0]
                            b64 = base64.b64encode(img_dl.content).decode("ascii")
                            return JSONResponse(
                                content={
                                    "data_url": f"data:{mime};base64,{b64}",
                                    "model": model_id,
                                    "provider": "OpenRouter",
                                    "mode": "raster",
                                    "width": img_req.width,
                                    "height": img_req.height,
                                }
                            )

            # Fallback to OpenRouter multimodal chat/completions modalities=["image","text"]
            resp2 = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers=headers,
                json={
                    "model": model_id,
                    "modalities": ["image", "text"],
                    "messages": [{"role": "user", "content": full_prompt}],
                },
            )
            if resp2.status_code == 200:
                choices = resp2.json().get("choices") or []
                if choices:
                    msg = choices[0].get("message") or {}
                    images = msg.get("images") or []
                    if images:
                        url_val = (images[0].get("image_url") or {}).get("url") or ""
                        if url_val.startswith("data:image/"):
                            return JSONResponse(
                                content={
                                    "data_url": url_val,
                                    "model": model_id,
                                    "provider": "OpenRouter",
                                    "mode": "raster",
                                    "width": img_req.width,
                                    "height": img_req.height,
                                }
                            )

            err_msg = resp.text[:300]
            try:
                err_msg = resp.json().get("error", {}).get("message") or err_msg
            except ValueError:
                pass
            if resp.status_code == 402 or resp2.status_code == 402:
                raise HTTPException(
                    status_code=402,
                    detail=f"النموذج ({model_id}) مدفوع على OpenRouter ويتطلب رصيداً — اختر النماذج المجانية (رسم فيكتور مجاني) في أعلى قائمة OpenRouter أو اختر Pollinations المجاني.",
                )
            raise HTTPException(status_code=resp.status_code or 502, detail=f"OpenRouter: {err_msg}")

    # 5. Custom OpenAI-Compatible /images/generations
    if prov == "custom" and model_id.startswith("openai-img:"):
        target_img_model = model_id.split("openai-img:", 1)[1] or "gpt-image-1"
        base_url = validate_and_resolve_base_url("custom", img_req.base_url)
        headers = build_upstream_headers(api_key, "custom", request)
        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(
                f"{base_url}/images/generations",
                headers=headers,
                json={
                    "model": target_img_model,
                    "prompt": full_prompt,
                    "size": f"{img_req.width}x{img_req.height}",
                    "response_format": "b64_json",
                },
            )
            if resp.status_code != 200:
                raise HTTPException(status_code=resp.status_code, detail=f"Custom image endpoint error: {resp.text[:260]}")
            items = resp.json().get("data") or []
            if items and items[0].get("b64_json"):
                return JSONResponse(
                    content={
                        "data_url": f"data:image/png;base64,{items[0]['b64_json']}",
                        "model": target_img_model,
                        "provider": "Custom Provider",
                        "mode": "raster",
                        "width": img_req.width,
                        "height": img_req.height,
                    }
                )
            raise HTTPException(status_code=502, detail="Custom image endpoint returned no image bytes.")

    # 6. Pollinations AI (Keyless or Authenticated with Pollinations Bearer Key + automatic model fallback on 503)
    encoded_prompt = urllib.parse.quote(full_prompt)
    req_headers = {"User-Agent": f"{APP_NAME}/{APP_VERSION}"}
    if api_key:
        req_headers["Authorization"] = f"Bearer {api_key}"

    pollinations_models = [model_id or "zimage"]
    for fb_m in ("zimage", "klein", "flux"):
        if fb_m not in pollinations_models:
            pollinations_models.append(fb_m)

    last_err = "Image service temporarily unavailable."
    rate_limited_45s = False
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
        for cand_m in pollinations_models:
            params: dict[str, Any] = {
                "model": cand_m,
                "width": img_req.width,
                "height": img_req.height,
                "nologo": "true",
            }
            if img_req.seed is not None:
                params["seed"] = img_req.seed
            if img_req.enhance:
                params["enhance"] = "true"

            query_str = urllib.parse.urlencode(params)
            candidate_urls = (
                [
                    f"https://gen.pollinations.ai/image/{encoded_prompt}?{query_str}",
                    f"https://image.pollinations.ai/prompt/{encoded_prompt}?{query_str}",
                ]
                if api_key
                else [
                    f"https://image.pollinations.ai/prompt/{encoded_prompt}?{query_str}",
                ]
            )
            for url in candidate_urls:
                try:
                    resp = await client.get(url, headers=req_headers)
                    content_type = resp.headers.get("content-type", "")
                    if resp.status_code == 200 and content_type.startswith("image/"):
                        mime = content_type.split(";")[0]
                        b64 = base64.b64encode(resp.content).decode("ascii")
                        return JSONResponse(
                            content={
                                "data_url": f"data:{mime};base64,{b64}",
                                "model": cand_m,
                                "provider": "Pollinations AI",
                                "mode": "raster",
                                "width": img_req.width,
                                "height": img_req.height,
                            }
                        )
                    if resp.status_code == 402 and "FREE_LIMIT" in resp.text:
                        rate_limited_45s = True
                        break
                    last_err = f"Upstream HTTP {resp.status_code}"
                except httpx.HTTPError as exc:
                    last_err = str(exc)
            if rate_limited_45s:
                break

    if rate_limited_45s:
        raise HTTPException(
            status_code=429,
            detail="مزود Pollinations المجاني بدون مفتاح يسمح بصورة كل 45 ثانية — انتظر لحظات أو اختر مزودك المتصل (OpenRouter أو Google Gemini أو Ollama) للتوليد الفوري بدون انتظار.",
        )
    raise HTTPException(status_code=502, detail=f"فشل توليد الصورة: {last_err}")


@app.post("/api/media/video")
async def generate_provider_video(
    vid_req: VideoGenRequest,
    request: Request,
    x_api_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
    x_hf_token: Optional[str] = Header(default=None),
) -> JSONResponse:
    """Generates either a live Animated Motion SVG Video Scene + Director Storyboard or a native Cloud MP4 Video per provider."""
    prov = (vid_req.provider or DEFAULT_PROVIDER).strip().lower()
    model_id = (vid_req.model or "").strip()
    api_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id=prov)
    prompt_text = vid_req.prompt.strip()
    timeout = httpx.Timeout(connect=15.0, read=95.0, write=15.0, pool=15.0)

    # 1. Interactive Animated Motion Video Scene + Storyboard (works on ANY connected LLM provider at $0!)
    if model_id.startswith("motion:") or (
        prov in ("openrouter", "groq", "mistral", "cerebras", "github", "ollama", "custom")
        and not model_id.startswith("openai-vid:")
    ):
        target_llm = model_id[7:].strip() if model_id.startswith("motion:") else (
            model_id or str(PROVIDERS_CATALOG.get(prov, {}).get("default_model") or DEFAULT_FREE_MODEL)
        )
        raw_out, actual_model = await call_provider_scene_architect(
            provider_id=prov,
            custom_base_url=vid_req.base_url,
            api_key=api_key,
            model_id=target_llm,
            user_prompt=f"Animated video scene ({vid_req.width}x{vid_req.height}) with dynamic motion & cinematic storyboard: {prompt_text}",
            request=request,
        )

        valid_svg: Optional[str] = None
        clean_storyboard = ""
        bp: Optional[dict[str, Any]] = None

        if "---STORYBOARD---" in raw_out or "<svg" in raw_out.lower():
            if "---STORYBOARD---" in raw_out:
                svg_part, storyboard_part = raw_out.split("---STORYBOARD---", 1)
            else:
                end_svg = raw_out.lower().rfind("</svg>")
                svg_part = raw_out[: end_svg + 6] if end_svg != -1 else raw_out
                storyboard_part = raw_out[end_svg + 6 :] if end_svg != -1 else ""
            valid_svg = sanitize_and_validate_svg(svg_part, vid_req.width, vid_req.height)
            clean_storyboard = re.sub(r"<think>[\s\S]*?</think>", "", storyboard_part, flags=re.IGNORECASE).strip()

        if not valid_svg:
            bp = extract_json_blueprint(raw_out)
            if bp:
                valid_svg = compile_scene_blueprint_to_svg(bp, vid_req.width, vid_req.height, animated=True)
                clean_storyboard = str(bp.get("storyboard") or "").strip()

        if not valid_svg:
            raise HTTPException(status_code=502, detail="لم يتمكن هذا النموذج من بناء المشهد المتحرك، جرّب نموذجاً آخر من القائمة.")

        if not clean_storyboard:
            clean_storyboard = f"**Cinematic Prompt:** {prompt_text} — smooth dolly camera movement, atmospheric volumetric lighting, 24fps film look."

        b64_svg = base64.b64encode(valid_svg.encode("utf-8")).decode("ascii")
        prov_label = PROVIDERS_CATALOG.get(prov, {}).get("name", prov).split(" (")[0]
        return JSONResponse(
            content={
                "kind": "motion_svg",
                "svg_markup": valid_svg,
                "blueprint": bp,
                "data_url": f"data:image/svg+xml;base64,{b64_svg}",
                "storyboard": clean_storyboard,
                "model": actual_model,
                "provider": prov_label,
                "width": vid_req.width,
                "height": vid_req.height,
            }
        )

    # 2. Pollinations Native MP4 Video (/video/{prompt})
    if prov == "pollinations":
        if not api_key:
            raise HTTPException(
                status_code=401,
                detail="توليد ملفات الفيديو MP4 عبر Pollinations يتطلب مفتاح Pollinations من الإعدادات — أو اختر مزودك المتصل (OpenRouter أو Google Gemini) لتوليد مشهد فيديو متحرك وسيناريو مجاناً.",
            )
        encoded = urllib.parse.quote(prompt_text)
        q = urllib.parse.urlencode({"model": model_id or "alibaba/wan-2.2-fast"})
        url = f"https://gen.pollinations.ai/video/{encoded}?{q}"
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
            resp = await client.get(url, headers={"Authorization": f"Bearer {api_key}"})
            ct = resp.headers.get("content-type", "")
            if resp.status_code == 200 and ct.startswith("video/"):
                mime = ct.split(";")[0]
                b64 = base64.b64encode(resp.content).decode("ascii")
                return JSONResponse(
                    content={
                        "kind": "mp4",
                        "data_url": f"data:{mime};base64,{b64}",
                        "storyboard": prompt_text,
                        "model": model_id,
                        "provider": "Pollinations AI",
                        "width": vid_req.width,
                        "height": vid_req.height,
                    }
                )
            raise HTTPException(status_code=resp.status_code or 502, detail=f"Pollinations Video: {resp.text[:280]}")

    # 3. Hugging Face Serverless Text-to-Video MP4
    if prov == "huggingface":
        hf_token = (x_hf_token or "").strip() or api_key
        if not hf_token:
            raise HTTPException(status_code=401, detail="يرجى إضافة مفتاح Hugging Face أولاً أو اختيار مزود متصل.")
        hf_url = f"https://router.huggingface.co/hf-inference/models/{model_id}"
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
            resp = await client.post(
                hf_url,
                headers={"Authorization": f"Bearer {hf_token}"},
                json={"inputs": prompt_text},
            )
            ct = resp.headers.get("content-type", "")
            if resp.status_code == 200 and (ct.startswith("video/") or ct.startswith("application/octet-stream")):
                b64 = base64.b64encode(resp.content).decode("ascii")
                return JSONResponse(
                    content={
                        "kind": "mp4",
                        "data_url": f"data:video/mp4;base64,{b64}",
                        "storyboard": prompt_text,
                        "model": model_id,
                        "provider": "Hugging Face",
                        "width": vid_req.width,
                        "height": vid_req.height,
                    }
                )
            detail = resp.text[:300]
            try:
                detail = resp.json().get("error") or detail
            except ValueError:
                pass
            raise HTTPException(status_code=resp.status_code or 502, detail=f"Hugging Face Video: {detail}")

    # 4. Google Gemini Native Veo (:predictLongRunning)
    if prov == "gemini":
        if not api_key:
            raise HTTPException(status_code=401, detail="يرجى ربط مفتاح Google Gemini أولاً.")
        aspect = compute_aspect_ratio_label(vid_req.width, vid_req.height)
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:predictLongRunning"
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
            resp = await client.post(
                url,
                headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                json={
                    "instances": [{"prompt": prompt_text}],
                    "parameters": {"aspectRatio": aspect, "sampleCount": 1},
                },
            )
            if resp.status_code != 200:
                err_msg = resp.text[:320]
                try:
                    err_msg = resp.json().get("error", {}).get("message") or err_msg
                except ValueError:
                    pass
                if resp.status_code in (400, 403, 429) or "billed" in err_msg.lower():
                    raise HTTPException(
                        status_code=resp.status_code,
                        detail=f"نموذج الفيديو ({model_id}) من Google يتطلب تفعيل الفوترة المدفوعة — اختر Gemini 2.5 Flash (مشهد فيديو متحرك + سيناريو مجاني) من نفس القائمة للتشغيل الفوري بمفتاحك المجاني.",
                    )
                raise HTTPException(status_code=resp.status_code, detail=f"Google Veo: {err_msg}")

            op_name = resp.json().get("name")
            if not op_name:
                raise HTTPException(status_code=502, detail="لم يرجع Google Veo معرّف العملية.")

            for _ in range(28):
                await asyncio.sleep(3.0)
                poll = await client.get(
                    f"https://generativelanguage.googleapis.com/v1beta/{op_name}",
                    headers={"x-goog-api-key": api_key},
                )
                if poll.status_code != 200:
                    continue
                pdata = poll.json()
                if pdata.get("done"):
                    resp_obj = pdata.get("response") or {}
                    gen_vid = (
                        ((resp_obj.get("generateVideoResponse") or {}).get("generatedSamples") or [{}])[0]
                        .get("video", {})
                    )
                    vid_uri = gen_vid.get("uri")
                    if vid_uri:
                        dl = await client.get(vid_uri, headers={"x-goog-api-key": api_key})
                        if dl.status_code == 200:
                            b64 = base64.b64encode(dl.content).decode("ascii")
                            return JSONResponse(
                                content={
                                    "kind": "mp4",
                                    "data_url": f"data:video/mp4;base64,{b64}",
                                    "storyboard": prompt_text,
                                    "model": model_id,
                                    "provider": "Google Gemini Veo",
                                    "width": vid_req.width,
                                    "height": vid_req.height,
                                }
                            )
                    break

            raise HTTPException(status_code=504, detail="انتهت مهلة انتظار توليد فيديو Veo.")

    raise HTTPException(status_code=400, detail=f"المزود غير مدعوم لتوليد الفيديو: {prov}")


class GifEncodeRequest(BaseModel):
    frames: list[str] = Field(..., min_length=2, max_length=48)
    fps: int = Field(default=12, ge=4, le=25)


@app.post("/api/media/encode-gif")
async def encode_frames_to_gif(gif_req: GifEncodeRequest) -> JSONResponse:
    """Stateless in-memory animated GIF encoder (zero disk writes)."""
    pil_frames: list[Image.Image] = []
    target_size: Optional[tuple[int, int]] = None

    for raw_frame in gif_req.frames:
        b64_part = raw_frame.split(",", 1)[1] if "," in raw_frame else raw_frame
        try:
            img_bytes = base64.b64decode(b64_part)
            with Image.open(io.BytesIO(img_bytes)) as opened:
                rgb = opened.convert("RGB")
                if target_size is None:
                    w, h = rgb.size
                    max_dim = 720
                    if max(w, h) > max_dim:
                        scale = max_dim / float(max(w, h))
                        w = max(64, int(w * scale))
                        h = max(64, int(h * scale))
                    target_size = (w, h)
                if rgb.size != target_size:
                    rgb = rgb.resize(target_size, Image.Resampling.BILINEAR)
                quantized = rgb.quantize(colors=256, method=Image.Quantize.FASTOCTREE)
                pil_frames.append(quantized)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"إطار صورة غير صالح لتحويل GIF: {exc}") from exc

    if len(pil_frames) < 2:
        raise HTTPException(status_code=400, detail="يلزم إطاران على الأقل لإنشاء ملف GIF متحرك.")

    duration_ms = max(40, int(round(1000.0 / float(gif_req.fps))))
    out_buf = io.BytesIO()
    pil_frames[0].save(
        out_buf,
        format="GIF",
        save_all=True,
        append_images=pil_frames[1:],
        duration=duration_ms,
        loop=0,
        optimize=True,
    )
    gif_bytes = out_buf.getvalue()
    b64_gif = base64.b64encode(gif_bytes).decode("ascii")
    return JSONResponse(
        content={
            "data_url": f"data:image/gif;base64,{b64_gif}",
            "format": "gif",
            "frames_count": len(pil_frames),
            "byte_size": len(gif_bytes),
        }
    )


@app.get("/api/activity")
async def get_user_activity(
    request: Request,
    date: Optional[str] = Query(default=None),
    workspace_id: Optional[str] = Query(default=None),
    group_by: Optional[str] = Query(default=None),
    x_openrouter_management_key: Optional[str] = Header(default=None),
    x_openrouter_key: Optional[str] = Header(default=None),
    x_api_key: Optional[str] = Header(default=None),
) -> JSONResponse:
    mgmt_key = (x_openrouter_management_key or "").strip()
    if not mgmt_key:
        mgmt_key = resolve_api_key(x_api_key, x_openrouter_key, provider_id="openrouter")

    if not mgmt_key:
        raise HTTPException(
            status_code=401,
            detail="Missing OpenRouter Management API key. Add it in Settings -> Privacy & Data Vault to query cloud analytics.",
        )

    params: dict[str, str] = {}
    if date:
        params["date"] = date
    if workspace_id:
        params["workspace_id"] = workspace_id
    if group_by:
        params["group_by"] = group_by

    headers = build_upstream_headers(mgmt_key, "openrouter", request)
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.get(
                "https://openrouter.ai/api/v1/activity",
                headers=headers,
                params=params,
            )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to reach OpenRouter activity API: {exc}") from exc

    try:
        body = resp.json()
    except ValueError:
        body = {"raw": resp.text}

    if resp.status_code == 403:
        return JSONResponse(
            status_code=403,
            content={
                "detail": (
                    "OpenRouter returned 403 Forbidden for GET /api/v1/activity. "
                    "Per OpenRouter docs, account-wide endpoint analytics requires a Management API Key "
                    "(openrouter.ai/settings/management-keys). Local device telemetry above works automatically across all providers."
                ),
                "upstream": body,
            },
        )

    if resp.status_code >= 400:
        err_msg = body.get("error", {}).get("message") if isinstance(body, dict) else str(body)
        return JSONResponse(
            status_code=resp.status_code,
            content={"detail": err_msg or f"OpenRouter error ({resp.status_code})", "upstream": body},
        )

    return JSONResponse(status_code=200, content=body)


# ==============================================================================
# LOCAL DESKTOP JSON SESSION & SECRETS VAULT + PROJECT WORKSPACE CONTEXT
# ==============================================================================
WORKSPACE_ALLOWED_EXTENSIONS = {
    ".py", ".js", ".ts", ".tsx", ".jsx", ".html", ".css", ".scss",
    ".md", ".txt", ".json", ".yaml", ".yml", ".toml", ".ini", ".cfg",
    ".csv", ".sql", ".sh", ".zsh", ".rs", ".go", ".java", ".kt",
    ".swift", ".c", ".cpp", ".h", ".hpp", ".rb", ".php", ".xml", ".svg",
}

WORKSPACE_IGNORED_DIRS = {
    ".git", ".hg", ".svn", ".ssh", ".gnupg", ".aws", ".ephora",
    "node_modules", "__pycache__", ".venv", "venv", "env",
    "dist", "build", ".next", ".nuxt", ".pytest_cache", ".mypy_cache",
}


def get_local_vault_path() -> Path:
    custom = os.getenv("EPHORA_VAULT_PATH", "").strip()
    if custom:
        return Path(custom).expanduser().resolve()
    return (Path.home() / ".ephora" / "session_vault.json").resolve()


def format_home_display_path(path_obj: Path) -> str:
    try:
        rel = path_obj.resolve().relative_to(Path.home().resolve())
        return f"~/{rel.as_posix()}"
    except ValueError:
        return str(path_obj)


def is_local_desktop_request(request: Request) -> bool:
    if os.getenv("EPHORA_DISABLE_LOCAL_VAULT", "false").lower() in ("1", "true", "yes"):
        return False
    client_host = (request.client.host if request.client else "").strip().lower()
    return client_host in ("127.0.0.1", "::1", "localhost", "testclient")


def require_local_desktop_request(request: Request) -> None:
    if not is_local_desktop_request(request):
        raise HTTPException(
            status_code=403,
            detail="خزنة الملف المحلي والملفات المحلية متاحة فقط عند تشغيل Ephora محلياً على جهازك.",
        )


def is_sensitive_workspace_path(path_obj: Path, root_dir: Path) -> bool:
    name_low = path_obj.name.lower()
    if name_low == ".env.example":
        return False
    if (
        name_low == ".env"
        or name_low.startswith(".env.")
        or "vault" in name_low
        or "secret" in name_low
        or "credential" in name_low
        or "id_rsa" in name_low
        or "id_ed25519" in name_low
        or name_low.endswith((".pem", ".key", ".p12", ".pfx", ".keystore"))
    ):
        return True
    try:
        rel_parts = path_obj.relative_to(root_dir).parts
    except ValueError:
        return True
    for part in rel_parts[:-1]:
        p_low = part.lower()
        if p_low in WORKSPACE_IGNORED_DIRS or (p_low.startswith(".") and p_low not in (".github",)):
            return True
    return False


@app.get("/api/vault")
async def read_local_session_vault(request: Request) -> JSONResponse:
    """Loads the user's persisted session, memory, and provider secrets from ~/.ephora/session_vault.json on localhost."""
    if not is_local_desktop_request(request):
        return JSONResponse(content={"enabled": False, "exists": False, "path": "", "vault": None})

    vpath = get_local_vault_path()
    disp = format_home_display_path(vpath)
    if not vpath.is_file():
        return JSONResponse(
            content={"enabled": True, "exists": False, "path": disp, "full_path": str(vpath), "byte_size": 0, "vault": None}
        )

    try:
        raw_bytes = vpath.read_bytes()
        parsed = json.loads(raw_bytes.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("Vault root must be a JSON object")
        return JSONResponse(
            content={
                "enabled": True,
                "exists": True,
                "path": disp,
                "full_path": str(vpath),
                "byte_size": len(raw_bytes),
                "updated_at": parsed.get("updated_at") or "",
                "vault": parsed,
            }
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"تعذر قراءة ملف الجلسة المحلي: {exc}") from exc


@app.put("/api/vault")
async def write_local_session_vault(request: Request) -> JSONResponse:
    """Atomically writes the user's session, memory summaries, and API secrets to ~/.ephora/session_vault.json with 0600 permissions."""
    require_local_desktop_request(request)
    raw_body = await request.body()
    if len(raw_body) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="حجم بيانات الجلسة يتجاوز الحد المسموح (15MB).")

    try:
        payload = json.loads(raw_body.decode("utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("Expected JSON object")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"بيانات JSON غير صالحة: {exc}") from exc

    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    vault_doc: dict[str, Any] = {
        "app": APP_NAME,
        "version": APP_VERSION,
        "updated_at": now_iso,
        "activeProvider": payload.get("activeProvider") or DEFAULT_PROVIDER,
        "storageMode": payload.get("storageMode") or "vault",
        "lang": payload.get("lang") or "ar",
        "theme": payload.get("theme") or "dark",
        "persona": payload.get("persona") or "default",
        "systemPrompt": payload.get("systemPrompt") or "",
        "temperature": payload.get("temperature", 0.7),
        "memoryConfig": payload.get("memoryConfig") if isinstance(payload.get("memoryConfig"), dict) else {},
        "providerConfigs": payload.get("providerConfigs") if isinstance(payload.get("providerConfigs"), dict) else {},
        "mgmtKey": payload.get("mgmtKey") or "",
        "hfKey": payload.get("hfKey") or "",
        "workspaceFolder": payload.get("workspaceFolder") or "",
        "plugins": payload.get("plugins") if isinstance(payload.get("plugins"), list) else [],
        "skills": payload.get("skills") if isinstance(payload.get("skills"), list) else [],
        "workflows": payload.get("workflows") if isinstance(payload.get("workflows"), list) else [],
        "threads": payload.get("threads") if isinstance(payload.get("threads"), list) else [],
        "activeThreadId": payload.get("activeThreadId"),
        "telemetry": payload.get("telemetry") if isinstance(payload.get("telemetry"), dict) else {},
    }

    vpath = get_local_vault_path()
    vdir = vpath.parent
    vdir.mkdir(parents=True, exist_ok=True)
    try:
        os.chmod(vdir, 0o700)
    except OSError:
        pass

    serialized = json.dumps(vault_doc, ensure_ascii=False, indent=2).encode("utf-8")
    tmp_path = vpath.with_name(f".{vpath.name}.tmp")
    fd = os.open(str(tmp_path), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, "wb") as f_out:
            f_out.write(serialized)
            f_out.flush()
            os.fsync(f_out.fileno())
        try:
            os.chmod(tmp_path, 0o600)
        except OSError:
            pass
        os.replace(tmp_path, vpath)
    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass

    return JSONResponse(
        content={
            "saved": True,
            "path": format_home_display_path(vpath),
            "full_path": str(vpath),
            "byte_size": len(serialized),
            "updated_at": now_iso,
        }
    )


@app.delete("/api/vault")
async def delete_local_session_vault(request: Request) -> JSONResponse:
    """Deletes the local JSON session vault file when requested by the user."""
    require_local_desktop_request(request)
    vpath = get_local_vault_path()
    if vpath.is_file():
        vpath.unlink()
    return JSONResponse(content={"wiped": True, "path": format_home_display_path(vpath)})


@app.get("/api/desktop/info")
async def get_desktop_info(request: Request) -> JSONResponse:
    require_local_desktop_request(request)
    vpath = get_local_vault_path()
    sys_name = platform.system()
    os_label = "macOS" if sys_name == "Darwin" else ("Windows" if sys_name == "Windows" else sys_name)
    return JSONResponse(
        content={
            "desktop_local": True,
            "os": os_label,
            "arch": platform.machine(),
            "python": sys.version.split()[0],
            "vault_path": format_home_display_path(vpath),
            "vault_full_path": str(vpath),
            "vault_exists": vpath.is_file(),
            "vault_bytes": vpath.stat().st_size if vpath.is_file() else 0,
            "default_workspace": str(DEFAULT_WORKSPACE_DIR),
        }
    )


@app.post("/api/desktop/reveal-vault")
async def reveal_vault_folder(request: Request) -> JSONResponse:
    require_local_desktop_request(request)
    vpath = get_local_vault_path()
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
        return JSONResponse(content={"opened": True, "path": format_home_display_path(vpath)})
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"تعذر فتح المجلد: {exc}") from exc


class WorkspaceListRequest(BaseModel):
    folder: Optional[str] = None
    query: Optional[str] = ""


class WorkspaceReadRequest(BaseModel):
    folder: Optional[str] = None
    rel_path: str = Field(..., min_length=1, max_length=600)


def resolve_safe_workspace_folder(folder_str: Optional[str]) -> Path:
    raw = (folder_str or "").strip()
    target = Path(raw).expanduser().resolve() if raw else DEFAULT_WORKSPACE_DIR.resolve()
    if not target.exists() or not target.is_dir():
        raise HTTPException(status_code=400, detail=f"المجلد المحدد غير موجود: {raw or target}")
    return target


@app.post("/api/workspace/list")
async def list_workspace_files(req: WorkspaceListRequest, request: Request) -> JSONResponse:
    """Lists safe text/code files in a local desktop project folder so users can attach files directly into Chat."""
    require_local_desktop_request(request)
    root = resolve_safe_workspace_folder(req.folder)
    q = (req.query or "").strip().lower()
    files_out: list[dict[str, Any]] = []

    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(
            d for d in dirnames if d.lower() not in WORKSPACE_IGNORED_DIRS and not (d.startswith(".") and d != ".github")
        )
        for fname in sorted(filenames):
            fpath = Path(dirpath) / fname
            ext = fpath.suffix.lower()
            if ext not in WORKSPACE_ALLOWED_EXTENSIONS and fname not in ("Dockerfile", "Makefile", "LICENSE"):
                continue
            if is_sensitive_workspace_path(fpath, root):
                continue
            try:
                rel = fpath.relative_to(root).as_posix()
                if q and q not in rel.lower():
                    continue
                size = fpath.stat().st_size
                if size > 512 * 1024:
                    continue
                files_out.append({"rel_path": rel, "name": fname, "ext": ext or "txt", "byte_size": size})
                if len(files_out) >= 120:
                    break
            except OSError:
                continue
        if len(files_out) >= 120:
            break

    return JSONResponse(
        content={
            "folder": str(root),
            "display_folder": format_home_display_path(root),
            "files": files_out,
        }
    )


@app.post("/api/workspace/read")
async def read_workspace_file(req: WorkspaceReadRequest, request: Request) -> JSONResponse:
    """Reads a single non-sensitive code/text file from the mapped local workspace directory."""
    require_local_desktop_request(request)
    root = resolve_safe_workspace_folder(req.folder)
    candidate = (root / req.rel_path).resolve()
    if not candidate.is_relative_to(root):
        raise HTTPException(status_code=403, detail="غير مسموح بقراءة ملف خارج مجلد المشروع المحدد.")
    if is_sensitive_workspace_path(candidate, root):
        raise HTTPException(status_code=403, detail="تم حظر قراءة هذا الملف تلقائياً لحماية المفاتيح والملفات الحساسة.")
    if not candidate.is_file():
        raise HTTPException(status_code=404, detail="الملف غير موجود.")

    raw_bytes = candidate.read_bytes()
    max_bytes = 49152
    truncated = len(raw_bytes) > max_bytes
    text_content = raw_bytes[:max_bytes].decode("utf-8", errors="replace")
    if truncated:
        text_content += "\n\n... [تم اقتصاص بقية الملف لتوفير ذاكرة السياق]"

    return JSONResponse(
        content={
            "rel_path": candidate.relative_to(root).as_posix(),
            "name": candidate.name,
            "byte_size": len(raw_bytes),
            "truncated": truncated,
            "content": text_content,
        }
    )


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app:app", host="127.0.0.1", port=port, reload=True)
