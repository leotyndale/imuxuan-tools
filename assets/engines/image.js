(function(){
  const engine = document.body.dataset.engine;
  const root = document.getElementById('tool-root');
  if (!root) return;

  if (engine === 'image-compress') {
    root.innerHTML = `
      <div class="row">
        <div><label data-en="Select Image (PNG / JPG / WebP)" data-zh="选择图片 (PNG / JPG / WebP)">Select Image (PNG / JPG / WebP)</label>
          <input id="imgFile" type="file" accept="image/*"></div>
        <div><label data-en="Output Format" data-zh="输出格式">Output Format</label>
          <select id="imgFmt">
            <option value="image/webp" selected>WebP (Smallest for Web)</option>
            <option value="image/jpeg">JPEG (Photos)</option>
            <option value="image/png">PNG (Lossless)</option>
          </select></div>
        <div><label data-en="Quality (0.1 - 1.0)" data-zh="压缩质量 (0.1 - 1.0)">Quality (0.1 - 1.0)</label>
          <input id="imgQual" type="number" min="0.1" max="1" step="0.05" value="0.82"></div>
        <div><label data-en="Max Width (px, 0 = keep)" data-zh="最大宽度 (px, 0=保持原图)">Max Width (px, 0 = keep)</label>
          <input id="imgMaxW" type="number" min="0" value="0"></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi"><div class="k-label" data-en="Original Size" data-zh="原图大小">Original Size</div><div class="k-val" id="iOrig">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Compressed Size" data-zh="压缩后大小">Compressed Size</div><div class="k-val" id="iNew">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Saved" data-zh="节省体积">Saved</div><div class="k-val" id="iSave">-</div></div>
        <div class="kpi"><div class="k-label" data-en="Dimensions" data-zh="输出尺寸">Dimensions</div><div class="k-val" id="iDim">-</div></div>
      </div>
      <div class="btn-row">
        <a id="imgDl" class="btn hidden" download="compressed.webp" data-en="Download Compressed Image" data-zh="下载压缩图片">Download Compressed Image</a>
      </div>
      <div id="imgPreviewWrap" style="margin-top:12px;"></div>`;
    let loadedImg = null, origBytes = 0, origName = 'image', lastBlobUrl = null;
    function fmtBytes(b){ return b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1) + ' KB' : (b/1048576).toFixed(2) + ' MB'; }
    function process(){
      if (!loadedImg) return;
      const fmt = document.getElementById('imgFmt').value;
      const q = Math.min(1, Math.max(0.1, parseFloat(document.getElementById('imgQual').value || '0.82')));
      const maxW = parseInt(document.getElementById('imgMaxW').value || '0', 10);
      let w = loadedImg.naturalWidth, h = loadedImg.naturalHeight;
      if (maxW > 0 && w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(loadedImg, 0, 0, w, h);
      canvas.toBlob(blob => {
        if (!blob) return;
        if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
        const url = URL.createObjectURL(blob);
        lastBlobUrl = url;
        const ext = fmt.split('/')[1].replace('jpeg', 'jpg');
        const dl = document.getElementById('imgDl');
        dl.href = url;
        dl.download = origName.replace(/\.[^.]+$/, '') + '_min.' + ext;
        dl.classList.remove('hidden');
        document.getElementById('iNew').textContent = fmtBytes(blob.size);
        const pct = origBytes ? ((1 - blob.size / origBytes) * 100).toFixed(1) + '%' : '-';
        document.getElementById('iSave').textContent = pct;
        document.getElementById('iDim').textContent = w + ' x ' + h;
        document.getElementById('imgPreviewWrap').innerHTML = `<img src="${url}" style="max-width:100%;max-height:320px;border-radius:8px;border:1px solid var(--border)">`;
      }, fmt, q);
    }
    document.getElementById('imgFile').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      origBytes = f.size; origName = f.name;
      document.getElementById('iOrig').textContent = fmtBytes(f.size);
      const reader = new FileReader();
      reader.onload = ev => {
        const im = new Image();
        im.onload = () => { loadedImg = im; process(); };
        im.src = ev.target.result;
      };
      reader.readAsDataURL(f);
    });
    ['imgFmt','imgQual','imgMaxW'].forEach(id => document.getElementById(id).addEventListener('change', process));
  }

  if (engine === 'image-qr') {
    // Compact zero-dependency QR Code generator (Byte mode, Versions 1-10, ECC L/M/Q/H)
    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const gfMul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
    function rsGen(deg){
      let p = [1];
      for (let i = 0; i < deg; i++) {
        const np = new Array(p.length + 1).fill(0);
        for (let j = 0; j < p.length; j++) { np[j] ^= p[j]; np[j + 1] ^= gfMul(p[j], EXP[i]); }
        p = np;
      }
      return p;
    }
    function rsRem(data, ecLen){
      const gen = rsGen(ecLen), buf = new Uint8Array(data.length + ecLen);
      buf.set(data);
      for (let i = 0; i < data.length; i++) {
        const c = buf[i];
        if (c) for (let j = 0; j < gen.length; j++) buf[i + j] ^= gfMul(gen[j], c);
      }
      return buf.slice(data.length);
    }
    // Capacity tables [dataBytes, ecPerBlock, numBlocks] for M(0) and H(1) across versions 1..10 (single-group simplicity up to v4, multi-block supported)
    const SPEC = {
      M: [
        null,
        [16,10,1],[28,16,1],[44,26,1],[64,18,2],[86,24,2],[108,16,4],[124,18,4],[154,22,4],[182,22,4],[216,26,4]
      ],
      H: [
        null,
        [9,17,1],[16,28,1],[26,22,2],[36,16,4],[46,22,4],[60,28,4],[66,26,5],[86,26,6],[100,24,8],[122,28,8]
      ]
    };
    const ALIGN = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
    function encodeQR(text, ecl){
      const bytes = new TextEncoder().encode(text);
      const tbl = SPEC[ecl] || SPEC.M;
      let ver = 0;
      for (let v = 1; v <= 10; v++) {
        const headerBytes = v <= 9 ? 2 : 3;
        if (bytes.length + headerBytes <= tbl[v][0]) { ver = v; break; }
      }
      if (!ver) throw new Error('Text too long for QR v1-v10 (max ~213 UTF-8 bytes)');
      const [totalData, ecPerBlk, nBlk] = tbl[ver];
      const bits = [];
      const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
      push(4, 4); // Byte mode
      push(bytes.length, ver <= 9 ? 8 : 16);
      for (const b of bytes) push(b, 8);
      for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);
      const data = [];
      for (let i = 0; i < bits.length; i += 8) {
        let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
        data.push(v);
      }
      const pads = [0xec, 0x11];
      for (let i = 0; data.length < totalData; i++) data.push(pads[i & 1]);
      // Split into blocks (uniform or remainder in last blocks)
      const baseLen = Math.floor(totalData / nBlk), extra = totalData % nBlk;
      const dBlks = [], eBlks = [];
      let off = 0;
      for (let b = 0; b < nBlk; b++) {
        const sz = baseLen + (b >= nBlk - extra ? 1 : 0);
        const slice = data.slice(off, off + sz); off += sz;
        dBlks.push(slice); eBlks.push(rsRem(slice, ecPerBlk));
      }
      const stream = [];
      const maxD = baseLen + (extra ? 1 : 0);
      for (let i = 0; i < maxD; i++) for (let b = 0; b < nBlk; b++) if (i < dBlks[b].length) stream.push(dBlks[b][i]);
      for (let i = 0; i < ecPerBlk; i++) for (let b = 0; b < nBlk; b++) stream.push(eBlks[b][i]);

      const N = 17 + 4 * ver;
      const m = Array.from({length: N}, () => new Int8Array(N).fill(-1));
      const res = Array.from({length: N}, () => new Uint8Array(N));
      const setF = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { m[r][c] = v; res[r][c] = 1; } };
      function finder(r0, c0){
        for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
          const on = (r >= 0 && r <= 6 && c >= 0 && c <= 6) && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setF(r0 + r, c0 + c, on ? 1 : 0);
        }
      }
      finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
      for (let i = 8; i < N - 8; i++) { setF(6, i, (i & 1) ? 0 : 1); setF(i, 6, (i & 1) ? 0 : 1); }
      setF(N - 8, 8, 1);
      const ap = ALIGN[ver];
      for (const r of ap) for (const c of ap) {
        if ((r < 9 && c < 9) || (r < 9 && c > N - 9) || (r > N - 9 && c < 9)) continue;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
          setF(r + dr, c + dc, (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0);
        }
      }
      // Reserve format & version areas
      for (let i = 0; i < 9; i++) { if (!res[8][i]) setF(8, i, 0); if (!res[i][8]) setF(i, 8, 0); }
      for (let i = 0; i < 8; i++) { setF(8, N - 1 - i, 0); if (i < 7) setF(N - 1 - i, 8, 0); }
      if (ver >= 7) {
        let vInfo = ver << 12;
        for (let i = 5; i >= 0; i--) if (vInfo & (1 << (i + 12))) vInfo ^= (0x1f25 << i);
        const vBits = (ver << 12) | vInfo;
        for (let i = 0; i < 18; i++) {
          const b = (vBits >> i) & 1;
          setF(Math.floor(i / 3), N - 11 + (i % 3), b);
          setF(N - 11 + (i % 3), Math.floor(i / 3), b);
        }
      }
      // Place data bits with mask 0 ((r + c) % 2 === 0)
      let bitIdx = 0;
      const totalBits = stream.length * 8;
      let up = true;
      for (let col = N - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (let i = 0; i < N; i++) {
          const r = up ? N - 1 - i : i;
          for (let dc = 0; dc < 2; dc++) {
            const c = col - dc;
            if (res[r][c]) continue;
            const rawBit = bitIdx < totalBits ? ((stream[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
            bitIdx++;
            m[r][c] = ((r + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
          }
        }
        up = !up;
      }
      // Format info for mask 0: ecl M=0, H=2
      const eccCode = ecl === 'H' ? 2 : 0;
      const fmtData = (eccCode << 3) | 0; // mask 0
      let rem = fmtData << 10;
      for (let i = 4; i >= 0; i--) if (rem & (1 << (i + 10))) rem ^= (0x537 << i);
      const fmtBits = ((fmtData << 10) | rem) ^ 0x5412;
      const fcoords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
      const fcoords2 = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
      for (let i = 0; i < 15; i++) {
        const b = (fmtBits >> i) & 1;
        m[fcoords1[i][0]][fcoords1[i][1]] = b;
        m[fcoords2[i][0]][fcoords2[i][1]] = b;
      }
      return m;
    }

    root.innerHTML = `
      <div class="row">
        <div><label data-en="URL or Text" data-zh="网址或文本内容">URL or Text</label>
          <input id="qrText" value="https://tools.imuxuan.com/"></div>
        <div><label data-en="Error Correction" data-zh="纠错等级">Error Correction</label>
          <select id="qrEcc">
            <option value="M" selected>M (15% - Recommended)</option>
            <option value="H">H (30% - Print / Logo)</option>
          </select></div>
        <div><label data-en="PNG Size (px)" data-zh="导出 PNG 尺寸 (px)">PNG Size (px)</label>
          <select id="qrSize">
            <option value="512" selected>512 x 512</option>
            <option value="1024">1024 x 1024</option>
          </select></div>
      </div>
      <div class="btn-row">
        <button class="btn" id="qrGen" data-en="Generate QR" data-zh="生成二维码">Generate QR</button>
        <a id="qrPngDl" class="btn btn-sec" download="qrcode.png" data-en="Download PNG" data-zh="下载 PNG">Download PNG</a>
        <a id="qrSvgDl" class="btn btn-sec" download="qrcode.svg" data-en="Download SVG" data-zh="下载矢量 SVG">Download SVG</a>
      </div>
      <div id="qrErr"></div>
      <div style="display:flex;justify-content:center;padding:18px;background:#fff;border-radius:12px;width:fit-content;margin:12px auto;">
        <canvas id="qrCanvas" width="260" height="260" style="width:240px;height:240px;image-rendering:pixelated"></canvas>
      </div>`;
    function render(){
      const err = document.getElementById('qrErr');
      try {
        const txt = document.getElementById('qrText').value || 'https://tools.imuxuan.com/';
        const ecl = document.getElementById('qrEcc').value;
        const size = parseInt(document.getElementById('qrSize').value, 10);
        const mat = encodeQR(txt, ecl);
        const N = mat.length, quiet = 4, total = N + quiet * 2;
        const canvas = document.getElementById('qrCanvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#000000';
        const cell = size / total;
        let rects = '';
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          if (mat[r][c] === 1) {
            ctx.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
            rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
          }
        }
        document.getElementById('qrPngDl').href = canvas.toDataURL('image/png');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/><g fill="#000">${rects}</g></svg>`;
        document.getElementById('qrSvgDl').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        err.innerHTML = '';
      } catch (e) {
        err.innerHTML = `<div class="err">${window.escHtml(e.message)}</div>`;
      }
    }
    document.getElementById('qrGen').addEventListener('click', render);
    document.getElementById('qrText').addEventListener('input', render);
    document.getElementById('qrEcc').addEventListener('change', render);
    document.getElementById('qrSize').addEventListener('change', render);
    render();
  }
})();
