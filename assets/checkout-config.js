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
  mbd_audit_cn: "https://me.imuxuan.com/audit/",
  creem_audit_en: "https://me.imuxuan.com/audit/"
};

(function () {
  var FALLBACK_META = {
    mbd_mcp_kit: {
      isZh: true,
      subject: "[国内版早鸟预约] Local-First AI Coding 隐私脱敏与 MCP 套件 (¥69)",
      body: "您好李老师，我想购买 Local-First AI Coding 隐私脱敏与 MCP 套件（国内版 ¥69，微信/支付宝）。通道过审后请发直购链接给我。"
    },
    creem_mcp_kit: {
      isZh: false,
      subject: "[Preorder Global] Local-First AI Coding Privacy & MCP Kit ($19)",
      body: "Hi Leo, I want to purchase the Local-First AI Coding Privacy & MCP Kit ($19). Please send the checkout link once live."
    },
    mbd_android_kit: {
      isZh: true,
      subject: "[国内版早鸟预约] Android / 跨端高并发架构与端侧 AI 实战包 (¥79)",
      body: "您好李老师，我想购买 Android / 跨端高并发架构实战包（国内版 ¥79，微信/支付宝）。通道过审后请发直购链接给我。"
    },
    creem_android_kit: {
      isZh: false,
      subject: "[Preorder Global] Android & Cross-Platform High-Concurrency Arch Kit ($29)",
      body: "Hi Leo, I want to purchase the Android & Cross-Platform Architecture Kit ($29). Please send the checkout link once live."
    },
    mbd_audit_cn: {
      isZh: true,
      subject: "[B2B 异步架构审计预约] 72h 脱敏诊断报告 (¥6,999 / ¥9,999)",
      body: "您好李老师，我希望预约 B2B 异步架构与端侧 AI 审计（72小时脱敏书面报告，¥6,999 / ¥9,999）。\n\n项目类型（非出行/网约车/导航/金融科技）：\n核心痛点（启动/卡顿/包体/端侧AI/AI安全合规）：\n期望交付时间："
    },
    creem_audit_en: {
      isZh: false,
      subject: "[B2B Async Architecture Audit] 72h Diagnostic Report ($999 / $1,499)",
      body: "Hi Leo, I would like to book the 72h B2B Async Architecture & On-Device AI Audit ($999 / $1,499).\n\nProject scope (non-mobility/navigation/fintech):\nPrimary bottleneck:\nRedacted artifact availability:"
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
        el.addEventListener("click", function (ev) {
          var liveUrl = (cfg[key] || "").trim();
          pushTrack({
            event: "checkout_click",
            checkout_key: key,
            is_fallback: !liveUrl,
            page_path: window.location.pathname
          });
          if (!liveUrl) {
            var leadForm = document.getElementById("mcpLeadForm") || document.getElementById("androidLeadForm");
            if (leadForm) {
              ev.preventDefault();
              leadForm.scrollIntoView({ behavior: "smooth", block: "center" });
              var input = leadForm.querySelector("input[type='email']");
              if (input) input.focus();
              var msgBox = document.getElementById("leadMsg");
              if (msgBox) {
                var zh = meta.isZh || (window.getLang && window.getLang() === "zh");
                msgBox.className = "ok";
                msgBox.innerHTML = zh
                  ? "收银通道审核中（预计 1–3 天内开通微信/支付宝与国际卡直付）。请在上方留下邮箱，开通第一时间发送直购链接与早鸟立减；也可直接发邮件至 <code>leotyndale@gmail.com</code>。"
                  : "Direct checkout is in final KYC review (expected live in 1–3 days). Leave your email above to get the instant checkout link &amp; early-bird price, or email <code>leotyndale@gmail.com</code>.";
              }
            }
          }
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
