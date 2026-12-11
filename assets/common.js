(function(){
  const pageLang = document.documentElement.lang && document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  const hasStaticAlt = !!document.querySelector('link[rel="alternate"][hreflang="zh-CN"]');
  const initialLang = hasStaticAlt
    ? pageLang
    : (localStorage.getItem('imuxuan_tools_lang') || (navigator.language && navigator.language.startsWith('zh') ? 'zh' : 'en'));

  function syncThemeBtn(theme){
    const tBtn = document.getElementById('themeToggle');
    if (tBtn) tBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  function applyTheme(theme){
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    syncThemeBtn(theme);
  }
  window.toggleTheme = function(){
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    localStorage.setItem('imuxuan_tools_theme', next);
    applyTheme(next);
  };

  function applyLang(lang){
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en]').forEach(el => {
      const val = lang === 'zh' ? el.getAttribute('data-zh') : el.getAttribute('data-en');
      if (val !== null) el.textContent = val;
    });
    document.querySelectorAll('[data-ph-en]').forEach(el => {
      el.placeholder = lang === 'zh' ? el.getAttribute('data-ph-zh') : el.getAttribute('data-ph-en');
    });
    const btn = document.getElementById('langToggle');
    if (btn && btn.tagName === 'BUTTON') btn.textContent = lang === 'zh' ? 'English' : '中文';
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }
  window.getLang = function(){
    if (hasStaticAlt) return pageLang;
    return localStorage.getItem('imuxuan_tools_lang') || initialLang;
  };
  window.toggleLang = function(){
    const next = window.getLang() === 'en' ? 'zh' : 'en';
    localStorage.setItem('imuxuan_tools_lang', next);
    applyLang(next);
  };
  window.pushTrackEvent = function(eventName, params){
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName, page_path: window.location.pathname }, params || {}));
  };
  window.copyText = function(text, btn){
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      window.pushTrackEvent('tool_copy', { button_text: btn ? btn.textContent.trim() : '' });
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = (window.getLang() === 'zh') ? '已复制' : 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1400);
    });
  };
  window.escHtml = function(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  };
  window.filterHub = function(){
    const q = (document.getElementById('hubSearch')?.value || '').trim().toLowerCase();
    const activePill = document.querySelector('.cat-pill.active');
    const cat = activePill ? activePill.getAttribute('data-cat') : 'all';
    let shown = 0;
    document.querySelectorAll('#toolGrid .card').forEach(card => {
      const cCat = card.getAttribute('data-cat') || '';
      const hay = (card.getAttribute('data-search') || '').toLowerCase();
      const ok = (cat === 'all' || cCat === cat) && (!q || hay.includes(q));
      card.classList.toggle('hidden', !ok);
      if (ok) shown++;
    });
    const cnt = document.getElementById('hubCount');
    if (cnt) cnt.textContent = String(shown);
  };
  window.setHubCat = function(cat, el){
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    if (el) el.classList.add('active');
    window.filterHub();
  };

  document.addEventListener('keydown', e => {
    const searchEl = document.getElementById('hubSearch');
    if (!searchEl) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchEl.focus();
      searchEl.select();
    } else if (e.key === 'Escape' && document.activeElement === searchEl) {
      searchEl.value = '';
      window.filterHub();
      searchEl.blur();
    }
  });

  document.addEventListener('click', e => {
    const ctaEl = e.target.closest('[data-track-cta]');
    if (ctaEl) {
      window.pushTrackEvent('cta_click', {
        cta_name: ctaEl.getAttribute('data-track-cta') || '',
        target_url: ctaEl.getAttribute('href') || ''
      });
    }
    const affEl = e.target.closest('a[rel*="sponsored"]');
    if (affEl) {
      window.pushTrackEvent('affiliate_click', {
        affiliate_url: affEl.getAttribute('href') || '',
        affiliate_label: (affEl.textContent || '').trim()
      });
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('imuxuan_tools_theme') || 'light';
    applyTheme(savedTheme);
    applyLang(initialLang);
  });
})();
