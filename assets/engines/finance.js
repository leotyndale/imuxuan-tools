(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'finance-compound') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Initial Principal" data-zh="初始本金">Initial Principal</label><input id="fcP" type="number" value="10000" min="0"></div>
        <div><label data-en="Monthly Contribution" data-zh="每月定投金额">Monthly Contribution</label><input id="fcM" type="number" value="1000" min="0"></div>
        <div><label data-en="Annual Return (%)" data-zh="预期年化收益率 (%)">Annual Return (%)</label><input id="fcR" type="number" value="8" step="0.1"></div>
        <div><label data-en="Years" data-zh="投资年限 (年)">Years</label><input id="fcY" type="number" value="15" min="1" max="60"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="Future Value" data-zh="期末总资产">Future Value</div><div class="k-val" id="fcVal">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Total Principal" data-zh="累计投入本金">Total Principal</div><div class="k-val" id="fcPrin">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Compound Interest" data-zh="复利总收益">Compound Interest</div><div class="k-val" id="fcInt">-</div></div>
      </div>
      <table><thead><tr><th data-en="Year" data-zh="年份">Year</th><th data-en="Principal" data-zh="累计本金">Principal</th><th data-en="Interest" data-zh="累计利息">Interest</th><th data-en="End Balance" data-zh="年末余额">End Balance</th></tr></thead><tbody id="fcTbl"></tbody></table>`;
    const fmt = n => Math.round(n).toLocaleString();
    function calc(){
      const p0 = parseFloat(document.getElementById('fcP').value || '0');
      const m = parseFloat(document.getElementById('fcM').value || '0');
      const r = parseFloat(document.getElementById('fcR').value || '0') / 100 / 12;
      const yrs = Math.min(60, Math.max(1, parseInt(document.getElementById('fcY').value || '10', 10)));
      let bal = p0, prin = p0, rows = '';
      for (let y = 1; y <= yrs; y++) {
        for (let mo = 0; mo < 12; mo++) { bal = (bal + m) * (1 + r); prin += m; }
        rows += `<tr><td>Year ${y}</td><td>${fmt(prin)}</td><td>${fmt(bal - prin)}</td><td><strong>${fmt(bal)}</strong></td></tr>`;
      }
      document.getElementById('fcVal').textContent = fmt(bal);
      document.getElementById('fcPrin').textContent = fmt(prin);
      document.getElementById('fcInt').textContent = fmt(bal - prin);
      document.getElementById('fcTbl').innerHTML = rows;
    }
    ['fcP','fcM','fcR','fcY'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
  }

  if (engine === 'finance-saas') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Active Paying Users" data-zh="付费订阅用户数">Active Paying Users</label><input id="saUsers" type="number" value="200" min="1"></div>
        <div><label data-en="ARPU ($/mo)" data-zh="客单价 ARPU (元/月)">ARPU ($/mo)</label><input id="saArpu" type="number" value="29" min="1"></div>
        <div><label data-en="Monthly Churn (%)" data-zh="月流失率 (%)">Monthly Churn (%)</label><input id="saChurn" type="number" value="4" step="0.1" min="0.1"></div>
        <div><label data-en="COGS / User ($/mo)" data-zh="单用户服务器/AI成本">COGS / User ($/mo)</label><input id="saCogs" type="number" value="4" min="0"></div>
        <div><label data-en="CAC ($)" data-zh="单客获客成本 CAC">CAC ($)</label><input id="saCac" type="number" value="120" min="0"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label">MRR / ARR</div><div class="k-val" style="font-size:17px" id="saMrr">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Gross Margin" data-zh="毛利率">Gross Margin</div><div class="k-val" id="saGm">-</div></div>
        <div class="kpi"><div class="k-label">LTV : CAC</div><div class="k-val" id="saLtv">-</div></div>
        <div class="kpi"><div class="k-label" data-en="CAC Payback" data-zh="回本周期">CAC Payback</div><div class="k-val" id="saPay">-</div></div>
      </div>`;
    function calc(){
      const u = parseFloat(document.getElementById('saUsers').value || '0');
      const arpu = parseFloat(document.getElementById('saArpu').value || '0');
      const churn = Math.max(0.001, parseFloat(document.getElementById('saChurn').value || '4') / 100);
      const cogs = parseFloat(document.getElementById('saCogs').value || '0');
      const cac = parseFloat(document.getElementById('saCac').value || '0');
      const mrr = u * arpu, arr = mrr * 12;
      const gm = arpu > 0 ? Math.max(0, (arpu - cogs) / arpu) : 0;
      const ltv = (arpu * gm) / churn;
      const ratio = cac > 0 ? (ltv / cac) : 0;
      const payback = (arpu * gm) > 0 ? (cac / (arpu * gm)) : 0;
      document.getElementById('saMrr').textContent = `${Math.round(mrr).toLocaleString()} / ${Math.round(arr).toLocaleString()}`;
      document.getElementById('saGm').textContent = (gm * 100).toFixed(1) + '%';
      document.getElementById('saLtv').textContent = `${Math.round(ltv)} (${ratio.toFixed(1)}x)`;
      document.getElementById('saPay').textContent = payback.toFixed(1) + ' mo';
    }
    ['saUsers','saArpu','saChurn','saCogs','saCac'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
  }
})();
