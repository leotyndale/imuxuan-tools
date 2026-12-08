#!/usr/bin/env python3
"""Programmatic SEO generator for tools.imuxuan.com open-weight LLM VRAM pages."""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS_PATH = ROOT / "data" / "llm_models.json"
OUT_BASE = ROOT / "vram-calculator"
TODAY = "2026-12-05"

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
    {"slug": "minimax-01-456b", "name": "MiniMax-01 456B MoE", "family": "MiniMax", "params": 456.0, "active": 45.9, "default_quant": "1.05", "arch": "MoE (45.9B active)", "ctx": "4M"}
]


def est_vram(params: float, q: float, ctx_k: int = 8) -> tuple[float, float, float]:
    weights = params * q
    kv_per_1k = 0.14 if params <= 10 else 0.22 if params <= 20 else 0.35 if params <= 40 else 0.50 if params <= 80 else 0.85
    kv = ctx_k * kv_per_1k
    overhead = (weights + kv) * 0.15 + 0.8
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


def fit_status(required: float, cap: float) -> str:
    if required <= cap * 0.88:
        return "Fits comfortably (headroom for 16K–32K ctx)"
    if required <= cap:
        return "Fits (4K–8K context)"
    return f"Needs +{required - cap:.1f} GB (use lower quant or cloud GPU)"


def build_page(m: dict, peers: list[dict]) -> str:
    slug = m["slug"]
    name = m["name"]
    params = m["params"]
    q4_w, q4_kv, q4_tot = est_vram(params, 0.58, 8)
    fp8_w, fp8_kv, fp8_tot = est_vram(params, 1.05, 8)
    fp16_w, fp16_kv, fp16_tot = est_vram(params, 2.0, 8)
    q3_w, q3_kv, q3_tot = est_vram(params, 0.38, 8)

    url = f"https://tools.imuxuan.com/vram-calculator/{slug}/"
    title = f"{name} VRAM Requirements & GPU Calculator (Q4_K_M / FP8 / FP16) | Imuxuan DevTools"
    desc = f"Exact GPU VRAM calculator for {name} ({m['arch']}). Q4_K_M needs ~{q4_tot} GB VRAM, FP8/INT8 needs ~{fp8_tot} GB, FP16 needs ~{fp16_tot} GB. Check RTX 4090, RTX 5090, Mac, and Cloud GPU sizing."

    faq_ld = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": f"How much VRAM does {name} need in Q4_K_M?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"{name} requires approximately {q4_w} GB for Q4_K_M weights plus {q4_kv} GB for 8K KV cache and runtime overhead, totaling ~{q4_tot} GB VRAM. Recommended hardware: {gpu_rec(q4_tot)}."
                }
            },
            {
                "@type": "Question",
                "name": f"Can a single RTX 4090 (24GB) run {name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"In Q4_K_M at 8K context, {name} uses ~{q4_tot} GB VRAM. Status on a single 24GB RTX 4090: {fit_status(q4_tot, 24)}."
                }
            },
            {
                "@type": "Question",
                "name": f"What is the best cloud GPU for hosting {name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"For production vLLM or Ollama hosting of {name} ({m['arch']}), target {gpu_rec(q4_tot)} in 4-bit or {gpu_rec(fp8_tot)} in FP8 on on-demand GPU clouds such as RunPod or Vultr."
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
        for p in peers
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
  <p>Architecture: <strong>{m['arch']}</strong> ({params}B total params · max context {m['ctx']}). At 8K context, <strong>Q4_K_M needs ~{q4_tot} GB VRAM</strong> ({gpu_rec(q4_tot)}) and <strong>FP8 needs ~{fp8_tot} GB VRAM</strong>.</p>
</section>
<div class="panel" id="tool-root"></div>
<div class="panel" data-affiliate="gpu" style="border-left:4px solid #059669"></div>
<div class="panel">
  <h2>{name} Memory Breakdown by Quantization (8K Context, Batch=1)</h2>
  <table>
    <thead><tr><th>Precision / Format</th><th>Model Weights</th><th>KV Cache + Overhead</th><th>Total Est. VRAM</th><th>Recommended GPU</th></tr></thead>
    <tbody>
      <tr><td><strong>IQ3_XS (3-bit)</strong></td><td>{q3_w} GB</td><td>{q3_kv} GB</td><td><strong>{q3_tot} GB</strong></td><td>{gpu_rec(q3_tot)}</td></tr>
      <tr><td><strong>Q4_K_M / AWQ (4-bit)</strong></td><td>{q4_w} GB</td><td>{q4_kv} GB</td><td><strong>{q4_tot} GB</strong></td><td>{gpu_rec(q4_tot)}</td></tr>
      <tr><td><strong>FP8 / INT8 (8-bit)</strong></td><td>{fp8_w} GB</td><td>{fp8_kv} GB</td><td><strong>{fp8_tot} GB</strong></td><td>{gpu_rec(fp8_tot)}</td></tr>
      <tr><td><strong>FP16 / BF16 (16-bit)</strong></td><td>{fp16_w} GB</td><td>{fp16_kv} GB</td><td><strong>{fp16_tot} GB</strong></td><td>{gpu_rec(fp16_tot)}</td></tr>
    </tbody>
  </table>
</div>
<div class="panel">
  <h2>Hardware Compatibility Check ({name} in Q4_K_M ~{q4_tot} GB)</h2>
  <table>
    <thead><tr><th>Hardware</th><th>Memory</th><th>Q4_K_M (8K Ctx) Fit</th></tr></thead>
    <tbody>
      <tr><td>NVIDIA RTX 3090 / RTX 4090</td><td>24 GB VRAM</td><td>{fit_status(q4_tot, 24)}</td></tr>
      <tr><td>NVIDIA RTX 5090</td><td>32 GB VRAM</td><td>{fit_status(q4_tot, 32)}</td></tr>
      <tr><td>NVIDIA L40S / RTX A6000</td><td>48 GB VRAM</td><td>{fit_status(q4_tot, 48)}</td></tr>
      <tr><td>NVIDIA A100 / H100 (Single)</td><td>80 GB VRAM</td><td>{fit_status(q4_tot, 80)}</td></tr>
      <tr><td>Apple Mac Studio (Unified)</td><td>128 GB (approx. 96 GB GPU)</td><td>{fit_status(q4_tot, 96)}</td></tr>
    </tbody>
  </table>
</div>
<div class="panel">
  <h2>Frequently Asked Questions</h2>
  <details class="faq-item" open>
    <summary>How much VRAM does {name} need in Q4_K_M?</summary>
    <p>{name} requires ~{q4_w} GB for 4-bit Q4_K_M weights plus ~{q4_kv} GB for 8K KV cache and CUDA runtime overhead, totaling <strong>{q4_tot} GB VRAM</strong>.</p>
  </details>
  <details class="faq-item" open>
    <summary>Can a single RTX 4090 (24GB) run {name}?</summary>
    <p>{fit_status(q4_tot, 24)} at Q4_K_M and 8K context. For long-context serving or multi-user concurrency, consider an on-demand 48GB/80GB cloud GPU.</p>
  </details>
  <details class="faq-item">
    <summary>How is VRAM calculated for {m['arch']} models?</summary>
    <p>Total VRAM = (Total Parameters &times; Bytes per Parameter) + (KV Cache per 1K tokens &times; Context &times; Batch) + 15% runtime buffer. Even for Mixture-of-Experts models, all total weights ({params}B) must be loaded in memory.</p>
  </details>
</div>
<div class="ad-slot">
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-6702418077134170" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({{}});</script>
</div>
<div class="panel">
  <h2>Compare Other Open-Weight LLM VRAM Guides</h2>
  <div>{peer_links}</div>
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
        _, _, q4_tot = est_vram(m["params"], 0.58, 8)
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


def update_sitemap(models: list[dict]) -> int:
    sm_path = ROOT / "sitemap.xml"
    text = sm_path.read_text(encoding="utf-8")
    added = 0
    new_entries = []
    for m in models:
        loc = f"https://tools.imuxuan.com/vram-calculator/{m['slug']}/"
        if loc not in text:
            new_entries.append(
                f"  <url><loc>{loc}</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>"
            )
            added += 1
    if new_entries:
        text = text.replace("</urlset>", "\n".join(new_entries) + "\n</urlset>")
        sm_path.write_text(text, encoding="utf-8")
    return added


def main():
    MODELS_PATH.parent.mkdir(parents=True, exist_ok=True)
    MODELS_PATH.write_text(json.dumps(MODELS, indent=2, ensure_ascii=False), encoding="utf-8")

    generated = 0
    for idx, m in enumerate(MODELS):
        peers = [p for j, p in enumerate(MODELS) if j != idx and (p["family"] == m["family"] or abs(p["params"] - m["params"]) <= 40)][:10]
        if len(peers) < 8:
            for p in MODELS:
                if p["slug"] != m["slug"] and p not in peers:
                    peers.append(p)
                if len(peers) >= 10:
                    break
        out_dir = OUT_BASE / m["slug"]
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "index.html").write_text(build_page(m, peers), encoding="utf-8")
        generated += 1

    # Inject affiliate cards into Top 5 existing high-intent tools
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
    sm_added = update_sitemap(MODELS)

    print(f"GENERATED_PAGES={generated} AFFILIATE_INJECTED={aff_updated} HUB_DIR_UPDATED={dir_updated} SITEMAP_ADDED={sm_added}")


if __name__ == "__main__":
    main()
