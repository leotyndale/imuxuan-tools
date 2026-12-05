(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'ops-cidr') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="IPv4 CIDR Block" data-zh="IPv4 CIDR 网段">IPv4 CIDR Block</label><input id="cidIn" value="10.0.16.0/20"></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-sec cid-pre" data-v="192.168.1.0/24">192.168.1.0/24</button>
        <button class="btn btn-sec cid-pre" data-v="10.0.16.0/20">10.0.16.0/20 (VPC)</button>
        <button class="btn btn-sec cid-pre" data-v="172.16.0.0/16">172.16.0.0/16</button>
      </div>
      <div id="cidMsg"></div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="Network Address" data-zh="网络地址">Network Address</div><div class="k-val" style="font-size:17px" id="cNet">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Broadcast Address" data-zh="广播地址">Broadcast Address</div><div class="k-val" style="font-size:17px" id="cBcast">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Subnet Mask" data-zh="子网掩码">Subnet Mask</div><div class="k-val" style="font-size:17px" id="cMask">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Usable Hosts" data-zh="可用主机数">Usable Hosts</div><div class="k-val" style="font-size:17px" id="cHosts">-</div></div>
      </div>
      <table><tbody>
        <tr><th data-en="Usable Range" data-zh="可用 IP 范围">Usable Range</th><td id="cRange">-</td></tr>
        <tr><th data-en="Wildcard Mask" data-zh="反掩码 (Wildcard)">Wildcard Mask</th><td id="cWild">-</td></tr>
        <tr><th data-en="Total Addresses" data-zh="总 IP 数量">Total Addresses</th><td id="cTotal">-</td></tr>
      </tbody></table>`;
    const n2ip = n => [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.');
    function run(){
      const raw = document.getElementById('cidIn').value.trim();
      const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(raw);
      const msg = document.getElementById('cidMsg');
      if (!m) { msg.innerHTML = '<div class="err">Enter valid IPv4 CIDR, e.g. 192.168.1.0/24</div>'; return; }
      const oct = [1,2,3,4].map(i => parseInt(m[i], 10));
      const pfx = parseInt(m[5], 10);
      if (oct.some(o => o > 255) || pfx > 32) { msg.innerHTML = '<div class="err">Invalid IPv4 octet or prefix (0-32)</div>'; return; }
      msg.innerHTML = '';
      const ip = ((oct[0]<<24) | (oct[1]<<16) | (oct[2]<<8) | oct[3]) >>> 0;
      const mask = pfx === 0 ? 0 : (0xffffffff << (32 - pfx)) >>> 0;
      const wild = (~mask) >>> 0;
      const net = (ip & mask) >>> 0;
      const bcast = (net | wild) >>> 0;
      const total = Math.pow(2, 32 - pfx);
      const usable = pfx >= 31 ? (pfx === 32 ? 1 : 2) : Math.max(0, total - 2);
      document.getElementById('cNet').textContent = n2ip(net);
      document.getElementById('cBcast').textContent = n2ip(bcast);
      document.getElementById('cMask').textContent = n2ip(mask);
      document.getElementById('cWild').textContent = n2ip(wild);
      document.getElementById('cHosts').textContent = usable.toLocaleString();
      document.getElementById('cTotal').textContent = total.toLocaleString();
      document.getElementById('cRange').textContent = pfx === 32 ? n2ip(net) : pfx === 31 ? `${n2ip(net)} - ${n2ip(bcast)}` : `${n2ip(net + 1)} - ${n2ip(bcast - 1)}`;
    }
    document.querySelectorAll('.cid-pre').forEach(b => b.addEventListener('click', () => { document.getElementById('cidIn').value = b.dataset.v; run(); }));
    document.getElementById('cidIn').addEventListener('input', run);
    run();
  }

  if (engine === 'ops-chmod') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Octal Mode (e.g. 755)" data-zh="八进制权限 (如 755)">Octal Mode (e.g. 755)</label><input id="chOct" value="755" maxlength="3"></div>
        <div><label data-en="Symbolic" data-zh="符号表示">Symbolic</label><input id="chSym" value="-rwxr-xr-x" readonly></div>
        <div><label data-en="Command" data-zh="Shell 命令">Command</label><input id="chCmd" value="chmod 755 file" readonly></div>
      </div>
      <div class="chmod-grid">
        <div></div><strong>Read (4)</strong><strong>Write (2)</strong><strong>Exec (1)</strong>
        <strong data-en="Owner" data-zh="所有者">Owner</strong><input type="checkbox" data-g="0" data-b="4"><input type="checkbox" data-g="0" data-b="2"><input type="checkbox" data-g="0" data-b="1">
        <strong data-en="Group" data-zh="用户组">Group</strong><input type="checkbox" data-g="1" data-b="4"><input type="checkbox" data-g="1" data-b="2"><input type="checkbox" data-g="1" data-b="1">
        <strong data-en="Public" data-zh="其他人">Public</strong><input type="checkbox" data-g="2" data-b="4"><input type="checkbox" data-g="2" data-b="2"><input type="checkbox" data-g="2" data-b="1">
      </div>
      <div class="btn-row">
        <button class="btn btn-sec ch-pre" data-v="755">755 (Scripts/Dirs)</button>
        <button class="btn btn-sec ch-pre" data-v="644">644 (Web Files)</button>
        <button class="btn btn-sec ch-pre" data-v="600">600 (SSH Keys)</button>
        <button class="btn" id="chCopy" data-en="Copy Command" data-zh="复制命令">Copy Command</button>
      </div>`;
    const cbs = [...root.querySelectorAll('input[type="checkbox"]')];
    function syncFromOct(val){
      if (!/^[0-7]{3}$/.test(val)) return;
      const digs = val.split('').map(Number);
      cbs.forEach(cb => { cb.checked = (digs[+cb.dataset.g] & +cb.dataset.b) !== 0; });
      const sym = '-' + digs.map(d => ((d&4)?'r':'-') + ((d&2)?'w':'-') + ((d&1)?'x':'-')).join('');
      document.getElementById('chSym').value = sym;
      document.getElementById('chCmd').value = 'chmod ' + val + ' target';
    }
    function syncFromBoxes(){
      const digs = [0, 0, 0];
      cbs.forEach(cb => { if (cb.checked) digs[+cb.dataset.g] += +cb.dataset.b; });
      const oct = digs.join('');
      document.getElementById('chOct').value = oct;
      syncFromOct(oct);
    }
    cbs.forEach(cb => cb.addEventListener('change', syncFromBoxes));
    document.getElementById('chOct').addEventListener('input', e => syncFromOct(e.target.value));
    document.querySelectorAll('.ch-pre').forEach(b => b.addEventListener('click', () => { document.getElementById('chOct').value = b.dataset.v; syncFromOct(b.dataset.v); }));
    document.getElementById('chCopy').addEventListener('click', function(){ window.copyText(document.getElementById('chCmd').value, this); });
    syncFromOct('755');
  }
})();
