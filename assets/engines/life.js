(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'life-sec') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Password Length" data-zh="密码长度">Password Length</label><input id="pwLen" type="number" min="8" max="128" value="20"></div>
        <div style="display:flex;align-items:flex-end;gap:10px">
          <button class="btn" id="pwGen" data-en="Generate Password + UUID" data-zh="生成强密码 + UUID">Generate Password + UUID</button>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="CSPRNG Password" data-zh="随机强密码">CSPRNG Password</div><div class="k-val" style="font-size:15px" id="pwOut">-</div></div>
        <div class="kpi"><div class="k-label">UUID v4</div><div class="k-val" style="font-size:15px" id="uuidOut">-</div></div>
      </div>
      <label data-en="Text to Hash (SHA-256 / SHA-512)" data-zh="文本哈希计算 (SHA-256 / SHA-512)">Text to Hash (SHA-256 / SHA-512)</label>
      <input id="hIn" value="imuxuan.com">
      <div style="margin-top:10px">
        <div style="font-size:12px;color:var(--muted)">SHA-256</div><pre id="h256">-</pre>
        <div style="font-size:12px;color:var(--muted)">SHA-512</div><pre id="h512">-</pre>
      </div>`;
    function genPw(){
      const len = Math.min(128, Math.max(8, parseInt(document.getElementById('pwLen').value || '20', 10)));
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=';
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      let pw = '';
      for (let i = 0; i < len; i++) pw += chars[arr[i] % chars.length];
      document.getElementById('pwOut').textContent = pw;
      document.getElementById('uuidOut').textContent = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15;
        return (c === 'x' ? r : (r & 3 | 8)).toString(16);
      });
    }
    async function hashAll(){
      const bytes = new TextEncoder().encode(document.getElementById('hIn').value);
      for (const [alg, elId] of [['SHA-256', 'h256'], ['SHA-512', 'h512']]) {
        const buf = await crypto.subtle.digest(alg, bytes);
        document.getElementById(elId).textContent = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      }
    }
    document.getElementById('pwGen').addEventListener('click', genPw);
    document.getElementById('hIn').addEventListener('input', hashAll);
    genPw();
    hashAll();
  }

  if (engine === 'life-bmi') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Gender" data-zh="性别">Gender</label>
          <select id="bmSex"><option value="m">Male / 男</option><option value="f">Female / 女</option></select></div>
        <div><label data-en="Age" data-zh="年龄">Age</label><input id="bmAge" type="number" value="30" min="10" max="100"></div>
        <div><label data-en="Height (cm)" data-zh="身高 (cm)">Height (cm)</label><input id="bmH" type="number" value="175" min="100" max="240"></div>
        <div><label data-en="Weight (kg)" data-zh="体重 (kg)">Weight (kg)</label><input id="bmW" type="number" value="70" min="30" max="250" step="0.5"></div>
        <div><label data-en="Activity Level" data-zh="日常活动强度">Activity Level</label>
          <select id="bmAct">
            <option value="1.2">Sedentary / 久坐办公 (1.2)</option>
            <option value="1.375" selected>Light Exercise 1-3d/wk (1.375)</option>
            <option value="1.55">Moderate 3-5d/wk (1.55)</option>
            <option value="1.725">Heavy 6-7d/wk (1.725)</option>
          </select></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label">BMI</div><div class="k-val" id="bmBmi">-</div></div>
        <div class="kpi"><div class="k-label" data-en="BMR (Basal)" data-zh="基础代谢 BMR">BMR (Basal)</div><div class="k-val" id="bmBmr">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Maintenance TDEE" data-zh="每日总消耗 TDEE">Maintenance TDEE</div><div class="k-val" id="bmTdee">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Cutting Target" data-zh="温和减脂建议">Cutting Target</div><div class="k-val" id="bmCut">-</div></div>
      </div>`;
    function calc(){
      const sex = document.getElementById('bmSex').value;
      const age = parseFloat(document.getElementById('bmAge').value || '30');
      const h = parseFloat(document.getElementById('bmH').value || '175');
      const w = parseFloat(document.getElementById('bmW').value || '70');
      const act = parseFloat(document.getElementById('bmAct').value || '1.375');
      const bmi = w / Math.pow(h / 100, 2);
      const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161);
      const tdee = bmr * act;
      document.getElementById('bmBmi').textContent = bmi.toFixed(1);
      document.getElementById('bmBmr').textContent = Math.round(bmr) + ' kcal';
      document.getElementById('bmTdee').textContent = Math.round(tdee) + ' kcal';
      document.getElementById('bmCut').textContent = Math.round(Math.max(bmr, tdee - 450)) + ' kcal';
    }
    ['bmSex','bmAge','bmH','bmW','bmAct'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    document.getElementById('bmSex').addEventListener('change', calc);
    document.getElementById('bmAct').addEventListener('change', calc);
    calc();
  }
})();
