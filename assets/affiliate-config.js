/* Single-source-of-truth affiliate config for Imuxuan DevTools.
 * Replace placeholder ref/tracking params once your affiliate accounts are approved.
 * All links automatically render with rel="sponsored noopener noreferrer".
 */
window.IMUXUAN_AFFILIATES = {
  runpod: {
    name: "RunPod Cloud GPU",
    tagline: "RTX 4090 / A6000 48GB / H100 from $0.34/hr · 1-click vLLM & Ollama",
    url: "https://www.runpod.io/console/gpu-cloud?ref=imuxuan"
  },
  vultr: {
    name: "Vultr Cloud GPU & VPS",
    tagline: "Dedicated NVIDIA L40S / A100 / H100 + VPC networking · $250 free credit",
    url: "https://www.vultr.com/products/cloud-gpu/?ref=imuxuan"
  },
  vastai: {
    name: "Vast.ai On-Demand GPU",
    tagline: "Lowest-cost community & datacenter GPUs for local LLM fine-tuning & inference",
    url: "https://cloud.vast.ai/?ref_id=imuxuan"
  },
  digitalocean: {
    name: "DigitalOcean GPU & Droplets",
    tagline: "Simple cloud VPC & H100 GPU Droplets · $200 credit for new accounts",
    url: "https://www.digitalocean.com/products/gpu-droplets?refcode=imuxuan"
  },
  jetbrains: {
    name: "Chat Memory AI History & MCP (JetBrains Plugin)",
    tagline: "Search Cursor, Antigravity, Codex & ChatGPT history inside IntelliJ / Android Studio",
    url: "https://plugins.jetbrains.com/vendor/5cabccf2-2c7c-4ea4-86e7-afdd99659b7e"
  }
};

(function () {
  function renderAffiliateCard(el) {
    const kind = el.dataset.affiliate || "gpu";
    const aff = window.IMUXUAN_AFFILIATES;
    if (!aff) return;
    let title = "Need Cloud GPU Headroom? Deploy in 60 Seconds";
    let primary = aff.runpod;
    let secondary = aff.vultr;
    if (kind === "cloud") {
      title = "Deploying Production VPC / AI Workloads?";
      primary = aff.vultr;
      secondary = aff.digitalocean;
    } else if (kind === "dev") {
      title = "Built for Developers & AI Engineers";
      primary = aff.jetbrains;
      secondary = aff.runpod;
    }
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#059669;margin-bottom:4px">Recommended Infrastructure</div>' +
          '<div style="font-size:15px;font-weight:700;margin-bottom:4px">' + title + '</div>' +
          '<div style="font-size:13px;color:var(--muted)">' + primary.name + ': ' + primary.tagline + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<a class="btn" href="' + primary.url + '" target="_blank" rel="sponsored noopener noreferrer">' + primary.name + ' →</a>' +
          '<a class="btn btn-sec" href="' + secondary.url + '" target="_blank" rel="sponsored noopener noreferrer">' + secondary.name + '</a>' +
        '</div>' +
      '</div>';
  }
  function init() {
    document.querySelectorAll("[data-affiliate]").forEach(renderAffiliateCard);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
