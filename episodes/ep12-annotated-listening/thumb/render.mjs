// Render EP.12 Annotated Listening thumbnails:
// 1. Long-form A (1920x1080) -> docs/assets/thumbnails/ep12-annotated-listening-thumbnail-a.jpg
// 2. Long-form B (1920x1080) -> docs/assets/thumbnails/ep12-annotated-listening-thumbnail-b.jpg
// 3. Shorts 9:16 (1080x1920) -> docs/assets/thumbnails/shorts-12-annotated-listening-thumbnail.jpg
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const EP = path.resolve(DIR, '..');
const ROOT = path.resolve(EP, '../..');
const OUT = path.join(ROOT, 'docs/assets/thumbnails');
const RENDER = path.join(ROOT, '.agents/skills/pureanvil-video-producer/scripts/render_thumbnail.mjs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const imgA = path.join(EP, 'ab/screenshot_a.png');
const imgB = path.join(EP, 'ab/screenshot_b.png');
const live = path.join(EP, 'media_drop/antar_live.png');
const avatar = path.join(ROOT, 'docs/assets/pureanvil-avatar.png');
const b64 = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;

const htmlA = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#05080f;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.split{display:flex;width:1920px;height:1080px}
.pane{flex:1;position:relative;overflow:hidden}
.pane img{width:100%;height:100%;object-fit:cover;object-position:left center}
.pane.l{border-right:8px solid #f2b544}
.pane.l::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(127,29,29,0.22),rgba(5,8,15,0.72))}
.pane.r::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(6,78,59,0.18),rgba(5,8,15,0.68))}
.tag{position:absolute;top:44px;padding:16px 26px;font-size:40px;font-weight:900;z-index:5;border:4px solid #fff;box-shadow:0 12px 30px rgba(0,0,0,0.8)}
.tag.l{left:44px;background:#dc2626;color:#fff}
.tag.r{right:44px;background:#059669;color:#fff}
.vs{position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);width:136px;height:136px;border-radius:50%;background:#f2b544;border:8px solid #05080f;display:flex;align-items:center;justify-content:center;font-size:60px;font-weight:900;color:#05080f;z-index:10;box-shadow:0 14px 40px rgba(0,0,0,0.85)}
.banner{position:absolute;left:0;right:0;bottom:48px;text-align:center;z-index:10}
.title{display:inline-block;background:rgba(5,8,15,0.95);border:5px solid #f2b544;padding:22px 54px;font-size:84px;font-weight:900;color:#fff;letter-spacing:0.03em;box-shadow:0 20px 50px rgba(0,0,0,0.9)}
.title span{color:#facc15}
.ep{position:absolute;left:44px;bottom:48px;background:#ff6a00;color:#05080f;padding:12px 24px;font-size:34px;font-weight:900;z-index:11}
</style></head><body>
<div class="split">
  <div class="pane l"><img src="${b64(imgA)}"><div class="tag l">盲抽 7 錯：幽靈大提琴 ❌</div></div>
  <div class="pane r"><img src="${b64(imgB)}"><div class="tag r">90 行安檢門：0 錯誤 ✅</div></div>
</div>
<div class="vs">VS</div>
<div class="ep">EP.12 實測</div>
<div class="banner"><div class="title"><span>AI 亂編樂器</span> 這樣擋！</div></div>
</body></html>`;

const htmlB = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#05080f;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(0.78) contrast(1.08) saturate(1.1)}
.grad{position:absolute;inset:0;background:linear-gradient(100deg,rgba(5,8,15,0.97) 0%,rgba(5,8,15,0.86) 42%,rgba(5,8,15,0.34) 74%,rgba(5,8,15,0.06) 100%)}
.wrap{position:relative;z-index:5;padding:86px 96px;display:flex;flex-direction:column;justify-content:space-between;height:100%}
.kicker{display:inline-block;background:#f2b544;color:#05080f;font-size:38px;font-weight:900;padding:12px 28px;letter-spacing:0.06em;align-self:flex-start}
.big{font-size:102px;font-weight:900;line-height:1.16;color:#fff;text-shadow:0 10px 30px rgba(0,0,0,0.9)}
.big span{color:#facc15}
.pills{display:flex;gap:20px;margin-top:16px}
.pill{background:rgba(8,13,24,0.92);border:4px solid #f2b544;color:#e2e8f0;font-size:34px;font-weight:900;padding:15px 26px}
.audit{position:absolute;right:72px;bottom:72px;background:rgba(5,8,15,0.94);border:4px solid #10b981;padding:24px 36px;font-size:48px;font-weight:900;color:#fff;z-index:6}
.epbadge{position:absolute;right:72px;top:86px;background:#ff6a00;color:#05080f;font-size:34px;font-weight:900;padding:12px 26px;z-index:6}
</style></head><body>
<img class="bg" src="${b64(live)}">
<div class="grad"></div>
<div class="wrap">
  <div class="kicker">CLAUDE OPUS 5.5 // 28 COMMITS 開源</div>
  <div class="big"><span>90 行安檢門</span><br>抓出 AI 幽靈大提琴</div>
  <div class="pills">
    <div class="pill">🛡️ build.py 硬護欄</div>
    <div class="pill">📍 ffmpeg 翻頁定錨</div>
    <div class="pill">📐 零跳動排版</div>
  </div>
</div>
<div class="audit">鐵砧體檢 🟢🟢🟡</div>
<div class="epbadge">EP.12 實測</div>
</body></html>`;

const htmlShorts = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{
  width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(circle at 50% 18%, #162235 0%, #070b14 68%, #04060b 100%);
  font-family:'Noto Sans TC','PingFang TC',sans-serif;color:#fff;
  display:flex;flex-direction:column;justify-content:space-between;
  padding:56px 52px 64px;position:relative;
}
body::before{content:'';position:absolute;inset:22px;border:3px solid #f2b544;opacity:0.48;pointer-events:none}
.top{display:flex;justify-content:space-between;align-items:center;z-index:2}
.ep{background:#ff6a00;color:#05080f;font-size:38px;font-weight:900;padding:12px 26px;letter-spacing:0.06em}
.badge{background:rgba(15,23,42,0.92);border:3px solid #f2b544;color:#f2b544;font-size:34px;font-weight:900;padding:10px 24px}
.head{text-align:center;margin-top:24px;z-index:2}
.kicker{font-size:34px;font-weight:800;color:#94a3b8;letter-spacing:0.08em;margin-bottom:14px}
.title{font-size:96px;font-weight:900;line-height:1.16;text-shadow:0 12px 30px rgba(0,0,0,0.85)}
.title span{color:#facc15}
.mid{flex:1;display:flex;align-items:center;justify-content:center;margin:32px 0;z-index:2}
.split{display:flex;flex-direction:column;gap:22px;width:100%;height:100%}
.box{flex:1;position:relative;overflow:hidden;border:5px solid #334155;background:#000;box-shadow:0 20px 50px rgba(0,0,0,0.75)}
.box.bad{border-color:#ef4444}
.box.good{border-color:#10b981}
.box img{width:100%;height:100%;object-fit:cover;display:block}
.tag{position:absolute;top:18px;left:18px;padding:12px 22px;font-size:32px;font-weight:900;border:3px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,0.8)}
.tag.bad{background:#dc2626;color:#fff}
.tag.good{background:#059669;color:#fff}
.foot{display:flex;align-items:center;justify-content:space-between;background:rgba(11,16,28,0.94);border:3px solid #334155;padding:22px 30px;z-index:2}
.brand{display:flex;align-items:center;gap:20px}
.brand img{width:76px;height:76px;border-radius:16px;border:3px solid #ff6a00}
.btxt .n{font-size:34px;font-weight:900;color:#fff}
.btxt .s{font-size:24px;font-weight:700;color:#94a3b8;margin-top:2px}
.epname{font-size:34px;font-weight:900;color:#f2b544}
</style></head><body>
<div class="top"><div class="ep">EP.12 // SHORTS</div><div class="badge">90 行 Python 安檢門</div></div>
<div class="head"><div class="kicker">CLAUDE OPUS 5.5 × 交響樂導聆</div><div class="title">AI 召喚<span>幽靈大提琴</span><br>實測 <span>7 錯</span> vs <span>0 錯</span></div></div>
<div class="mid">
  <div class="split">
    <div class="box bad"><img src="${b64(imgA)}"><div class="tag bad">盲抽 7 錯：退場還在拉＋漂移 61s ❌</div></div>
    <div class="box good"><img src="${b64(imgB)}"><div class="tag good">90 行安檢門：0 錯誤準時熄燈 ✅</div></div>
  </div>
</div>
<div class="foot">
  <div class="brand"><img src="${b64(avatar)}"><div class="btxt"><div class="n">PureAnvil｜純AI實測室</div><div class="s">不吹神話・只看配方與實測</div></div></div>
  <div class="epname">《Antar》實測</div>
</div>
</body></html>`;

fs.writeFileSync(path.join(DIR, 'a.html'), htmlA);
fs.writeFileSync(path.join(DIR, 'b.html'), htmlB);
fs.writeFileSync(path.join(DIR, 'shorts.html'), htmlShorts);

execFileSync('node', [RENDER, DIR, 'a.html', path.join(OUT, 'ep12-annotated-listening-thumbnail-a.jpg')]);
execFileSync('node', [RENDER, DIR, 'b.html', path.join(OUT, 'ep12-annotated-listening-thumbnail-b.jpg')]);

const shPng = path.join(DIR, 'shorts_tmp.png');
const shJpg = path.join(OUT, 'shorts-12-annotated-listening-thumbnail.jpg');
execFileSync(CHROME, [
  '--headless=new', '--disable-gpu-sandbox', '--hide-scrollbars',
  '--window-size=1080,1920', '--force-device-scale-factor=1',
  `--screenshot=${shPng}`, `file://${path.join(DIR, 'shorts.html')}`,
], { stdio: 'ignore' });
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', shPng, '-q:v', '2', shJpg]);
fs.rmSync(shPng, { force: true });
console.log(`Rendered EP.12 thumbnails A, B & Shorts 9:16 (${Math.round(fs.statSync(shJpg).size / 1024)} KB)`);
