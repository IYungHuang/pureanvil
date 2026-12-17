// Render EP.11 AETHER A/B thumbnails (1920x1080 JPG < 2MB)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const EP = path.resolve(DIR, '..');
const OUT = path.resolve(EP, '../../docs/assets/thumbnails');
const RENDER = path.resolve(EP, '../../.agents/skills/pureanvil-video-producer/scripts/render_thumbnail.mjs');

const imgA = path.join(EP, 'ab/screenshot_a.png');
const imgB = path.join(EP, 'ab/screenshot_b.png');
const dash = path.join(EP, 'media_drop/aether_dashboard.png');
const b64 = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;

const htmlA = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#05080f;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.split{display:flex;width:1920px;height:1080px}
.pane{flex:1;position:relative;overflow:hidden}
.pane img{width:100%;height:100%;object-fit:cover}
.pane.l{border-right:8px solid #facc15}
.pane.l::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(127,29,29,0.22),rgba(5,8,15,0.72))}
.pane.r::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(6,78,59,0.18),rgba(5,8,15,0.68))}
.tag{position:absolute;top:44px;padding:16px 28px;font-size:42px;font-weight:900;z-index:5;border:4px solid #fff;box-shadow:0 12px 30px rgba(0,0,0,0.8)}
.tag.l{left:44px;background:#dc2626;color:#fff}
.tag.r{right:44px;background:#059669;color:#fff}
.vs{position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);width:136px;height:136px;border-radius:50%;background:#facc15;border:8px solid #05080f;display:flex;align-items:center;justify-content:center;font-size:60px;font-weight:900;color:#05080f;z-index:10;box-shadow:0 14px 40px rgba(0,0,0,0.85)}
.banner{position:absolute;left:0;right:0;bottom:48px;text-align:center;z-index:10}
.title{display:inline-block;background:rgba(5,8,15,0.94);border:5px solid #38bdf8;padding:22px 54px;font-size:88px;font-weight:900;color:#fff;letter-spacing:0.03em;box-shadow:0 20px 50px rgba(0,0,0,0.9)}
.title span{color:#facc15}
.ep{position:absolute;left:44px;bottom:48px;background:#ff6a00;color:#05080f;padding:12px 24px;font-size:34px;font-weight:900;z-index:11}
</style></head><body>
<div class="split">
  <div class="pane l"><img src="${b64(imgA)}"><div class="tag l">一句話盲抽：地球變黑洞 ❌</div></div>
  <div class="pane r"><img src="${b64(imgB)}"><div class="tag r">治理三法：225 筆即時地震 ✅</div></div>
</div>
<div class="vs">VS</div>
<div class="ep">EP.11 實測</div>
<div class="banner"><div class="title"><span>同一顆 AI</span> 差這麼多！</div></div>
</body></html>`;

const htmlB = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#05080f;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(0.55) contrast(1.12)}
.grad{position:absolute;inset:0;background:linear-gradient(105deg,rgba(5,8,15,0.94) 0%,rgba(5,8,15,0.72) 55%,rgba(5,8,15,0.22) 100%)}
.wrap{position:relative;z-index:5;padding:86px 96px;display:flex;flex-direction:column;justify-content:space-between;height:100%}
.kicker{display:inline-block;background:#38bdf8;color:#05080f;font-size:40px;font-weight:900;padding:12px 28px;letter-spacing:0.06em;align-self:flex-start}
.big{font-size:108px;font-weight:900;line-height:1.15;color:#fff;text-shadow:0 10px 30px rgba(0,0,0,0.9)}
.big span{color:#facc15}
.pills{display:flex;gap:22px;margin-top:16px}
.pill{background:rgba(8,13,24,0.92);border:4px solid #38bdf8;color:#e2e8f0;font-size:36px;font-weight:900;padding:16px 28px}
.audit{position:absolute;right:72px;bottom:72px;background:rgba(5,8,15,0.92);border:4px solid #facc15;padding:24px 36px;font-size:48px;font-weight:900;color:#fff;z-index:6}
</style></head><body>
<img class="bg" src="${b64(dash)}">
<div class="grad"></div>
<div class="wrap">
  <div class="kicker">CLAUDE CODE 多開半年 // 單人神作</div>
  <div class="big">一個人做出<span>地球</span><br>即時觀測作業系統</div>
  <div class="pills">
    <div class="pill">🎯 明確停止條件</div>
    <div class="pill">🔀 分流模型</div>
    <div class="pill">🎨 視覺錨點</div>
  </div>
</div>
<div class="audit">鐵砧體檢 🟡🟢🟢</div>
</body></html>`;

fs.writeFileSync(path.join(DIR, 'a.html'), htmlA);
fs.writeFileSync(path.join(DIR, 'b.html'), htmlB);
execFileSync('node', [RENDER, DIR, 'a.html', path.join(OUT, 'ep11-aether-thumbnail-a.jpg')]);
execFileSync('node', [RENDER, DIR, 'b.html', path.join(OUT, 'ep11-aether-thumbnail-b.jpg')]);
console.log('Rendered EP.11 thumbnails A & B');
