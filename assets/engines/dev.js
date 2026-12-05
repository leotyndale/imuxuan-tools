(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'dev-jwt') {
    const sample = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDM5NDgyIiwibmFtZSI6IkxlbyIsInJvbGUiOiJBcmNoaXRlY3QiLCJpYXQiOjE3OTAwMDAwMDAsImV4cCI6MTg5MDAwMDAwMH0.demo_signature_not_verified';
    root.innerHTML = `
      <label data-en="Paste JWT Token" data-zh="粘贴 JWT Token">Paste JWT Token</label>
      <textarea id="jwtIn" style="min-height:100px"></textarea>
      <div id="jwtStatus" style="margin:10px 0"></div>
      <div class="row">
        <div><label>Header</label><pre id="jwtHead">-</pre></div>
        <div><label>Payload (Claims)</label><pre id="jwtPay">-</pre></div>
      </div>`;
    document.getElementById('jwtIn').value = sample;
    function b64uDecode(str){
      const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
      const bin = atob(pad);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }
    function run(){
      const raw = document.getElementById('jwtIn').value.trim();
      const parts = raw.split('.');
      const st = document.getElementById('jwtStatus');
      if (parts.length < 2) {
        st.innerHTML = '<div class="err">Invalid JWT format (expected header.payload.signature)</div>';
        return;
      }
      try {
        const h = JSON.parse(b64uDecode(parts[0]));
        const p = JSON.parse(b64uDecode(parts[1]));
        document.getElementById('jwtHead').textContent = JSON.stringify(h, null, 2);
        document.getElementById('jwtPay').textContent = JSON.stringify(p, null, 2);
        const now = Math.floor(Date.now() / 1000);
        let msg = '';
        if (p.iat) msg += `iat: ${new Date(p.iat * 1000).toLocaleString()} · `;
        if (p.exp) {
          const valid = p.exp > now;
          msg += `exp: ${new Date(p.exp * 1000).toLocaleString()} (${valid ? 'Active' : 'Expired'})`;
          st.innerHTML = `<div class="${valid ? 'ok' : 'err'}">${window.escHtml(msg)}</div>`;
        } else {
          st.innerHTML = '<div class="ok">Decoded (no exp claim)</div>';
        }
      } catch (e) {
        st.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`;
      }
    }
    document.getElementById('jwtIn').addEventListener('input', run);
    run();
  }

  if (engine === 'dev-codec') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Mode" data-zh="编码方式">Mode</label>
          <select id="cdMode">
            <option value="b64">Base64 (UTF-8 Safe)</option>
            <option value="b64u">Base64URL (JWT / OAuth)</option>
            <option value="url">URL Component (encodeURIComponent)</option>
          </select></div>
      </div>
      <div class="row">
        <div><label data-en="Input" data-zh="输入文本">Input</label><textarea id="cdIn">Hello 沐暄 DevTools & AI!</textarea></div>
        <div><label data-en="Output" data-zh="输出文本">Output</label><textarea id="cdOut" readonly></textarea></div>
      </div>
      <div class="btn-row">
        <button class="btn" id="cdEnc" data-en="Encode" data-zh="编码">Encode</button>
        <button class="btn btn-sec" id="cdDec" data-en="Decode" data-zh="解码">Decode</button>
        <button class="btn btn-sec" id="cdCopy" data-en="Copy Output" data-zh="复制结果">Copy Output</button>
      </div>
      <div id="cdMsg"></div>`;
    function enc(){
      const mode = document.getElementById('cdMode').value, v = document.getElementById('cdIn').value;
      const msg = document.getElementById('cdMsg');
      try {
        let out = '';
        if (mode === 'url') out = encodeURIComponent(v);
        else {
          const bytes = new TextEncoder().encode(v);
          let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b));
          out = btoa(bin);
          if (mode === 'b64u') out = out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        document.getElementById('cdOut').value = out;
        msg.innerHTML = '';
      } catch (e) { msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`; }
    }
    function dec(){
      const mode = document.getElementById('cdMode').value, v = document.getElementById('cdIn').value.trim();
      const msg = document.getElementById('cdMsg');
      try {
        let out = '';
        if (mode === 'url') out = decodeURIComponent(v);
        else {
          let b = v.replace(/-/g, '+').replace(/_/g, '/');
          b += '==='.slice((b.length + 3) % 4);
          const bin = atob(b);
          const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
          out = new TextDecoder().decode(bytes);
        }
        document.getElementById('cdOut').value = out;
        msg.innerHTML = '';
      } catch (e) { msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`; }
    }
    document.getElementById('cdEnc').addEventListener('click', enc);
    document.getElementById('cdDec').addEventListener('click', dec);
    document.getElementById('cdCopy').addEventListener('click', function(){ window.copyText(document.getElementById('cdOut').value, this); });
    enc();
  }

  if (engine === 'dev-regex') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Regex Pattern" data-zh="正则表达式">Regex Pattern</label><input id="rxPat" value="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"></div>
        <div><label data-en="Flags" data-zh="修饰符 (Flags)">Flags</label><input id="rxFlags" value="gi"></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-sec rx-pre" data-p="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}">Email</button>
        <button class="btn btn-sec rx-pre" data-p="https?:\\/\\/[^\\s/$.?#].[^\\s]*">URL</button>
        <button class="btn btn-sec rx-pre" data-p="(?:\\d{1,3}\\.){3}\\d{1,3}">IPv4</button>
        <button class="btn btn-sec rx-pre" data-p="v?(\\d+)\\.(\\d+)\\.(\\d+)">SemVer</button>
      </div>
      <label data-en="Test String" data-zh="测试文本">Test String</label>
      <textarea id="rxTxt" style="min-height:110px">Contact leo@imuxuan.com or support@example.org for v2.4.1 release notes at https://tools.imuxuan.com/</textarea>
      <div id="rxMsg" style="margin:8px 0"></div>
      <label data-en="Highlighted Matches" data-zh="匹配高亮结果">Highlighted Matches</label>
      <pre id="rxHi"></pre>
      <label data-en="Match Details" data-zh="匹配明细">Match Details</label>
      <pre id="rxList"></pre>`;
    function run(){
      const pat = document.getElementById('rxPat').value;
      const flags = document.getElementById('rxFlags').value;
      const txt = document.getElementById('rxTxt').value;
      const msg = document.getElementById('rxMsg');
      try {
        const re = new RegExp(pat, flags);
        const matches = [];
        if (flags.includes('g')) {
          for (const m of txt.matchAll(re)) {
            matches.push({ idx: m.index, val: m[0], groups: m.slice(1) });
            if (matches.length >= 200) break;
          }
        } else {
          const m = re.exec(txt);
          if (m) matches.push({ idx: m.index, val: m[0], groups: m.slice(1) });
        }
        let html = '', last = 0;
        for (const m of matches) {
          html += window.escHtml(txt.slice(last, m.idx));
          html += `<mark style="background:rgba(56,189,248,.35);color:#fff;border-radius:3px;padding:0 2px">${window.escHtml(m.val)}</mark>`;
          last = m.idx + m.val.length;
        }
        html += window.escHtml(txt.slice(last));
        document.getElementById('rxHi').innerHTML = html;
        document.getElementById('rxList').textContent = matches.length ? matches.map((m, i) => `#${i + 1} @${m.idx}: ${JSON.stringify(m.val)}${m.groups.length ? ' groups=' + JSON.stringify(m.groups) : ''}`).join('\n') : 'No matches';
        msg.innerHTML = `<div class="ok">${matches.length} match(es)</div>`;
      } catch (e) {
        msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`;
      }
    }
    document.querySelectorAll('.rx-pre').forEach(b => b.addEventListener('click', () => { document.getElementById('rxPat').value = b.dataset.p; run(); }));
    ['rxPat','rxFlags','rxTxt'].forEach(id => document.getElementById(id).addEventListener('input', run));
    run();
  }

  if (engine === 'dev-diff') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Original Text" data-zh="旧版本文本">Original Text</label>
          <textarea id="dfA">server {\n  listen 80;\n  server_name imuxuan.com;\n  gzip off;\n}</textarea></div>
        <div><label data-en="Modified Text" data-zh="新版本文本">Modified Text</label>
          <textarea id="dfB">server {\n  listen 443 ssl;\n  server_name tools.imuxuan.com;\n  gzip on;\n}</textarea></div>
      </div>
      <div class="btn-row">
        <button class="btn" id="dfRun" data-en="Compare Diff" data-zh="开始对比">Compare Diff</button>
        <label style="display:inline-flex;align-items:center;gap:6px;margin:0"><input type="checkbox" id="dfTrim"> <span data-en="Ignore trailing spaces" data-zh="忽略行尾空格">Ignore trailing spaces</span></label>
      </div>
      <div id="dfStat" style="margin-bottom:8px"></div>
      <div id="dfOut" class="diff-box"></div>`;
    function run(){
      const trim = document.getElementById('dfTrim').checked;
      const a = document.getElementById('dfA').value.split('\n');
      const b = document.getElementById('dfB').value.split('\n');
      const norm = s => trim ? s.trimEnd() : s;
      const m = a.length, n = b.length;
      const dp = Array.from({length: m + 1}, () => new Int32Array(n + 1));
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          dp[i][j] = norm(a[i]) === norm(b[j]) ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const ops = [];
      let i = 0, j = 0, add = 0, del = 0;
      while (i < m && j < n) {
        if (norm(a[i]) === norm(b[j])) { ops.push(['eq', a[i]]); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push(['del', a[i]]); del++; i++; }
        else { ops.push(['add', b[j]]); add++; j++; }
      }
      while (i < m) { ops.push(['del', a[i++]]); del++; }
      while (j < n) { ops.push(['add', b[j++]]); add++; }
      document.getElementById('dfStat').innerHTML = `<span class="ok">+${add} added</span> · <span class="err">-${del} removed</span>`;
      document.getElementById('dfOut').innerHTML = ops.map(([t, l]) => {
        const cls = t === 'add' ? 'diff-add' : t === 'del' ? 'diff-del' : 'diff-eq';
        const pfx = t === 'add' ? '+ ' : t === 'del' ? '- ' : '  ';
        return `<div class="${cls}">${pfx}${window.escHtml(l)}</div>`;
      }).join('');
    }
    document.getElementById('dfRun').addEventListener('click', run);
    run();
  }
})();
