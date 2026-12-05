(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'seo-word') {
    root.innerHTML = `
      <label data-en="Paste Text or Article" data-zh="粘贴中英文文章或内容">Paste Text or Article</label>
      <textarea id="wcIn">Imuxuan DevTools 提供纯本地运行的免费开发者工具，例如 AI Token 计算、JSON 格式化和 Android DP 换算。Fast, privacy-first browser utilities.</textarea>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="CJK Characters" data-zh="中文汉字数">CJK Characters</div><div class="k-val" id="wcCjk">0</div></div>
        <div class="kpi"><div class="k-label" data-en="English Words" data-zh="英文单词数">English Words</div><div class="k-val" id="wcEn">0</div></div>
        <div class="kpi"><div class="k-label" data-en="Chars (No Spaces)" data-zh="字符数 (不含空格)">Chars (No Spaces)</div><div class="k-val" id="wcNs">0</div></div>
        <div class="kpi"><div class="k-label" data-en="Reading Time" data-zh="预计阅读时间">Reading Time</div><div class="k-val" id="wcTime">-</div></div>
      </div>`;
    function run(){
      const s = document.getElementById('wcIn').value;
      const cjk = (s.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
      const en = (s.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[a-zA-Z0-9_'-]+/g) || []).length;
      const ns = s.replace(/\s+/g, '').length;
      const mins = cjk / 400 + en / 220;
      const sec = Math.max(1, Math.round(mins * 60));
      document.getElementById('wcCjk').textContent = String(cjk);
      document.getElementById('wcEn').textContent = String(en);
      document.getElementById('wcNs').textContent = String(ns);
      document.getElementById('wcTime').textContent = sec < 60 ? sec + ' sec' : (mins.toFixed(1) + ' min');
    }
    document.getElementById('wcIn').addEventListener('input', run);
    run();
  }

  if (engine === 'seo-utm') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Website URL *" data-zh="目标网址 *">Website URL *</label><input id="uUrl" value="https://tools.imuxuan.com/ai-token-calculator/"></div>
        <div><label>utm_source *</label><input id="uSrc" value="zhihu"></div>
        <div><label>utm_medium *</label><input id="uMed" value="social"></div>
        <div><label>utm_campaign *</label><input id="uCamp" value="devtools_2026"></div>
        <div><label>utm_content</label><input id="uCont" placeholder="top_cta"></div>
      </div>
      <label data-en="Generated Campaign URL" data-zh="生成的追踪链接">Generated Campaign URL</label>
      <pre id="uOut">-</pre>
      <div class="btn-row"><button class="btn" id="uCopy" data-en="Copy URL" data-zh="复制链接">Copy URL</button></div>
      <div id="uMsg"></div>`;
    function run(){
      const msg = document.getElementById('uMsg');
      try {
        const u = new URL(document.getElementById('uUrl').value.trim());
        const pairs = [['utm_source','uSrc'],['utm_medium','uMed'],['utm_campaign','uCamp'],['utm_content','uCont']];
        for (const [k, id] of pairs) {
          const val = document.getElementById(id).value.trim();
          if (val) u.searchParams.set(k, val);
        }
        document.getElementById('uOut').textContent = u.toString();
        msg.innerHTML = '';
      } catch (e) {
        msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`;
      }
    }
    ['uUrl','uSrc','uMed','uCamp','uCont'].forEach(id => document.getElementById(id).addEventListener('input', run));
    document.getElementById('uCopy').addEventListener('click', function(){ window.copyText(document.getElementById('uOut').textContent, this); });
    run();
  }
})();
