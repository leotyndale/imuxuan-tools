/* Single-source-of-truth affiliate config for Imuxuan DevTools.
 * Replace placeholder ref/tracking params once your affiliate accounts are approved.
 * All links automatically render with rel="sponsored noopener noreferrer".
 */
window.IMUXUAN_AFFILIATES = {
  runpod: {
    name: "RunPod Cloud GPU",
    tagline: "RTX 4090 / A6000 48GB / H100 from $0.34/hr · 1-click vLLM & Ollama",
    url: "https://runpod.io?ref=20i9zfl1"
  },
  vultr: {
    name: "Vultr Cloud GPU & VPS",
    tagline: "Dedicated NVIDIA L40S / A100 / H100 + VPC networking · $300 free credit",
    url: "https://www.vultr.com/?ref=9940470"
  },
  digitalocean: {
    name: "DigitalOcean GPU & Droplets",
    tagline: "Simple cloud VPC & H100 GPU Droplets · $200 credit for new accounts",
    url: "https://www.digitalocean.com/products/gpu-droplets?refcode=b20bbbc9bd49"
  },
  jetbrains: {
    name: "Local-First AI Coding Kit",
    tagline: "Multi-IDE Chat Memory sync, PII sanitizer & SAFE-MCP checklist (¥69 / $19)",
    url: "/chat-memory/"
  },
  kits: {
    name: "All Pro Kits & GDE Audit",
    tagline: "AI Coding MCP Kit, Android Arch Kit & 48h Async Architecture Audit",
    url: "/kits/"
  }
};

(function () {
  function renderAffiliateCard(el) {
    const kind = el.dataset.affiliate || "gpu";
    const aff = window.IMUXUAN_AFFILIATES;
    if (!aff) return;
    let badge = "Recommended Infrastructure";
    let title = "Need Cloud GPU Headroom? Deploy in 60 Seconds";
    let primary = aff.runpod;
    let secondary = aff.vultr;
    let isInternal = false;
    if (kind === "cloud") {
      title = "Deploying Production VPC / AI Workloads?";
      primary = aff.vultr;
      secondary = aff.digitalocean;
    } else if (kind === "dev") {
      badge = "Local-First Engineering Kits";
      title = "Save 10+ Hours on AI Coding Memory & Android Architecture";
      primary = aff.jetbrains;
      secondary = aff.kits;
      isInternal = true;
    }
    const linkAttrs = isInternal ? '' : ' target="_blank" rel="sponsored noopener noreferrer"';
    const ctaAttrP = isInternal ? ' data-track-cta="dev_card_primary"' : '';
    const ctaAttrS = isInternal ? ' data-track-cta="dev_card_secondary"' : '';
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#059669;margin-bottom:4px">' + badge + '</div>' +
          '<div style="font-size:15px;font-weight:700;margin-bottom:4px">' + title + '</div>' +
          '<div style="font-size:13px;color:var(--muted)">' + primary.name + ': ' + primary.tagline + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<a class="btn" href="' + primary.url + '"' + linkAttrs + ctaAttrP + '>' + primary.name + ' →</a>' +
          '<a class="btn btn-sec" href="' + secondary.url + '"' + linkAttrs + ctaAttrS + '>' + secondary.name + '</a>' +
        '</div>' +
      '</div>';
  }
  function renderTieredAffiliateCard(el, opts) {
    const aff = window.IMUXUAN_AFFILIATES;
    if (!aff) return;
    const mode = el.dataset.affiliateTiered || "gpu";
    if (opts && opts.vram !== undefined) el.dataset.vramHint = String(opts.vram);
    if (opts && opts.monthlySpend !== undefined) el.dataset.monthlySpend = String(opts.monthlySpend);
    const vram = Number(el.dataset.vramHint || 24);
    const spend = Number(el.dataset.monthlySpend || 0);

    let headline = "Out of Local VRAM? Spin Up Dedicated GPU in 60s";
    let sub = aff.runpod.name + ": " + aff.runpod.tagline;
    let primary = aff.runpod;
    let secondary = aff.vultr;

    if (mode === "token" && spend >= 300) {
      headline = "Monthly API Spend > $300? Switch to Flat-Rate GPU Hosting";
      sub = "Self-host vLLM on RunPod or Vultr VPC to cut recurring token bills by 60%+";
    } else if (vram > 48) {
      headline = "Need Multi-GPU 80GB+ Cluster (" + vram + " GB VRAM)?";
      sub = "Vultr Dedicated H100/A100 VPC ($300 credit) · DigitalOcean GPU Droplets ($200 credit)";
      primary = aff.vultr;
      secondary = aff.digitalocean;
    } else if (vram > 24) {
      headline = "Need 48 GB VRAM (" + vram + " GB Required)?";
      sub = "RunPod A6000 / L40S 48GB (~$0.44–$0.79/hr) · 1-click vLLM for full 32K context";
    } else {
      headline = "Run 24 GB Class Models Without Buying Hardware";
      sub = "RunPod RTX 4090 24GB (~$0.34/hr) · Vultr Cloud GPU ($300 credit)";
    }

    const hEl = el.querySelector("[data-aff-headline]");
    const sEl = el.querySelector("[data-aff-sub]");
    const pEl = el.querySelector("[data-aff-primary]");
    const secEl = el.querySelector("[data-aff-secondary]");
    if (hEl) hEl.textContent = headline;
    if (sEl) sEl.textContent = sub;
    if (pEl) { pEl.href = primary.url; pEl.textContent = primary.name + " →"; }
    if (secEl) { secEl.href = secondary.url; secEl.textContent = secondary.name; }
  }
  window.updateTieredAffiliate = function (opts) {
    document.querySelectorAll("[data-affiliate-tiered]").forEach(function (el) {
      renderTieredAffiliateCard(el, opts);
    });
  };
  function init() {
    document.querySelectorAll("[data-affiliate]").forEach(renderAffiliateCard);
    document.querySelectorAll("[data-affiliate-tiered]").forEach(function (el) {
      renderTieredAffiliateCard(el);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
