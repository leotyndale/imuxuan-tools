(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'ai-vram') {
    const defParams = document.body.dataset.defaultParams || '32';
    const defQuant = document.body.dataset.defaultQuant || '0.58';
    const modelName = document.body.dataset.modelName || '';
    const customOpt = modelName ? `<option value="${defParams}" selected>${modelName} (${defParams}B)</option>` : '';
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Model Size (Billion Params)" data-zh="模型参数量 (B)">Model Size (Billion Params)</label>
          <select id="vramParams">
            ${customOpt}
            <option value="7">7B / 8B (Llama-3-8B, Qwen-7B)</option>
            <option value="14">14B (Qwen2.5-14B)</option>
            <option value="32"${modelName ? '' : ' selected'}>32B (Qwen2.5-32B, DeepSeek-R1-32B)</option>
            <option value="70">70B / 72B (Llama-3-70B, Qwen-72B)</option>
            <option value="236">236B (DeepSeek-V2.5 MoE)</option>
            <option value="405">405B (Llama-3.1-405B)</option>
            <option value="671">671B (DeepSeek-R1 MoE)</option>
          </select></div>
        <div><label data-en="Quantization / Precision" data-zh="量化精度">Quantization / Precision</label>
          <select id="vramQuant">
            <option value="2.0"${defQuant === '2.0' ? ' selected' : ''}>FP16 / BF16 (2.0 B/param)</option>
            <option value="1.05"${defQuant === '1.05' ? ' selected' : ''}>INT8 / FP8 (1.05 B/param)</option>
            <option value="0.58"${defQuant === '0.58' ? ' selected' : ''}>Q4_K_M / AWQ 4-bit (0.58 B/param)</option>
            <option value="0.38"${defQuant === '0.38' ? ' selected' : ''}>IQ3_XS / 3-bit (0.38 B/param)</option>
          </select></div>
        <div><label data-en="Context Length (Tokens)" data-zh="上下文长度 (Context)">Context Length (Tokens)</label>
          <select id="vramCtx">
            <option value="4096">4K (4,096)</option>
            <option value="8192" selected>8K (8,192)</option>
            <option value="32768">32K (32,768)</option>
            <option value="131072">128K (131,072)</option>
          </select></div>
        <div><label data-en="Concurrent Batch Size" data-zh="并发 Batch 数量">Concurrent Batch Size</label>
          <input id="vramBatch" type="number" min="1" max="64" value="1"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="Total Estimated VRAM" data-zh="预计总显存需求">Total Estimated VRAM</div><div class="k-val" id="vTotal">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Model Weights" data-zh="模型权重占用">Model Weights</div><div class="k-val" id="vWeights">-</div></div>
        <div class="kpi"><div class="k-label" data-en="KV Cache + 15% Buffer" data-zh="KV Cache + 运行余量">KV Cache + 15% Buffer</div><div class="k-val" id="vKv">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Recommended GPU" data-zh="推荐 GPU 规格">Recommended GPU</div><div class="k-val" style="font-size:15px" id="vGpu">-</div></div>
      </div>`;
    function calc(){
      const p = parseFloat(document.getElementById('vramParams').value);
      const q = parseFloat(document.getElementById('vramQuant').value);
      const ctx = parseInt(document.getElementById('vramCtx').value, 10);
      const batch = Math.max(1, parseInt(document.getElementById('vramBatch').value || '1', 10));
      const weights = p * q;
      const kvPer1k = p <= 10 ? 0.14 : p <= 20 ? 0.22 : p <= 40 ? 0.35 : p <= 80 ? 0.50 : 0.85;
      const kv = (ctx / 1024) * kvPer1k * batch;
      const overhead = (weights + kv) * 0.15 + 0.8;
      const total = weights + kv + overhead;
      let gpu = '1x RTX 4090 24GB / A10 24GB';
      if (total <= 12) gpu = '1x RTX 3060 12GB / T4 16GB';
      else if (total <= 24) gpu = '1x RTX 4090 24GB / A10 24GB';
      else if (total <= 48) gpu = '1x L40S 48GB / 2x 4090 24GB';
      else if (total <= 80) gpu = '1x A100 80GB / H100 80GB';
      else if (total <= 160) gpu = '2x A100 80GB / 4x L40S';
      else gpu = '4x–8x A100/H100 80GB';
      document.getElementById('vTotal').textContent = total.toFixed(1) + ' GB';
      document.getElementById('vWeights').textContent = weights.toFixed(1) + ' GB';
      document.getElementById('vKv').textContent = (kv + overhead).toFixed(1) + ' GB';
      document.getElementById('vGpu').textContent = gpu;
    }
    ['vramParams','vramQuant','vramCtx','vramBatch'].forEach(id => document.getElementById(id).addEventListener('change', calc));
    document.getElementById('vramBatch').addEventListener('input', calc);
    calc();
  }

  if (engine === 'ai-schema') {
    const sample = JSON.stringify({
      user_id: 1024,
      username: "leo",
      verified: true,
      tags: ["android", "ai"],
      profile: { role: "architect", years: 10 }
    }, null, 2);
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Target Output Format" data-zh="目标输出格式">Target Output Format</label>
          <select id="scFmt">
            <option value="schema">JSON Schema (Draft 2020-12 / LLM Strict)</option>
            <option value="ts">TypeScript Interfaces</option>
            <option value="kotlin">Kotlin Data Classes</option>
            <option value="swift">Swift Codable Structs</option>
          </select></div>
        <div><label data-en="Root Type Name" data-zh="根类型名称">Root Type Name</label>
          <input id="scRoot" value="RootModel"></div>
      </div>
      <div class="row">
        <div><label data-en="Sample JSON Input" data-zh="示例 JSON 输入">Sample JSON Input</label>
          <textarea id="scIn"></textarea></div>
        <div><label data-en="Generated Output" data-zh="生成结果">Generated Output</label>
          <textarea id="scOut" readonly></textarea></div>
      </div>
      <div class="btn-row">
        <button class="btn" id="scGen" data-en="Generate" data-zh="生成代码">Generate</button>
        <button class="btn btn-sec" id="scCopy" data-en="Copy Output" data-zh="复制结果">Copy Output</button>
      </div>
      <div id="scMsg"></div>`;
    document.getElementById('scIn').value = sample;
    function cap(s){ return s.replace(/[^a-zA-Z0-9]+(.)/g, (_,c) => c.toUpperCase()).replace(/^./, c => c.toUpperCase()) || 'Item'; }
    function toSchema(v){
      if (v === null) return { type: 'null' };
      if (Array.isArray(v)) return { type: 'array', items: v.length ? toSchema(v[0]) : {} };
      if (typeof v === 'object') {
        const props = {}, req = [];
        for (const k of Object.keys(v)) { props[k] = toSchema(v[k]); req.push(k); }
        return { type: 'object', properties: props, required: req, additionalProperties: false };
      }
      if (typeof v === 'number') return { type: Number.isInteger(v) ? 'integer' : 'number' };
      return { type: typeof v };
    }
    function genLang(obj, name, fmt, classes){
      if (Array.isArray(obj)) return genLang(obj[0] || {}, name, fmt, classes);
      if (typeof obj !== 'object' || obj === null) return;
      const lines = [];
      for (const k of Object.keys(obj)) {
        const v = obj[k];
        let t = 'Any';
        if (v === null) t = fmt === 'ts' ? 'null' : fmt === 'kotlin' ? 'Any?' : 'String?';
        else if (typeof v === 'string') t = fmt === 'ts' ? 'string' : 'String';
        else if (typeof v === 'number') t = fmt === 'ts' ? 'number' : Number.isInteger(v) ? 'Int' : 'Double';
        else if (typeof v === 'boolean') t = fmt === 'ts' ? 'boolean' : fmt === 'kotlin' ? 'Boolean' : 'Bool';
        else if (Array.isArray(v)) {
          const sub = cap(k) + 'Item';
          let elem = 'Any';
          if (v.length) {
            if (typeof v[0] === 'object' && v[0] !== null) { genLang(v[0], sub, fmt, classes); elem = sub; }
            else if (typeof v[0] === 'string') elem = fmt === 'ts' ? 'string' : 'String';
            else if (typeof v[0] === 'number') elem = fmt === 'ts' ? 'number' : Number.isInteger(v[0]) ? 'Int' : 'Double';
            else if (typeof v[0] === 'boolean') elem = fmt === 'ts' ? 'boolean' : fmt === 'kotlin' ? 'Boolean' : 'Bool';
          }
          t = fmt === 'ts' ? `${elem}[]` : fmt === 'kotlin' ? `List<${elem}>` : `[${elem}]`;
        } else if (typeof v === 'object') {
          const sub = cap(k);
          genLang(v, sub, fmt, classes);
          t = sub;
        }
        if (fmt === 'ts') lines.push(`  ${k}: ${t};`);
        else if (fmt === 'kotlin') lines.push(`    val ${k}: ${t},`);
        else lines.push(`    let ${k}: ${t}`);
      }
      if (fmt === 'ts') classes.push(`export interface ${name} {\n${lines.join('\n')}\n}`);
      else if (fmt === 'kotlin') classes.push(`data class ${name}(\n${lines.join('\n').replace(/,$/, '')}\n)`);
      else classes.push(`struct ${name}: Codable {\n${lines.join('\n')}\n}`);
    }
    function run(){
      const msg = document.getElementById('scMsg');
      try {
        const obj = JSON.parse(document.getElementById('scIn').value);
        const fmt = document.getElementById('scFmt').value;
        const rootName = cap(document.getElementById('scRoot').value.trim() || 'RootModel');
        if (fmt === 'schema') {
          const sch = Object.assign({ $schema: 'https://json-schema.org/draft/2020-12/schema', title: rootName }, toSchema(obj));
          document.getElementById('scOut').value = JSON.stringify(sch, null, 2);
        } else {
          const classes = [];
          genLang(obj, rootName, fmt, classes);
          document.getElementById('scOut').value = classes.join('\n\n');
        }
        msg.innerHTML = '';
      } catch (e) {
        msg.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`;
      }
    }
    document.getElementById('scGen').addEventListener('click', run);
    document.getElementById('scFmt').addEventListener('change', run);
    document.getElementById('scCopy').addEventListener('click', function(){ window.copyText(document.getElementById('scOut').value, this); });
    run();
  }
})();
