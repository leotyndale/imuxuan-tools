(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'time-tz') {
    const zones = [
      ['UTC', 'UTC (Coordinated Universal Time)'],
      ['Asia/Shanghai', 'Beijing / Shanghai (CST, UTC+8)'],
      ['America/Los_Angeles', 'San Francisco (PST / PDT)'],
      ['America/New_York', 'New York (EST / EDT)'],
      ['Europe/London', 'London (GMT / BST)'],
      ['Europe/Berlin', 'Berlin / Paris (CET / CEST)'],
      ['Asia/Tokyo', 'Tokyo (JST, UTC+9)'],
      ['Asia/Singapore', 'Singapore (SGT, UTC+8)']
    ];
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Source Timezone" data-zh="源时区">Source Timezone</label>
          <select id="tzSrc">${zones.map(([z,l]) => `<option value="${z}" ${z==='Asia/Shanghai'?'selected':''}>${l}</option>`).join('')}</select></div>
        <div><label data-en="Date & Time" data-zh="日期与时间">Date & Time</label>
          <input id="tzDt" type="datetime-local"></div>
        <div style="display:flex;align-items:flex-end"><button class="btn" id="tzNow" data-en="Use Current Time" data-zh="使用当前时间">Use Current Time</button></div>
      </div>
      <table><thead><tr><th data-en="City / Timezone" data-zh="城市 / 时区">City / Timezone</th><th data-en="Local Time" data-zh="当地时间">Local Time</th><th data-en="Offset" data-zh="时区偏移">Offset</th></tr></thead><tbody id="tzTbl"></tbody></table>`;

    function setNow(){
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      document.getElementById('tzDt').value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    function zonedToEpoch(dtStr, tz){
      const [dPart, tPart] = dtStr.split('T');
      const [y, m, d] = dPart.split('-').map(Number);
      const [hh, mm] = tPart.split(':').map(Number);
      const utcGuess = Date.UTC(y, m - 1, d, hh, mm, 0);
      const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false });
      const parts = Object.fromEntries(fmt.formatToParts(new Date(utcGuess)).map(p => [p.type, p.value]));
      const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, (+parts.hour) % 24, +parts.minute, 0);
      return utcGuess - (shown - utcGuess);
    }
    function render(){
      const dtStr = document.getElementById('tzDt').value;
      const src = document.getElementById('tzSrc').value;
      if (!dtStr) return;
      const ms = zonedToEpoch(dtStr, src);
      const dt = new Date(ms);
      document.getElementById('tzTbl').innerHTML = zones.map(([z, label]) => {
        const formatted = new Intl.DateTimeFormat('sv-SE', { timeZone: z, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', weekday:'short' }).format(dt);
        const off = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName:'shortOffset' }).formatToParts(dt).find(p => p.type === 'timeZoneName')?.value || '';
        return `<tr><td>${label}</td><td><strong>${formatted}</strong></td><td>${off}</td></tr>`;
      }).join('');
    }
    document.getElementById('tzNow').addEventListener('click', () => { setNow(); render(); });
    document.getElementById('tzSrc').addEventListener('change', render);
    document.getElementById('tzDt').addEventListener('input', render);
    setNow();
    render();
  }
})();
