#!/usr/bin/env python3
"""Programmatic SEO generator for tools.imuxuan.com open-weight LLM VRAM pages."""
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS_PATH = ROOT / "data" / "llm_models.json"
HASHES_PATH = ROOT / "data" / "page_hashes.json"
OUT_BASE = ROOT / "vram-calculator"
TODAY = datetime.now(timezone.utc).strftime("%Y-%m-%d")

# (layers, kv_heads, head_dim, mla, hf_repo)
ARCH_DEFAULTS = {
    "deepseek-r1-1-5b": (28, 2, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B"),
    "deepseek-r1-7b": (28, 4, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B"),
    "deepseek-r1-8b": (32, 8, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Llama-8B"),
    "deepseek-r1-14b": (48, 8, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Qwen-14B"),
    "deepseek-r1-32b": (64, 8, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B"),
    "deepseek-r1-70b": (80, 8, 128, False, "deepseek-ai/DeepSeek-R1-Distill-Llama-70B"),
    "deepseek-r1-671b": (61, 1, 576, True, "deepseek-ai/DeepSeek-R1"),
    "deepseek-v3-685b": (61, 1, 576, True, "deepseek-ai/DeepSeek-V3"),
    "deepseek-v2-5-236b": (60, 1, 576, True, "deepseek-ai/DeepSeek-V2.5"),
    "qwen-3-8b": (36, 8, 128, False, "Qwen/Qwen3-8B"),
    "qwen-3-14b": (40, 8, 128, False, "Qwen/Qwen3-14B"),
    "qwen-3-30b-a3b": (48, 4, 128, False, "Qwen/Qwen3-30B-A3B"),
    "qwen-3-32b": (64, 8, 128, False, "Qwen/Qwen3-32B"),
    "qwen-3-235b-a22b": (94, 4, 128, False, "Qwen/Qwen3-235B-A22B"),
    "qwen-2-5-7b": (28, 4, 128, False, "Qwen/Qwen2.5-7B-Instruct"),
    "qwen-2-5-14b": (48, 8, 128, False, "Qwen/Qwen2.5-14B-Instruct"),
    "qwen-2-5-32b": (64, 8, 128, False, "Qwen/Qwen2.5-32B-Instruct"),
    "qwen-2-5-72b": (80, 8, 128, False, "Qwen/Qwen2.5-72B-Instruct"),
    "qwen-2-5-coder-32b": (64, 8, 128, False, "Qwen/Qwen2.5-Coder-32B-Instruct"),
    "qwq-32b": (64, 8, 128, False, "Qwen/QwQ-32B"),
    "llama-4-scout-109b": (48, 8, 128, False, "meta-llama/Llama-4-Scout-17B-16E-Instruct"),
    "llama-4-maverick-400b": (48, 8, 128, False, "meta-llama/Llama-4-Maverick-17B-128E-Instruct"),
    "llama-3-3-70b": (80, 8, 128, False, "meta-llama/Llama-3.3-70B-Instruct"),
    "llama-3-1-8b": (32, 8, 128, False, "meta-llama/Llama-3.1-8B-Instruct"),
    "llama-3-1-70b": (80, 8, 128, False, "meta-llama/Llama-3.1-70B-Instruct"),
    "llama-3-1-405b": (126, 8, 128, False, "meta-llama/Llama-3.1-405B-Instruct"),
    "gemma-3-4b": (34, 4, 256, False, "google/gemma-3-4b-it"),
    "gemma-3-12b": (48, 8, 256, False, "google/gemma-3-12b-it"),
    "gemma-3-27b": (62, 16, 128, False, "google/gemma-3-27b-it"),
    "mistral-small-3-24b": (40, 8, 128, False, "mistralai/Mistral-Small-24B-Instruct-2501"),
    "mistral-large-2-123b": (88, 8, 128, False, "mistralai/Mistral-Large-Instruct-2407"),
    "mixtral-8x7b": (32, 8, 128, False, "mistralai/Mixtral-8x7B-Instruct-v0.1"),
    "mixtral-8x22b": (56, 8, 128, False, "mistralai/Mixtral-8x22B-Instruct-v0.1"),
    "codestral-22b": (56, 8, 128, False, "mistralai/Codestral-22B-v0.1"),
    "phi-4-14b": (40, 10, 128, False, "microsoft/phi-4"),
    "command-r-plus-104b": (64, 8, 128, False, "CohereForAI/c4ai-command-r-plus"),
    "yi-1-5-34b": (60, 8, 128, False, "01-ai/Yi-1.5-34B-Chat"),
    "glm-4-9b": (40, 2, 128, False, "THUDM/glm-4-9b-chat"),
    "glm-4-32b": (61, 2, 128, False, "THUDM/GLM-4-32B-0414"),
    "starcoder2-15b": (40, 4, 128, False, "bigcode/starcoder2-15b"),
    "olmo-2-32b": (64, 8, 128, False, "allenai/OLMo-2-0325-32B-Instruct"),
    "minimax-01-456b": (80, 8, 128, False, "MiniMaxAI/MiniMax-Text-01"),
}

MODELS = [
    {"slug": "deepseek-r1-1-5b", "name": "DeepSeek-R1-Distill-Qwen-1.5B", "family": "DeepSeek-R1", "params": 1.5, "active": 1.5, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-7b", "name": "DeepSeek-R1-Distill-Qwen-7B", "family": "DeepSeek-R1", "params": 7.6, "active": 7.6, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-8b", "name": "DeepSeek-R1-Distill-Llama-8B", "family": "DeepSeek-R1", "params": 8.0, "active": 8.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-14b", "name": "DeepSeek-R1-Distill-Qwen-14B", "family": "DeepSeek-R1", "params": 14.8, "active": 14.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-32b", "name": "DeepSeek-R1-Distill-Qwen-32B", "family": "DeepSeek-R1", "params": 32.8, "active": 32.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-70b", "name": "DeepSeek-R1-Distill-Llama-70B", "family": "DeepSeek-R1", "params": 70.6, "active": 70.6, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "deepseek-r1-671b", "name": "DeepSeek-R1 671B MoE", "family": "DeepSeek-R1", "params": 671.0, "active": 37.0, "default_quant": "1.05", "arch": "MoE (37B active)", "ctx": "128K"},
    {"slug": "deepseek-v3-685b", "name": "DeepSeek-V3 685B MoE", "family": "DeepSeek-V3", "params": 685.0, "active": 37.0, "default_quant": "1.05", "arch": "MoE (37B active)", "ctx": "128K"},
    {"slug": "deepseek-v2-5-236b", "name": "DeepSeek-V2.5 236B MoE", "family": "DeepSeek", "params": 236.0, "active": 21.0, "default_quant": "0.58", "arch": "MoE (21B active)", "ctx": "128K"},
    {"slug": "qwen-3-8b", "name": "Qwen3-8B", "family": "Qwen3", "params": 8.2, "active": 8.2, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-3-14b", "name": "Qwen3-14B", "family": "Qwen3", "params": 14.8, "active": 14.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-3-30b-a3b", "name": "Qwen3-30B-A3B MoE", "family": "Qwen3", "params": 30.5, "active": 3.3, "default_quant": "0.58", "arch": "MoE (3.3B active)", "ctx": "128K"},
    {"slug": "qwen-3-32b", "name": "Qwen3-32B", "family": "Qwen3", "params": 32.8, "active": 32.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-3-235b-a22b", "name": "Qwen3-235B-A22B MoE", "family": "Qwen3", "params": 235.0, "active": 22.0, "default_quant": "0.58", "arch": "MoE (22B active)", "ctx": "128K"},
    {"slug": "qwen-2-5-7b", "name": "Qwen2.5-7B-Instruct", "family": "Qwen2.5", "params": 7.6, "active": 7.6, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-2-5-14b", "name": "Qwen2.5-14B-Instruct", "family": "Qwen2.5", "params": 14.8, "active": 14.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-2-5-32b", "name": "Qwen2.5-32B-Instruct", "family": "Qwen2.5", "params": 32.8, "active": 32.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-2-5-72b", "name": "Qwen2.5-72B-Instruct", "family": "Qwen2.5", "params": 72.7, "active": 72.7, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwen-2-5-coder-32b", "name": "Qwen2.5-Coder-32B-Instruct", "family": "Qwen2.5", "params": 32.8, "active": 32.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "qwq-32b", "name": "QwQ-32B Reasoning", "family": "Qwen", "params": 32.8, "active": 32.8, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "llama-4-scout-109b", "name": "Llama-4-Scout 109B MoE", "family": "Llama-4", "params": 109.0, "active": 17.0, "default_quant": "0.58", "arch": "MoE (17B active)", "ctx": "10M"},
    {"slug": "llama-4-maverick-400b", "name": "Llama-4-Maverick 400B MoE", "family": "Llama-4", "params": 400.0, "active": 17.0, "default_quant": "1.05", "arch": "MoE (17B active)", "ctx": "1M"},
    {"slug": "llama-3-3-70b", "name": "Llama-3.3-70B-Instruct", "family": "Llama-3", "params": 70.6, "active": 70.6, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "llama-3-1-8b", "name": "Llama-3.1-8B-Instruct", "family": "Llama-3", "params": 8.0, "active": 8.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "llama-3-1-70b", "name": "Llama-3.1-70B-Instruct", "family": "Llama-3", "params": 70.6, "active": 70.6, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "llama-3-1-405b", "name": "Llama-3.1-405B-Instruct", "family": "Llama-3", "params": 405.0, "active": 405.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "gemma-3-4b", "name": "Gemma-3-4B-IT", "family": "Gemma-3", "params": 4.3, "active": 4.3, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "gemma-3-12b", "name": "Gemma-3-12B-IT", "family": "Gemma-3", "params": 12.2, "active": 12.2, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "gemma-3-27b", "name": "Gemma-3-27B-IT", "family": "Gemma-3", "params": 27.4, "active": 27.4, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "mistral-small-3-24b", "name": "Mistral-Small-3 24B", "family": "Mistral", "params": 24.0, "active": 24.0, "default_quant": "0.58", "arch": "Dense", "ctx": "32K"},
    {"slug": "mistral-large-2-123b", "name": "Mistral-Large-2 123B", "family": "Mistral", "params": 123.0, "active": 123.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "mixtral-8x7b", "name": "Mixtral-8x7B MoE (46.7B)", "family": "Mistral", "params": 46.7, "active": 12.9, "default_quant": "0.58", "arch": "MoE (12.9B active)", "ctx": "32K"},
    {"slug": "mixtral-8x22b", "name": "Mixtral-8x22B MoE (141B)", "family": "Mistral", "params": 141.0, "active": 39.0, "default_quant": "0.58", "arch": "MoE (39B active)", "ctx": "64K"},
    {"slug": "codestral-22b", "name": "Codestral-22B", "family": "Mistral", "params": 22.2, "active": 22.2, "default_quant": "0.58", "arch": "Dense", "ctx": "32K"},
    {"slug": "phi-4-14b", "name": "Phi-4 14B", "family": "Phi", "params": 14.7, "active": 14.7, "default_quant": "0.58", "arch": "Dense", "ctx": "16K"},
    {"slug": "command-r-plus-104b", "name": "Command-R+ 104B", "family": "Cohere", "params": 104.0, "active": 104.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "yi-1-5-34b", "name": "Yi-1.5-34B-Chat", "family": "Yi", "params": 34.4, "active": 34.4, "default_quant": "0.58", "arch": "Dense", "ctx": "32K"},
    {"slug": "glm-4-9b", "name": "GLM-4-9B-Chat", "family": "GLM", "params": 9.4, "active": 9.4, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "glm-4-32b", "name": "GLM-4-32B", "family": "GLM", "params": 32.0, "active": 32.0, "default_quant": "0.58", "arch": "Dense", "ctx": "128K"},
    {"slug": "starcoder2-15b", "name": "StarCoder2-15B", "family": "BigCode", "params": 15.9, "active": 15.9, "default_quant": "0.58", "arch": "Dense", "ctx": "16K"},
    {"slug": "olmo-2-32b", "name": "OLMo-2-32B-Instruct", "family": "AllenAI", "params": 32.2, "active": 32.2, "default_quant": "0.58", "arch": "Dense", "ctx": "4K"},
    {"slug": "minimax-01-456b", "name": "MiniMax-01 456B MoE", "family": "MiniMax", "params": 456.0, "active": 45.9, "default_quant": "1.05", "arch": "MoE (45.9B active)", "ctx": "4M"},
]


def kv_gb_per_1k(slug: str, params: float) -> tuple[float, int, int, int, bool, str]:
    layers, kv_heads, head_dim, mla, hf_repo = ARCH_DEFAULTS.get(
        slug, (40, 8, 128, False, f"huggingface/{slug}")
    )
    if mla:
        # DeepSeek MLA stores compressed latent KV + RoPE key (~576 dims * 1 head * 2 bytes FP16)
        per_1k = layers * head_dim * 2 * 1024 / (1024 ** 3)
    else:
        # Standard GQA: 2 (K+V) * layers * kv_heads * head_dim * 2 bytes (FP16) * 1024
        per_1k = 2 * layers * kv_heads * head_dim * 2 * 1024 / (1024 ** 3)
    return round(per_1k, 4), layers, kv_heads, head_dim, mla, hf_repo


def est_vram(slug: str, params: float, q: float, ctx_k: int = 8) -> tuple[float, float, float]:
    weights = params * q
    per_1k, _, _, _, _, _ = kv_gb_per_1k(slug, params)
    kv = ctx_k * per_1k
    overhead = (weights + kv) * 0.12 + 0.8
    return round(weights, 1), round(kv + overhead, 1), round(weights + kv + overhead, 1)


def gpu_rec(vram: float) -> str:
    if vram <= 8:
        return "1x RTX 4060 8GB / 16GB Apple Silicon"
    if vram <= 12:
        return "1x RTX 3060 12GB / RTX 4070 12GB / 16GB Mac"
    if vram <= 16:
        return "1x RTX 4060 Ti 16GB / RTX 4080 16GB / 24GB Mac"
    if vram <= 24:
        return "1x RTX 3090 or RTX 4090 24GB / 36GB Mac"
    if vram <= 32:
        return "1x RTX 5090 32GB / 48GB Mac / 1x L40S 48GB"
    if vram <= 48:
        return "1x L40S / A6000 48GB or 2x RTX 4090 24GB"
    if vram <= 80:
        return "1x A100 80GB / H100 80GB / 128GB Mac Studio"
    if vram <= 160:
        return "2x A100/H100 80GB or 4x L40S 48GB"
    if vram <= 320:
        return "4x H100 80GB or 4x A100 80GB"
    return "8x H200 141GB or 8x–16x H100 80GB cluster"


def est_tok_s(active_params: float, q: float, bw_gb_s: float) -> str:
    active_bytes = max(active_params * q, 0.5)
    tps = (bw_gb_s * 0.72) / active_bytes
    return f"~{max(1, round(tps))} tok/s"


def fit_status(required: float, cap: float, active_params: float, q: float, bw_gb_s: float) -> str:
    tps = est_tok_s(active_params, q, bw_gb_s)
    if required <= cap * 0.88:
        return f"Fits comfortably (16K–32K ctx · {tps})"
    if required <= cap:
        return f"Fits (4K–8K ctx · {tps})"
    return f'OOM (+{required - cap:.1f} GB) · <a href="https://runpod.io?ref=20i9zfl1" target="_blank" rel="sponsored noopener noreferrer">Rent Cloud GPU</a>'


def build_page(m: dict, peers: list[dict], lastmod: str) -> str:
    slug = m["slug"]
    name = m["name"]
    params = m["params"]
    active = m["active"]
    per_1k, layers, kv_heads, head_dim, mla, hf_repo = kv_gb_per_1k(slug, params)

    q3_w, q3_kv, q3_tot = est_vram(slug, params, 0.38, 8)
    q4_w, q4_kv, q4_tot = est_vram(slug, params, 0.58, 8)
    fp8_w, fp8_kv, fp8_tot = est_vram(slug, params, 1.05, 8)
    fp16_w, fp16_kv, fp16_tot = est_vram(slug, params, 2.0, 8)
    _, _, q4_32k = est_vram(slug, params, 0.58, 32)

    tp_size = 1 if q4_tot <= 48 else (2 if q4_tot <= 140 else (4 if q4_tot <= 300 else 8))
    tight_flag = " --kv-cache-dtype fp8" if q4_tot > 20 else ""
    vllm_cmd = f"vllm serve {hf_repo} --tensor-parallel-size {tp_size} --max-model-len 16384 --gpu-memory-utilization 0.92{tight_flag}"

    ngl_24g = min(layers, max(0, int((22.0 / max(q4_tot, 1.0)) * layers)))
    llama_cmd = f"llama-server -hf {hf_repo} -ngl {ngl_24g} -c 16384 -fa"
    ollama_tag = slug.replace("-1-5b", ":1.5b").replace("-", ":") if ":" not in slug else slug
    ollama_cmd = f"OLLAMA_FLASH_ATTENTION=1 OLLAMA_KV_CACHE_TYPE=q8_0 ollama run {hf_repo.split('/')[-1].lower()}"

    attn_note = (
        f"DeepSeek MLA (Multi-Head Latent Attention, {layers} layers, compressed latent dim {head_dim}) cuts KV cache to ~{per_1k:.3f} GB per 1K tokens (~85–90% smaller than standard MHA)."
        if mla
        else f"Standard GQA ({layers} layers, {kv_heads} KV heads, head_dim {head_dim}) uses ~{per_1k:.3f} GB FP16 KV cache per 1K tokens at batch=1."
    )

    url = f"https://tools.imuxuan.com/vram-calculator/{slug}/"
    title = f"{name} VRAM Calculator: KV Cache, {gpu_rec(q4_tot).split('/')[0].strip()} & vLLM Flags"
    if len(title) > 68:
        title = f"{name} VRAM Calculator: KV Cache & vLLM Flags | Imuxuan"
    desc = f"Exact {name} ({m['arch']}) VRAM calculator: Q4_K_M ~{q4_tot} GB, FP8 ~{fp8_tot} GB, FP16 ~{fp16_tot} GB at 8K ctx. Includes {layers}-layer KV cache math, tok/s & vLLM/llama.cpp CLI."

    app_ld = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": f"{name} VRAM & KV Cache Calculator",
        "url": url,
        "inLanguage": "en",
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "All",
        "isAccessibleForFree": True,
        "dateModified": lastmod,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "featureList": [
            f"{layers}-layer {'MLA' if mla else f'GQA ({kv_heads} KV heads)'} KV cache memory math",
            "Copy-paste vLLM, llama.cpp (-ngl) & Ollama CLI flags",
            "RTX 4090 / RTX 5090 / Apple Silicon tok/s throughput matrix",
        ],
        "author": {
            "@type": "Person",
            "name": "Leo Tyndale",
            "url": "https://github.com/leotyndale",
            "sameAs": ["https://github.com/leotyndale", "https://dev.to/leotyndale"],
        },
        "description": desc,
    }
    faq_ld = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": f"How much VRAM does {name} need in Q4_K_M?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"{name} requires ~{q4_w} GB for Q4_K_M weights plus ~{q4_kv} GB for 8K KV cache ({per_1k:.3f} GB/1K) and runtime overhead, totaling ~{q4_tot} GB VRAM (or ~{q4_32k} GB at 32K context). Recommended hardware: {gpu_rec(q4_tot)}."
                }
            },
            {
                "@type": "Question",
                "name": f"Can a single RTX 4090 (24GB) run {name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"In Q4_K_M at 8K context, {name} uses ~{q4_tot} GB VRAM. On a 24GB RTX 4090 (1008 GB/s), you can offload {ngl_24g}/{layers} layers in llama.cpp ({est_tok_s(active, 0.58, 1008)} when fully in VRAM)."
                }
            },
            {
                "@type": "Question",
                "name": f"What is the best vLLM command for {name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"Run `{vllm_cmd}` on {gpu_rec(q4_tot)}."
                }
            }
        ]
    }
    bc_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://tools.imuxuan.com/"},
            {"@type": "ListItem", "position": 2, "name": "LLM VRAM Calculator", "item": "https://tools.imuxuan.com/vram-calculator/"},
            {"@type": "ListItem", "position": 3, "name": name, "item": url}
        ]
    }

    peer_links = "".join(
        f'<a class="tag-pill" href="/vram-calculator/{p["slug"]}/" style="display:inline-block;padding:6px 12px;border:1px solid var(--border);border-radius:999px;font-size:13px;text-decoration:none;color:var(--fg);margin:4px">{p["name"]}</a>'
        for p in peers[:3]
    )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://tools.imuxuan.com/apple-touch-icon.png">
<link rel="icon" type="image/x-icon" href="/favicon.ico?v=20261208a">
<link rel="stylesheet" href="/assets/style.css?v=20261205">
<script>(function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}})(window,document,'script','dataLayer','GTM-T3NH7JFM');</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6702418077134170" crossorigin="anonymous"></script>
<script type="application/ld+json">{json.dumps(app_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(bc_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
</head>
<body data-engine="ai-vram" data-default-params="{params}" data-default-quant="{m['default_quant']}" data-model-name="{name}">
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T3NH7JFM" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<div class="wrap">
<nav class="nav">
  <a class="brand" href="/"><span class="brand-mark"><svg viewBox="0 0 64 64" fill="none"><path d="M47 16C31 16 18.5 25.5 17 41.5c-.2 2.2 1.4 3.5 3.4 3.5 14.5 0 26.6-10.5 26.6-29z" fill="#fff"/><path d="M16 48c5.5-5.5 14-12.5 24-18.5" stroke="#059669" stroke-width="3.6" stroke-linecap="round"/><path d="M48 44l1.4 3.4L53 48.8l-3.6 1.4L48 53.5l-1.4-3.3L43 48.8l3.6-1.4L48 44z" fill="#fef08a"/></svg></span><span>Imuxuan DevTools</span></a>
  <div class="nav-links">
    <a href="/ai-token-calculator/">AI Token</a>
    <a href="/vram-calculator/">LLM VRAM</a>
    <a href="/deepseek-vram-calculator/">DeepSeek VRAM</a>
    <a href="/aws-vpc-cidr-calculator/">AWS CIDR</a>
    <button id="themeToggle" class="icon-btn" onclick="toggleTheme()" title="Theme" aria-label="Toggle color theme">🌙</button>
  </div>
</nav>
<div class="breadcrumb">
  <a href="/">Home</a><span>/</span>
  <a href="/vram-calculator/">LLM VRAM Calculator</a><span>/</span>
  <span>{name}</span>
</div>
<section class="hero tool-hero">
  <h1>{name} VRAM Calculator &amp; GPU Sizing</h1>
  <p>Architecture: <strong>{m['arch']}</strong> ({params}B total params · {layers} layers · max context {m['ctx']}). At 8K context, <strong>Q4_K_M needs ~{q4_tot} GB VRAM</strong> ({gpu_rec(q4_tot)}) and <strong>FP8 needs ~{fp8_tot} GB VRAM</strong>.</p>
</section>
<div class="panel" id="tool-root"></div>
<div class="panel" data-affiliate="gpu" style="border-left:4px solid #059669"></div>
<div class="panel">
  <h2>Exact Hardware &amp; KV Cache Summary ({name})</h2>
  <p style="margin-bottom:8px">{attn_note} At 8K context, Q4_K_M totals <strong>{q4_tot} GB</strong> ({q4_w} GB weights + {q4_kv} GB KV &amp; overhead), scaling to <strong>{q4_32k} GB</strong> at 32K context. Compare all GPUs in the <a href="/vram-calculator/">Local AI Hardware &amp; LLM VRAM Calculator</a>.</p>
  <table>
    <thead><tr><th>Precision / Format</th><th>Model Weights</th><th>KV Cache + Overhead (8K)</th><th>Total Est. VRAM</th><th>Recommended GPU</th></tr></thead>
    <tbody>
      <tr><td><strong>IQ3_XS (3-bit)</strong></td><td>{q3_w} GB</td><td>{q3_kv} GB</td><td><strong>{q3_tot} GB</strong></td><td>{gpu_rec(q3_tot)}</td></tr>
      <tr><td><strong>Q4_K_M / AWQ (4-bit)</strong></td><td>{q4_w} GB</td><td>{q4_kv} GB</td><td><strong>{q4_tot} GB</strong></td><td>{gpu_rec(q4_tot)}</td></tr>
      <tr><td><strong>FP8 / INT8 (8-bit)</strong></td><td>{fp8_w} GB</td><td>{fp8_kv} GB</td><td><strong>{fp8_tot} GB</strong></td><td>{gpu_rec(fp8_tot)}</td></tr>
      <tr><td><strong>FP16 / BF16 (16-bit)</strong></td><td>{fp16_w} GB</td><td>{fp16_kv} GB</td><td><strong>{fp16_tot} GB</strong></td><td>{gpu_rec(fp16_tot)}</td></tr>
    </tbody>
  </table>
</div>
<div class="panel">
  <h2>Ready-to-Run Serving CLI ({hf_repo})</h2>
  <p style="font-size:13px;color:var(--muted);margin-bottom:8px">Copy-paste flags tuned for {name} ({layers} layers, 16K context, {tp_size}x GPU tensor parallel):</p>
  <pre style="background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:10px;overflow-x:auto;font-size:12.5px"><code># vLLM (Production OpenAI-compatible server)
{vllm_cmd}

# llama.cpp (24GB RTX 4090 layer offload: {ngl_24g}/{layers} layers on GPU)
{llama_cmd}

# Ollama (Flash Attention + q8_0 KV cache)
{ollama_cmd}</code></pre>
</div>
<div class="panel">
  <h2>Hardware Compatibility &amp; Theoretical Decode Speed ({name} Q4_K_M ~{q4_tot} GB)</h2>
  <table>
    <thead><tr><th>Hardware</th><th>Memory &amp; Bandwidth</th><th>Q4_K_M (8K Ctx) Fit &amp; Est. Speed</th></tr></thead>
    <tbody>
      <tr><td>NVIDIA RTX 3090 / RTX 4090</td><td>24 GB · 1,008 GB/s</td><td>{fit_status(q4_tot, 24, active, 0.58, 1008)}</td></tr>
      <tr><td>NVIDIA RTX 5090</td><td>32 GB · 1,792 GB/s</td><td>{fit_status(q4_tot, 32, active, 0.58, 1792)}</td></tr>
      <tr><td>NVIDIA L40S / RTX A6000</td><td>48 GB · 864 GB/s</td><td>{fit_status(q4_tot, 48, active, 0.58, 864)}</td></tr>
      <tr><td>NVIDIA H100 (Single PCIe/SXM)</td><td>80 GB · 3,350 GB/s</td><td>{fit_status(q4_tot, 80, active, 0.58, 3350)}</td></tr>
      <tr><td>Apple M4 Max Studio</td><td>128 GB (~96 GB GPU) · 546 GB/s</td><td>{fit_status(q4_tot, 96, active, 0.58, 546)}</td></tr>
    </tbody>
  </table>
</div>
<div class="panel">
  <h2>Frequently Asked Questions</h2>
  <details class="faq-item" open>
    <summary>How much VRAM does {name} need in Q4_K_M?</summary>
    <p>{name} requires ~{q4_w} GB for 4-bit Q4_K_M weights plus ~{q4_kv} GB for 8K KV cache and CUDA runtime overhead, totaling <strong>{q4_tot} GB VRAM</strong> ({q4_32k} GB at 32K context).</p>
  </details>
  <details class="faq-item" open>
    <summary>Can a single RTX 4090 (24GB) run {name}?</summary>
    <p>{fit_status(q4_tot, 24, active, 0.58, 1008)}. With llama.cpp hybrid CPU/GPU offload, you can keep {ngl_24g} of {layers} layers in 24GB VRAM.</p>
  </details>
  <details class="faq-item">
    <summary>How is KV cache calculated for {m['arch']} ({layers} layers)?</summary>
    <p>{attn_note} Total VRAM = Weights + (KV per 1K tokens &times; Context_K) + 12% CUDA/vLLM allocator buffer.</p>
  </details>
</div>
<div class="ad-slot">
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-6702418077134170" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({{}});</script>
</div>
<div class="panel">
  <h2>Similar VRAM-Tier Models &amp; API Cost Comparison</h2>
  <div style="margin-bottom:8px">{peer_links}</div>
  <p style="font-size:13px;color:var(--muted);margin:0">Hosting locally vs paying per token? <a href="/ai-token-calculator/">Compare self-hosted GPU cost vs API token pricing &rarr;</a></p>
</div>
<footer class="footer">
  <span>Imuxuan DevTools · 100% client-side privacy tools</span>
  <span><a href="/vram-calculator/">All VRAM Guides</a> · <a href="/ai-token-calculator/">AI Token Cost</a> · <a href="/privacy/">Privacy</a></span>
</footer>
</div>
<script src="/assets/common.js?v=20261205"></script>
<script src="/assets/engines/ai.js?v=20261205"></script>
<script src="/assets/affiliate-config.js?v=20261205"></script>
</body>
</html>
"""


def inject_affiliate_card(html_path: Path, kind: str) -> bool:
    if not html_path.exists():
        return False
    text = html_path.read_text(encoding="utf-8")
    changed = False
    if 'data-affiliate=' not in text:
        marker = '<div class="panel" id="tool-root"></div>'
        if marker in text:
            card = f'{marker}\n<div class="panel" data-affiliate="{kind}" style="border-left:4px solid #059669"></div>'
            text = text.replace(marker, card, 1)
            changed = True
    if 'affiliate-config.js' not in text:
        text = text.replace('</body>', '<script src="/assets/affiliate-config.js?v=20261205"></script>\n</body>', 1)
        changed = True
    if changed:
        html_path.write_text(text, encoding="utf-8")
    return changed


def inject_model_directory(hub_path: Path, models: list[dict]) -> bool:
    if not hub_path.exists():
        return False
    text = hub_path.read_text(encoding="utf-8")
    if 'id="llm-model-directory"' in text:
        return False
    cards = []
    for m in models:
        _, _, q4_tot = est_vram(m["slug"], m["params"], 0.58, 8)
        cards.append(
            f'<a href="/vram-calculator/{m["slug"]}/" style="display:block;padding:10px 12px;border:1px solid var(--border);border-radius:10px;text-decoration:none;color:var(--fg)">'
            f'<div style="font-weight:700;font-size:14px">{m["name"]}</div>'
            f'<div style="font-size:12px;color:var(--muted)">{m["arch"]} · Q4_K_M ~{q4_tot} GB</div></a>'
        )
    section = (
        '\n<div class="panel" id="llm-model-directory">\n'
        f'  <h2>Popular Open-Weight LLM VRAM Guides ({len(models)} Models)</h2>\n'
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">\n'
        + "\n".join(cards)
        + "\n  </div>\n</div>\n"
    )
    anchor = '<div class="ad-slot">'
    if anchor in text:
        text = text.replace(anchor, section + anchor, 1)
    else:
        text = text.replace('</body>', section + '</body>', 1)
    hub_path.write_text(text, encoding="utf-8")
    return True


def update_sitemap(models: list[dict], changed_slugs: set[str]) -> int:
    sm_path = ROOT / "sitemap.xml"
    text = sm_path.read_text(encoding="utf-8")
    updated = 0
    for m in models:
        loc = f"https://tools.imuxuan.com/vram-calculator/{m['slug']}/"
        if loc not in text:
            entry = f"  <url><loc>{loc}</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>"
            text = text.replace("</urlset>", entry + "\n</urlset>")
            updated += 1
        elif m["slug"] in changed_slugs:
            pattern = re.compile(
                rf"(<url><loc>{re.escape(loc)}</loc><lastmod>)[^<]+(</lastmod>)"
            )
            new_text, count = pattern.subn(rf"\g<1>{TODAY}\g<2>", text)
            if count:
                text = new_text
                updated += 1
    if updated:
        sm_path.write_text(text, encoding="utf-8")
    return updated


def main():
    MODELS_PATH.parent.mkdir(parents=True, exist_ok=True)
    MODELS_PATH.write_text(json.dumps(MODELS, indent=2, ensure_ascii=False), encoding="utf-8")

    old_hashes = json.loads(HASHES_PATH.read_text(encoding="utf-8")) if HASHES_PATH.exists() else {}
    new_hashes = {}
    changed_slugs = set()
    generated = 0

    for idx, m in enumerate(MODELS):
        peers = [
            p for j, p in enumerate(MODELS)
            if j != idx and (p["family"] == m["family"] or abs(p["params"] - m["params"]) <= 20)
        ][:3]
        if len(peers) < 3:
            for p in MODELS:
                if p["slug"] != m["slug"] and p not in peers:
                    peers.append(p)
                if len(peers) >= 3:
                    break

        content_for_hash = build_page(m, peers, "HASH_DATE")
        digest = hashlib.sha256(content_for_hash.encode("utf-8")).hexdigest()[:16]
        prev = old_hashes.get(m["slug"], {})
        if prev.get("hash") != digest:
            lastmod = TODAY
            changed_slugs.add(m["slug"])
        else:
            lastmod = prev.get("lastmod", TODAY)

        new_hashes[m["slug"]] = {"hash": digest, "lastmod": lastmod}
        html = build_page(m, peers, lastmod)
        out_dir = OUT_BASE / m["slug"]
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "index.html").write_text(html, encoding="utf-8")
        generated += 1

    HASHES_PATH.write_text(json.dumps(new_hashes, indent=2, ensure_ascii=False), encoding="utf-8")

    aff_targets = [
        (ROOT / "vram-calculator" / "index.html", "gpu"),
        (ROOT / "deepseek-vram-calculator" / "index.html", "gpu"),
        (ROOT / "llama-vram-calculator" / "index.html", "gpu"),
        (ROOT / "ai-token-calculator" / "index.html", "gpu"),
        (ROOT / "aws-vpc-cidr-calculator" / "index.html", "cloud"),
        (ROOT / "ai-saas-unit-economics" / "index.html", "cloud"),
        (ROOT / "android-dp-converter" / "index.html", "dev"),
    ]
    aff_updated = sum(1 for p, k in aff_targets if inject_affiliate_card(p, k))
    dir_updated = inject_model_directory(ROOT / "vram-calculator" / "index.html", MODELS)
    sm_updated = update_sitemap(MODELS, changed_slugs)

    print(
        f"GENERATED_PAGES={generated} CHANGED_PAGES={len(changed_slugs)} "
        f"AFFILIATE_INJECTED={aff_updated} HUB_DIR_UPDATED={dir_updated} SITEMAP_UPDATED={sm_updated}"
    )


if __name__ == "__main__":
    main()
