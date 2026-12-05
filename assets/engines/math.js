(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'math-speed') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Bandwidth (Mbps)" data-zh="宽带带宽 (Mbps)">Bandwidth (Mbps)</label><input id="spMbps" type="number" value="100" min="0.1" step="any"></div>
        <div><label data-en="File Size (GB)" data-zh="下载文件大小 (GB)">File Size (GB)</label><input id="spGb" type="number" value="10" min="0.001" step="any"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="Max Download Speed" data-zh="理论峰值下载速度">Max Download Speed</div><div class="k-val" id="spMbs">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Realistic TCP (~88%)" data-zh="实际稳定速度 (~88%)">Realistic TCP (~88%)</div><div class="k-val" id="spReal">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Estimated Transfer Time" data-zh="预计传输耗时">Estimated Transfer Time</div><div class="k-val" id="spTime">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Binary GiB Equivalent" data-zh="二进制 GiB 换算">Binary GiB Equivalent</div><div class="k-val" id="spGib">-</div></div>
      </div>`;
    function calc(){
      const mbps = Math.max(0.01, parseFloat(document.getElementById('spMbps').value || '100'));
      const gb = Math.max(0.001, parseFloat(document.getElementById('spGb').value || '10'));
      const mbs = mbps / 8;
      const real = mbs * 0.88;
      const sec = (gb * 1000) / real;
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
      document.getElementById('spMbs').textContent = mbs >= 1 ? mbs.toFixed(2) + ' MB/s' : (mbs * 1024).toFixed(0) + ' KB/s';
      document.getElementById('spReal').textContent = real >= 1 ? real.toFixed(2) + ' MB/s' : (real * 1024).toFixed(0) + ' KB/s';
      document.getElementById('spTime').textContent = (h ? h + 'h ' : '') + (m ? m + 'm ' : '') + s + 's';
      document.getElementById('spGib').textContent = (gb * 1000000000 / 1073741824).toFixed(2) + ' GiB';
    }
    ['spMbps','spGb'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
  }

  if (engine === 'math-base') {
    root.innerHTML = `
      <div class="row">
        <div><label>Binary (Base 2)</label><input id="b2" value="11111111"></div>
        <div><label>Octal (Base 8)</label><input id="b8" value="377"></div>
        <div><label>Decimal (Base 10)</label><input id="b10" value="255"></div>
        <div><label>Hexadecimal (Base 16)</label><input id="b16" value="FF"></div>
      </div>
      <div id="bMsg"></div>`;
    function parseBigIntRadix(str, base){
      let s = str.trim().replace(/^0[xbo]/i, '');
      let neg = false;
      if (s.startsWith('-')) { neg = true; s = s.slice(1); }
      if (!s) return null;
      const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
      let res = 0n, b = BigInt(base);
      for (const ch of s.toLowerCase()) {
        const d = digits.indexOf(ch);
        if (d < 0 || d >= base) throw new Error(`Invalid digit '${ch}' for base ${base}`);
        res = res * b + BigInt(d);
      }
      return neg ? -res : res;
    }
    function update(val, srcId){
      const msg = document.getElementById('bMsg');
      try {
        if (val === null) return;
        if (srcId !== 'b2') document.getElementById('b2').value = val.toString(2);
        if (srcId !== 'b8') document.getElementById('b8').value = val.toString(8);
        if (srcId !== 'b10') document.getElementById('b10').value = val.toString(10);
        if (srcId !== 'b16') document.getElementById('b16').value = val.toString(16).toUpperCase();
        const bits = (val < 0n ? (-val) : val).toString(2).length;
        msg.innerHTML = `<div class="ok">Bit length: ${bits} bits</div>`;
      } catch (e) { msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`; }
    }
    [['b2',2],['b8',8],['b10',10],['b16',16]].forEach(([id, base]) => {
      document.getElementById(id).addEventListener('input', e => {
        try { update(parseBigIntRadix(e.target.value, base), id); }
        catch (err) { document.getElementById('bMsg').innerHTML = `<div class="err">${window.escHtml(err.message)}</div>`; }
      });
    });
    update(255n, 'b10');
  }
})();
