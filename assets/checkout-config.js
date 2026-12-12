/* Single-source-of-truth checkout links for Imuxuan DevTools Kits & GDE Advisory.
 * Fill in the 6 URLs below after Mianbaoduo creator approval & Creem live KYC activation.
 * Empty strings automatically degrade to a pre-filled direct order/waitlist email link.
 * Ready Creem Live product links (uncomment once Sumsub KYC activates Live Payments):
 *   creem_mcp_kit:     "https://www.creem.io/payment/prod_7P1FtRZLQ4ezkMGv8mWigA"
 *   creem_android_kit: "https://www.creem.io/payment/prod_4wztcFkFouTiqfp55WTdEK"
 *   creem_audit_en:    "https://www.creem.io/payment/prod_1T1cSxXM6FS6QzoLWiLmbB"
 */
window.IMUXUAN_CHECKOUT = {
  mbd_mcp_kit: "",
  creem_mcp_kit: "",
  mbd_android_kit: "",
  creem_android_kit: "",
  mbd_audit_cn: "",
  creem_audit_en: ""
};

(function () {
  var FALLBACK_META = {
    mbd_mcp_kit: {
      subject: "[Preorder CN] Local-First AI Coding Privacy & MCP Kit (¥69)",
      body: "Hi Leo, I want to purchase the Local-First AI Coding Privacy & MCP Kit (¥69 via WeChat/Alipay). Please send the checkout link or archive."
    },
    creem_mcp_kit: {
      subject: "[Preorder Global] Local-First AI Coding Privacy & MCP Kit ($19)",
      body: "Hi Leo, I want to purchase the Local-First AI Coding Privacy & MCP Kit ($19). Please send the checkout link."
    },
    mbd_android_kit: {
      subject: "[Preorder CN] Android & Cross-Platform High-Concurrency Arch Kit (¥79)",
      body: "Hi Leo, I want to purchase the Android & Cross-Platform Architecture Kit (¥79 via WeChat/Alipay). Please send the checkout link."
    },
    creem_android_kit: {
      subject: "[Preorder Global] Android & Cross-Platform High-Concurrency Arch Kit ($29)",
      body: "Hi Leo, I want to purchase the Android & Cross-Platform Architecture Kit ($29). Please send the checkout link."
    },
    mbd_audit_cn: {
      subject: "[GDE 异步架构体检预约] 48h 脱敏诊断报告 (¥999)",
      body: "您好李老师，我希望预约 GDE 异步架构体检（¥999，48小时脱敏报告）。\n\n项目类型（非出行/网约车/金融科技）：\n核心痛点（启动/卡顿/包体/端侧AI）：\n期望交付时间："
    },
    creem_audit_en: {
      subject: "[GDE Async Architecture Audit] 48h Triage Report ($199)",
      body: "Hi Leo, I would like to book the 48h Async Architecture Audit ($199).\n\nProject scope (non-mobility/fintech):\nPrimary bottleneck:\nRepo/trace availability:"
    }
  };

  function pushTrack(payload) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  }

  function bindCheckoutLinks() {
    var cfg = window.IMUXUAN_CHECKOUT || {};
    var nodes = document.querySelectorAll("[data-checkout]");
    nodes.forEach(function (el) {
      var key = el.getAttribute("data-checkout");
      if (!key) return;
      var url = (cfg[key] || "").trim();
      var meta = FALLBACK_META[key] || {
        subject: "Imuxuan DevTools Kit Inquiry (" + key + ")",
        body: "Hi Leo, I am interested in " + key + "."
      };
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        el.removeAttribute("data-checkout-fallback");
      } else {
        var mailto =
          "mailto:leotyndale@gmail.com?subject=" +
          encodeURIComponent(meta.subject) +
          "&body=" +
          encodeURIComponent(meta.body);
        el.setAttribute("href", mailto);
        el.removeAttribute("target");
        el.setAttribute("data-checkout-fallback", "true");
      }

      if (!el.dataset.checkoutBound) {
        el.dataset.checkoutBound = "1";
        el.addEventListener("click", function () {
          var liveUrl = (cfg[key] || "").trim();
          pushTrack({
            event: "checkout_click",
            checkout_key: key,
            is_fallback: !liveUrl,
            page_path: window.location.pathname
          });
        });
      }
    });
  }

  window.refreshImuxuanCheckout = bindCheckoutLinks;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindCheckoutLinks);
  } else {
    bindCheckoutLinks();
  }
})();
