import fs from 'fs';
import zlib from 'zlib';
import path from 'path';

const appDir = '/root/workspace/cantonese-app';
const assetsDir = path.join(appDir, 'assets');
const resDir = path.join(appDir, 'res', 'drawable-xhdpi');
fs.mkdirSync(assetsDir, { recursive: true });
fs.mkdirSync(resDir, { recursive: true });

// 1. Write plain UTF-8 lexicon assets (APK's native ZIP deflate compresses them cleanly without aapt stripping .gz!)
for (const old of ['s2t.txt.gz', 'jp.tsv.gz', 'dict.tsv.gz']) {
  const p = path.join(assetsDir, old);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}
const bundle = JSON.parse(fs.readFileSync('/root/workspace/cantonese-translator/data/lexicon.json', 'utf8'));
fs.writeFileSync(path.join(assetsDir, 's2t.txt'), bundle.s2t, 'utf8');
fs.writeFileSync(path.join(assetsDir, 'jp.tsv'), bundle.jp, 'utf8');
fs.writeFileSync(path.join(assetsDir, 'dict.tsv'), bundle.dict, 'utf8');

// 2. Build clean assets/index.html wired to window.AndroidBridge (zero base64 bloat!)
let html = fs.readFileSync('/root/workspace/cantonese-translator/index.html', 'utf8');

// Also export rules.tsv from DICT_ZH_TO_YUE + EXTRA_YUE_TO_ZH so native FloatingTranslateService shares the exact same rules!
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (scriptMatch) {
  const rulesExtractor = scriptMatch[1].match(/const DICT_ZH_TO_YUE = \[[\s\S]*?\];[\s\S]*?const EXTRA_YUE_TO_ZH = \[[\s\S]*?\];/);
  if (rulesExtractor) {
    const { DICT_ZH_TO_YUE, EXTRA_YUE_TO_ZH } = new Function(rulesExtractor[0] + '\nreturn { DICT_ZH_TO_YUE, EXTRA_YUE_TO_ZH };')();
    const ruleLines = [];
    for (const [a, b] of DICT_ZH_TO_YUE) ruleLines.push('z\t' + a + '\t' + b);
    for (const [a, b] of EXTRA_YUE_TO_ZH) ruleLines.push('y\t' + a + '\t' + b);
    fs.writeFileSync(path.join(assetsDir, 'rules.tsv'), ruleLines.join('\n'), 'utf8');
  }
}

// Remove embedded base64 lexicon script tag
html = html.replace(/<!-- Embedded Gzipped Full Lexicon[\s\S]*?<\/script>\s*/m, '');

// Replace loadEmbeddedLexicon with native AndroidBridge loader
html = html.replace(
  /async function loadEmbeddedLexicon\(\) \{[\s\S]*?^\s{4}\}/m,
  `async function loadEmbeddedLexicon() {
      const statusEl = document.getElementById('lexStatus');
      try {
        if (!window.AndroidBridge) {
          statusEl.textContent = '非原生容器环境';
          return;
        }
        // Poll briefly until Java background GZIP thread finishes (~40-120ms)
        let waited = 0;
        while (!window.AndroidBridge.isLexiconReady() && waited < 10000) {
          await new Promise(r => setTimeout(r, 40));
          waited += 40;
        }
        const err = window.AndroidBridge.getLexiconError();
        if (err) throw new Error(err);

        // 1. OpenCC s2t
        const pairs = [...window.AndroidBridge.getS2t()];
        for (let i = 0; i < pairs.length - 1; i += 2) {
          const s = pairs[i], t = pairs[i + 1];
          s2tMap.set(s, t);
          if (!t2sMap.has(t)) t2sMap.set(t, s);
        }
        t2sMap.set('鍾', '钟');
        t2sMap.set('裏', '里');
        t2sMap.set('裡', '里');

        // 2. Rime Jyutping chars
        const jpRaw = window.AndroidBridge.getJp();
        for (const line of jpRaw.split('\\n')) {
          const tab = line.indexOf('\\t');
          if (tab > 0) charJpMap.set(line.slice(0, tab), line.slice(tab + 1));
        }

        // 3. Words.hk chunks
        const chunkCount = window.AndroidBridge.getDictChunkCount();
        wordsDict = [];
        for (let c = 0; c < chunkCount; c++) {
          const chunk = window.AndroidBridge.getDictChunk(c);
          if (!chunk) continue;
          const rawLines = chunk.split('\\n');
          for (let i = 0; i < rawLines.length; i++) {
            const p = rawLines[i].split('\\t');
            const hw = p[0] || '';
            const jp = p[1] || '';
            const def = p[2] || '';
            const ex = p[3] || '';
            wordsDict.push({
              hw,
              hwSimp: toSimp(hw).toLowerCase(),
              jp: jp.toLowerCase(),
              jpNoTone: jp.toLowerCase().replace(/[1-6]/g, ''),
              def,
              defSimp: toSimp(def).toLowerCase(),
              ex
            });
          }
        }

        lexiconReady = true;
        window._hwIndex = null;
        try { mergeExtraRimeWords(true); } catch (e) {}
        const dotEl = document.getElementById('statusDot');
        if (dotEl) {
          dotEl.classList.remove('loading');
          if (typeof isOnlineNow === 'function') dotEl.classList.toggle('offline', !isOnlineNow());
        }
        statusEl.textContent = (typeof isOnlineNow === 'function' && !isOnlineNow())
          ? '已断网 · 离线模式'
          : \`\${wordsDict.length.toLocaleString()} 词离线就绪\`;
        document.getElementById('statDict').textContent = wordsDict.length.toLocaleString();
        document.getElementById('statJp').textContent = charJpMap.size.toLocaleString();
        document.getElementById('statS2t').textContent = s2tMap.size.toLocaleString();
        document.getElementById('dictCountInfo').textContent = \`共 \${wordsDict.length.toLocaleString()} 条离线词条\`;
        renderChars();
        renderPhrases();
        if (document.getElementById('srcInput').value.trim()) runTranslate();
      } catch (err) {
        console.error(err);
        statusEl.textContent = '词库加载失败：' + err.message;
      }
    }`
);

// Wire native copyText, pasteInput, speakCantonese, loadSettings, saveSettings
html = html.replace(
  /function copyText\(text\) \{[\s\S]*?^\s{4}\}/m,
  `function copyText(text) {
      if (!text || !text.trim()) { toast('没有可复制的内容'); return; }
      if (window.AndroidBridge && window.AndroidBridge.copyText) {
        window.AndroidBridge.copyText(text);
        toast('已复制到剪贴板');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('已复制到剪贴板')).catch(() => fallbackCopy(text));
      } else fallbackCopy(text);
    }`
);

html = html.replace(
  /async function pasteInput\(\) \{[\s\S]*?^\s{4}\}/m,
  `async function pasteInput() {
      if (window.AndroidBridge && window.AndroidBridge.readClipboard) {
        const text = window.AndroidBridge.readClipboard();
        if (text) {
          document.getElementById('srcInput').value = text;
          runTranslate();
          toast('已粘贴');
        } else {
          toast('剪贴板为空');
        }
        return;
      }
      try {
        const text = await navigator.clipboard.readText();
        document.getElementById('srcInput').value = text;
        runTranslate();
      } catch {
        toast('请长按输入框粘贴');
      }
    }`
);

html = html.replace(
  /function speakCantonese\(text\) \{[\s\S]*?^\s{4}\}/m,
  `function speakCantonese(text) {
      if (!text || !text.trim()) { toast('没有可朗读的内容'); return; }
      if (window.AndroidBridge && window.AndroidBridge.speakWithRate) {
        const r = window.AndroidBridge.speakWithRate(text, ttsRate || 0.9);
        if (r && r.startsWith('OK:')) {
          toast('正在朗读 (' + r.slice(3) + ')');
          return;
        }
      }
      if (!('speechSynthesis' in window)) { toast('系统暂未就绪语音引擎'); return; }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-HK';
      utter.rate = ttsRate || 0.9;
      window.speechSynthesis.speak(utter);
      toast('正在朗读');
    }`
);

html = html.replace(
  /function saveSettings\(\) \{[\s\S]*?^\s{4}\}/m,
  `function saveSettings() {
      savePrefVal('yue_base_url', document.getElementById('cfgBaseUrl').value.trim());
      savePrefVal('yue_model', document.getElementById('cfgModel').value.trim());
      savePrefVal('yue_api_key', document.getElementById('cfgApiKey').value.trim());
      toast('已保存到本机');
    }`
);

html = html
  .replace(/localStorage\.getItem\('yue_base_url'\)/g, "loadPrefVal('yue_base_url', '')")
  .replace(/localStorage\.getItem\('yue_model'\)/g, "loadPrefVal('yue_model', 'deepseek-chat')")
  .replace(/localStorage\.getItem\('yue_api_key'\)/g, "loadPrefVal('yue_api_key', '')");

fs.writeFileSync(path.join(assetsDir, 'index.html'), html, 'utf8');

// 3. Generate a crisp 192x192 PNG app icon (emerald-teal gradient squircle + stylized speech bubble / "粵" mark)
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ -1) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

const W = 192, H = 192;
const raw = Buffer.alloc(H * (1 + W * 4));
// Simple clean geometric speech-bubble + "Y" / soundwave emblem on emerald gradient rounded square
for (let y = 0; y < H; y++) {
  const rowStart = y * (1 + W * 4);
  raw[rowStart] = 0; // filter none
  for (let x = 0; x < W; x++) {
    const idx = rowStart + 1 + x * 4;
    const dx = x - W / 2, dy = y - H / 2;
    const r = 40;
    const bx = Math.max(Math.abs(dx) - (W / 2 - 12 - r), 0);
    const by = Math.max(Math.abs(dy) - (H / 2 - 12 - r), 0);
    const dist = Math.hypot(bx, by);
    if (dist > r) {
      raw[idx] = raw[idx+1] = raw[idx+2] = raw[idx+3] = 0;
      continue;
    }
    const alpha = dist > r - 1.5 ? Math.round(255 * (r - dist) / 1.5) : 255;
    const t = (x + y) / (W + H);
    let cr = Math.round(22 + t * (14 - 22));
    let cg = Math.round(119 + t * (165 - 119));
    let cb = Math.round(255 + t * (233 - 255));

    // White rounded chat bubble in center
    const cx = x - 96, cy = y - 88;
    const inBubble = (Math.abs(cx) < 46 && Math.abs(cy) < 34 && Math.hypot(Math.max(Math.abs(cx)-28,0), Math.max(Math.abs(cy)-16,0)) <= 18);
    const inTail = (y >= 118 && y <= 142 && x >= 68 && x <= 96 && (x - 68) <= (142 - y) * 1.15);
    if (inBubble || inTail) {
      // Three jade dots / sound bars inside the white chat bubble
      const bar1 = Math.abs(x - 76) <= 5 && Math.abs(y - 88) <= 10;
      const bar2 = Math.abs(x - 96) <= 5 && Math.abs(y - 88) <= 18;
      const bar3 = Math.abs(x - 116) <= 5 && Math.abs(y - 88) <= 12;
      if (!(bar1 || bar2 || bar3)) {
        cr = 255; cg = 255; cb = 255;
      }
    }
    raw[idx] = cr; raw[idx+1] = cg; raw[idx+2] = cb; raw[idx+3] = alpha;
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 6; // RGBA 8-bit
const png = Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]),
  pngChunk('IHDR', ihdr),
  pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  pngChunk('IEND', Buffer.alloc(0))
]);
fs.writeFileSync(path.join(resDir, 'ic_launcher.png'), png);

// Syntax-verify assets/index.html JS
const m = html.match(/<script>([\s\S]*)<\/script>/);
new Function(m[1]);
console.log('Prepared Android assets & icon OK! index.html:', (Buffer.byteLength(html)/1024).toFixed(1), 'KB');
