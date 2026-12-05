(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'design-color') {
    root.innerHTML = `
      <div class="swatch" id="cSwatch"></div>
      <div class="row">
        <div><label data-en="Foreground HEX" data-zh="前景色 HEX">Foreground HEX</label><input id="cHex" value="#38bdf8"></div>
        <div><label data-en="Alpha Opacity (0 - 100%)" data-zh="透明度 Alpha (%)">Alpha Opacity (0 - 100%)</label><input id="cAlpha" type="number" min="0" max="100" value="100"></div>
        <div><label data-en="Background HEX (for WCAG)" data-zh="背景色 HEX (用于对比度)">Background HEX (for WCAG)</label><input id="cBg" value="#0b1120"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label">RGB / RGBA</div><div class="k-val" style="font-size:15px" id="cRgb">-</div></div>
        <div class="kpi"><div class="k-label">HSL</div><div class="k-val" style="font-size:15px" id="cHsl">-</div></div>
        <div class="kpi"><div class="k-label">Android #AARRGGBB</div><div class="k-val" style="font-size:16px" id="cAndroid">-</div></div>
        <div class="kpi"><div class="k-label">WCAG Contrast</div><div class="k-val" style="font-size:16px" id="cWcag">-</div></div>
      </div>`;
    function parseHex(h){
      let s = h.trim().replace(/^#/, '');
      if (s.length === 3) s = s.split('').map(c => c + c).join('');
      if (s.length === 8) s = s.slice(2);
      if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
      return [parseInt(s.slice(0,2),16), parseInt(s.slice(2,4),16), parseInt(s.slice(4,6),16), s.toUpperCase()];
    }
    function lum([r,g,b]){
      const a = [r,g,b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055)/1.055, 2.4); });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }
    function toHsl(r,g,b){
      r/=255; g/=255; b/=255;
      const max=Math.max(r,g,b), min=Math.min(r,g,b);
      let h=0, s=0, l=(max+min)/2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
      }
      return `hsl(${Math.round(h*360)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`;
    }
    function run(){
      const fg = parseHex(document.getElementById('cHex').value);
      const bg = parseHex(document.getElementById('cBg').value);
      const alpha = Math.min(100, Math.max(0, parseInt(document.getElementById('cAlpha').value || '100', 10)));
      if (!fg) return;
      const aHex = Math.round(alpha / 100 * 255).toString(16).padStart(2, '0').toUpperCase();
      const aDec = (alpha / 100).toFixed(2).replace(/\.00$/, '');
      document.getElementById('cRgb').textContent = alpha === 100 ? `rgb(${fg[0]}, ${fg[1]}, ${fg[2]})` : `rgba(${fg[0]}, ${fg[1]}, ${fg[2]}, ${aDec})`;
      document.getElementById('cHsl').textContent = toHsl(fg[0], fg[1], fg[2]);
      document.getElementById('cAndroid').textContent = `#${aHex}${fg[3]}`;
      const sw = document.getElementById('cSwatch');
      sw.style.background = `rgba(${fg[0]}, ${fg[1]}, ${fg[2]}, ${alpha / 100})`;
      if (bg) {
        const l1 = lum(fg), l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const lvl = ratio >= 7 ? 'AAA Pass' : ratio >= 4.5 ? 'AA Pass' : ratio >= 3 ? 'AA Large' : 'Fail';
        document.getElementById('cWcag').textContent = `${ratio.toFixed(2)}:1 (${lvl})`;
      }
    }
    ['cHex','cAlpha','cBg'].forEach(id => document.getElementById(id).addEventListener('input', run));
    run();
  }

  if (engine === 'design-rem') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Root Font Size (px)" data-zh="根字号 Root Font Size (px)">Root Font Size (px)</label><input id="rmBase" type="number" value="16" min="1"></div>
        <div><label data-en="Pixels (px)" data-zh="像素 (px)">Pixels (px)</label><input id="rmPx" type="number" value="24" step="any"></div>
        <div><label data-en="REM / EM" data-zh="REM / EM 值">REM / EM</label><input id="rmRem" type="number" value="1.5" step="any"></div>
      </div>
      <table><thead><tr><th>px</th><th>rem</th><th>Tailwind</th></tr></thead><tbody id="rmTbl"></tbody></table>`;
    function renderTbl(base){
      const sizes = [12, 14, 16, 18, 20, 24, 32, 48, 64];
      document.getElementById('rmTbl').innerHTML = sizes.map(px => {
        const r = (px / base).toFixed(4).replace(/\.?0+$/, '');
        const tw = (px / 4).toString().replace('.5', '.5');
        return `<tr><td>${px}px</td><td>${r}rem</td><td>p-${tw} / text</td></tr>`;
      }).join('');
    }
    document.getElementById('rmPx').addEventListener('input', () => {
      const b = parseFloat(document.getElementById('rmBase').value) || 16;
      const px = parseFloat(document.getElementById('rmPx').value) || 0;
      document.getElementById('rmRem').value = +(px / b).toFixed(4);
    });
    document.getElementById('rmRem').addEventListener('input', () => {
      const b = parseFloat(document.getElementById('rmBase').value) || 16;
      const rem = parseFloat(document.getElementById('rmRem').value) || 0;
      document.getElementById('rmPx').value = +(rem * b).toFixed(2);
    });
    document.getElementById('rmBase').addEventListener('input', () => {
      const b = parseFloat(document.getElementById('rmBase').value) || 16;
      const px = parseFloat(document.getElementById('rmPx').value) || 0;
      document.getElementById('rmRem').value = +(px / b).toFixed(4);
      renderTbl(b);
    });
    renderTbl(16);
  }
})();
