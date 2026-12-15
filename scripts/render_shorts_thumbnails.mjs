// Batch-render 1080x1920 (9:16) high-CTR Shorts thumbnails for EP.01–EP.11
// Output: docs/assets/thumbnails/shorts-XX-<slug>-thumbnail.jpg
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = path.join(ROOT, 'docs/assets/thumbnails');
const AVATAR = path.join(ROOT, 'docs/assets/pureanvil-avatar.png');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-shorts-thumb-'));

// Extract clean C64 frame for EP.01 from lest-threads-clip.mp4
const ep01Frame = path.join(TMP, 'ep01_c64.jpg');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '2.0', '-i', path.join(ROOT, 'docs/assets/lest-threads-clip.mp4'), '-frames:v', '1', ep01Frame]);

const b64 = (p) => {
  const ext = path.extname(p).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${ext};base64,${fs.readFileSync(p).toString('base64')}`;
};
const avatarData = b64(AVATAR);

const ITEMS = [
  {
    ep: 'EP.01', slug: '01-lest', videoId: 'LJUcGo3uhy8', accent: '#38bdf8',
    kicker: '6502 組語 × C64 3D 遊戲',
    title: 'AI 寫<span>40年前</span><br>3D 遊戲不卡頓？',
    badge: '64KB 記憶體極限',
    name: '《LEST》硬核實測',
    mode: 'single',
    img: ep01Frame,
    caption: '編譯期護欄 ＋ vprof 效能剖析',
  },
  {
    ep: 'EP.02', slug: '02-orikata', videoId: 'tglAwdgOLCA', accent: '#f59e0b',
    kicker: '隔空手勢摺紙 × Three.js',
    title: '在空中<span>徒手摺紙</span><br>AI 防手抖實測！',
    badge: '遲滯門檻 A/B',
    name: '《Orikata》實測',
    mode: 'single',
    img: path.join(ROOT, 'episodes/ep02-orikata/media_drop/orikata_gallery_frames/f_0033.jpg'),
    caption: '瀏覽器本機 MediaPipe 零上傳',
  },
  {
    ep: 'EP.03', slug: '03-reddoor', videoId: 'mr-cA9ik-MQ', accent: '#ef4444',
    kicker: '9 工具奇幻管線 × 三層音場',
    title: '純 AI 拍出<span>奇幻大片</span><br>帳單代價多痛？',
    badge: '單軌 vs 三層聲景',
    name: '《REDDOOR》實測',
    mode: 'single',
    img: path.join(ROOT, 'episodes/ep03-reddoor/media_drop/thumb_b_bg.png'),
    caption: '首幀錨定 ＋ 聲音立體度實測',
  },
  {
    ep: 'EP.04', slug: '04-nanocodec', videoId: 'aohgci4w_Uc', accent: '#ef4444',
    kicker: '51 萬行 Rust 編解碼器',
    title: 'AI 連跑 941 次<br>竟<span>越改越慢</span>？',
    badge: '1.21s ➔ 0.60s',
    name: '《nanocodec》實測',
    mode: 'single',
    img: path.join(ROOT, 'episodes/ep04-nanocodec/thumb/cmp_c10.jpg'),
    caption: '抓出偷懶評分漏洞 ＋ 同次雙量測',
  },
  {
    ep: 'EP.05', slug: '05-spin-cycle', videoId: 'XcQGVoSWNLM', accent: '#38bdf8',
    kicker: '凌晨 3 點減法美學',
    title: '不讓 AI 亂動<br>反而<span>更像電影</span>？',
    badge: '零生影 3% 緩推',
    name: '《SPIN CYCLE》實測',
    mode: 'split',
    imgA: path.join(ROOT, 'episodes/ep05-spin-cycle/thumb/a_glitch.jpg'),
    tagA: '硬塞人物走動 ❌',
    imgB: path.join(ROOT, 'episodes/ep05-spin-cycle/thumb/b_still1.jpg'),
    tagB: '靜圖緩推＋滾筒聲 ✅',
  },
  {
    ep: 'EP.06', slug: '06-maity', videoId: 'I-TbSLofX8s', accent: '#10b981',
    kicker: '60 萬行碼 × 0 回滾',
    title: 'AI 自己查自己<br>居然<span>全漏抓</span>？',
    badge: '跨廠商 Code Review',
    name: '《Maity》實測',
    mode: 'single',
    img: path.join(ROOT, 'episodes/ep06-maity/media_drop/maity_live.png'),
    caption: 'Gemini 4 Neon vs Claude Opus 實測',
  },
  {
    ep: 'EP.07', slug: '07-green-room', videoId: 'fnLrLcwYRRA', accent: '#10b981',
    kicker: '$500K AI 電影黑客松',
    title: '大爆炸<span>一幀不畫</span><br>反而更像電影！',
    badge: '牆外原生音效 A/B',
    name: '《GREEN ROOM》實測',
    mode: 'split',
    imgA: path.join(ROOT, 'episodes/ep07-green-room/verify/a_3.5s.jpg'),
    tagA: '正面硬畫：機車騎獅子 ❌',
    imgB: path.join(ROOT, 'episodes/ep07-green-room/verify/b_8.5s.jpg'),
    tagB: '不畫爆炸＋門縫震煙 ✅',
  },
  {
    ep: 'EP.08', slug: '08-wrapped-claude', videoId: 'fOVlqR5dokA', accent: '#f59e0b',
    kicker: 'Claude Code 年度回顧',
    title: '掃你整年對話<br>真的<span>不偷傳</span>？',
    badge: '216 bytes vs 0 bytes',
    name: '《Wrapped》隱私實測',
    mode: 'single',
    img: path.join(ROOT, 'episodes/ep08-wrapped-claude/media_drop/wrapped_demo.png'),
    caption: 'Chrome 實測 ?cc= 外洩 vs #cc= 歸零',
  },
  {
    ep: 'EP.09', slug: '09-arcay', videoId: 'xX6Qz2gRCjc', accent: '#ff6a00',
    kicker: '6 模型 × 36 款遊戲實測',
    title: '花 <span>$169</span> 做遊戲<br>竟輸給 <span>$2.57</span>？',
    badge: '65 倍價差實測',
    name: '《Arcay》實測',
    mode: 'split',
    imgA: path.join(ROOT, 'episodes/ep09-arcay/thumb/test_a.jpg'),
    tagA: '盲抽容易玩膩 ❌',
    imgB: path.join(ROOT, 'episodes/ep09-arcay/thumb/shardfall.jpg'),
    tagB: '真實留存冠軍 ✅',
  },
  {
    ep: 'EP.10', slug: '10-one-more-hour', videoId: 'TJ6Nq8irr50', accent: '#facc15',
    kicker: '624 訂閱 35H 破 6 萬',
    title: 'AI 短片<span>不崩臉</span><br>首幀定裝實測！',
    badge: '跨時代一致性 A/B',
    name: '《ONE MORE HOUR》',
    mode: 'split',
    imgA: path.join(ROOT, 'episodes/ep10-one-more-hour/thumb/run_a1.jpg'),
    tagA: '純文字盲抽崩臉 ❌',
    imgB: path.join(ROOT, 'episodes/ep10-one-more-hour/thumb/run_b1.jpg'),
    tagB: '首幀定裝＋視覺錨點 ✅',
  },
  {
    ep: 'EP.11', slug: '11-aether', videoId: 'sEOBPKIIhfw', accent: '#38bdf8',
    kicker: 'Claude Code 多開半年',
    title: '同一顆 AI 實測<br><span>黑洞</span> vs <span>225 震央</span>',
    badge: 'AETHER 治理三法',
    name: '《AETHER》實測',
    mode: 'split',
    imgA: path.join(ROOT, 'episodes/ep11-aether/ab/screenshot_a.png'),
    tagA: '一句話盲抽：地球變黑洞 ❌',
    imgB: path.join(ROOT, 'episodes/ep11-aether/ab/screenshot_b.png'),
    tagB: '治理三法：225 筆即時地震 ✅',
  },
];

function renderHtml(it) {
  const visual = it.mode === 'split'
    ? `<div class="split">
        <div class="box bad"><img src="${b64(it.imgA)}"><div class="tag bad">${it.tagA}</div></div>
        <div class="box good"><img src="${b64(it.imgB)}"><div class="tag good">${it.tagB}</div></div>
       </div>`
    : `<div class="single">
        <img class="bg-blur" src="${b64(it.img)}">
        <img class="fg-fit" src="${b64(it.img)}">
        <div class="cap">${it.caption}</div>
       </div>`;

  return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{
  width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(circle at 50% 18%, #162235 0%, #070b14 68%, #04060b 100%);
  font-family:'Noto Sans TC','PingFang TC',sans-serif;color:#fff;
  display:flex;flex-direction:column;justify-content:space-between;
  padding:56px 52px 64px;position:relative;
}
body::before{
  content:'';position:absolute;inset:22px;border:3px solid ${it.accent};opacity:0.45;pointer-events:none;
}
.top{display:flex;justify-content:space-between;align-items:center;z-index:2}
.ep{background:#ff6a00;color:#05080f;font-size:38px;font-weight:900;padding:12px 26px;letter-spacing:0.06em}
.badge{background:rgba(15,23,42,0.92);border:3px solid ${it.accent};color:${it.accent};font-size:34px;font-weight:900;padding:10px 24px}
.head{text-align:center;margin-top:26px;z-index:2}
.kicker{font-size:34px;font-weight:800;color:#94a3b8;letter-spacing:0.08em;margin-bottom:14px}
.title{font-size:102px;font-weight:900;line-height:1.16;text-shadow:0 12px 30px rgba(0,0,0,0.85)}
.title span{color:#facc15}
.mid{flex:1;display:flex;align-items:center;justify-content:center;margin:34px 0;z-index:2}
.split{display:flex;flex-direction:column;gap:22px;width:100%;height:100%}
.box{flex:1;position:relative;overflow:hidden;border:5px solid #334155;background:#000;box-shadow:0 20px 50px rgba(0,0,0,0.75)}
.box.bad{border-color:#ef4444}
.box.good{border-color:#10b981}
.box img{width:100%;height:100%;object-fit:cover;display:block}
.tag{position:absolute;top:18px;left:18px;padding:12px 22px;font-size:34px;font-weight:900;border:3px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,0.8)}
.tag.bad{background:#dc2626;color:#fff}
.tag.good{background:#059669;color:#fff}
.single{width:100%;height:100%;position:relative;overflow:hidden;border:5px solid ${it.accent};background:#05080f;box-shadow:0 24px 60px rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center}
.single .bg-blur{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(18px) brightness(0.42) saturate(1.1);transform:scale(1.08)}
.single .fg-fit{position:relative;z-index:2;width:100%;max-height:76%;object-fit:contain;box-shadow:0 16px 48px rgba(0,0,0,0.85);border-top:2px solid rgba(255,255,255,0.14);border-bottom:2px solid rgba(255,255,255,0.14)}
.cap{position:absolute;left:0;right:0;bottom:0;z-index:3;background:linear-gradient(to top,rgba(5,8,15,0.98),rgba(5,8,15,0.72) 72%,transparent);padding:44px 28px 26px;font-size:40px;font-weight:900;color:#fde047;text-align:center}
.foot{display:flex;align-items:center;justify-content:space-between;background:rgba(11,16,28,0.94);border:3px solid #334155;padding:22px 30px;z-index:2}
.brand{display:flex;align-items:center;gap:20px}
.brand img{width:76px;height:76px;border-radius:16px;border:3px solid #ff6a00}
.btxt .n{font-size:34px;font-weight:900;color:#fff}
.btxt .s{font-size:24px;font-weight:700;color:#94a3b8;margin-top:2px}
.epname{font-size:36px;font-weight:900;color:${it.accent}}
</style></head><body>
<div class="top"><div class="ep">${it.ep} // SHORTS</div><div class="badge">${it.badge}</div></div>
<div class="head"><div class="kicker">${it.kicker}</div><div class="title">${it.title}</div></div>
<div class="mid">${visual}</div>
<div class="foot">
  <div class="brand"><img src="${avatarData}"><div class="btxt"><div class="n">PureAnvil｜純AI實測室</div><div class="s">不吹神話・只看配方與實測</div></div></div>
  <div class="epname">${it.name}</div>
</div>
</body></html>`;
}

for (const it of ITEMS) {
  const htmlPath = path.join(TMP, `${it.slug}.html`);
  const pngPath = path.join(TMP, `${it.slug}.png`);
  const outJpg = path.join(OUT_DIR, `shorts-${it.slug}-thumbnail.jpg`);
  fs.writeFileSync(htmlPath, renderHtml(it));
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu-sandbox', '--hide-scrollbars',
    '--window-size=1080,1920', '--force-device-scale-factor=1',
    `--screenshot=${pngPath}`, `file://${htmlPath}`,
  ], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', pngPath, '-q:v', '2', outJpg]);
  const kb = Math.round(fs.statSync(outJpg).size / 1024);
  console.log(`Rendered shorts-${it.slug}-thumbnail.jpg (${kb} KB)`);
}
fs.rmSync(TMP, { recursive: true, force: true });
