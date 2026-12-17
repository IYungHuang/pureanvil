// Render EP.07 GREEN ROOM A/B thumbnails (1920x1080 JPG < 2MB)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const EP = path.resolve(DIR, '..');
const OUT = path.resolve(EP, '../../docs/assets/thumbnails');
const RENDER = path.resolve(EP, '../../.agents/skills/pureanvil-video-producer/scripts/render_thumbnail.mjs');

const imgA = path.join(EP, 'verify/a_3.5s.jpg');
const imgB = path.join(EP, 'verify/b_8.5s.jpg');
const hero = path.join(EP, 'media_drop/green_room_hero.jpg');
const b64 = (p) => `data:image/jpeg;base64,${fs.readFileSync(p).toString('base64')}`;

const htmlA = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#080c12;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.split{display:flex;width:1920px;height:1080px}
.pane{flex:1;position:relative;overflow:hidden}
.pane img{width:100%;height:100%;object-fit:cover;filter:contrast(1.08) saturate(1.12)}
.pane.l{border-right:8px solid #facc15}
.pane.l::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(127,29,29,0.25),rgba(10,10,15,0.75))}
.pane.r::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(6,78,59,0.22),rgba(8,14,18,0.75))}
.tag{position:absolute;top:44px;padding:16px 28px;font-size:44px;font-weight:900;letter-spacing:0.04em;z-index:5;border:4px solid #fff;box-shadow:0 12px 30px rgba(0,0,0,0.8)}
.tag.l{left:44px;background:#dc2626;color:#fff}
.tag.r{right:44px;background:#059669;color:#fff}
.vs{position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);width:136px;height:136px;border-radius:50%;background:#facc15;border:8px solid #0b0e15;display:flex;align-items:center;justify-content:center;font-size:60px;font-weight:900;color:#0b0e15;z-index:10;box-shadow:0 14px 40px rgba(0,0,0,0.85)}
.banner{position:absolute;left:0;right:0;bottom:48px;text-align:center;z-index:10}
.title{display:inline-block;background:rgba(8,12,18,0.92);border:5px solid #34d399;padding:22px 54px;font-size:92px;font-weight:900;color:#fff;letter-spacing:0.04em;box-shadow:0 20px 50px rgba(0,0,0,0.9)}
.title span{color:#facc15}
.ep{position:absolute;left:44px;bottom:48px;background:#ff6a00;color:#0b0e15;padding:12px 24px;font-size:34px;font-weight:900;z-index:11}
</style></head><body>
<div class="split">
  <div class="pane l"><img src="${b64(imgA)}"><div class="tag l">硬畫大場面：機車騎獅子 ❌</div></div>
  <div class="pane r"><img src="${b64(imgB)}"><div class="tag r">不畫爆炸＋牆外音效 ✅</div></div>
</div>
<div class="vs">VS</div>
<div class="ep">EP.07 實測</div>
<div class="banner"><div class="title"><span>不畫</span>反而更像電影！</div></div>
</body></html>`;

const htmlB = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#081210;font-family:'Noto Sans TC','PingFang TC',sans-serif;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(0.45) contrast(1.15)}
.grad{position:absolute;inset:0;background:linear-gradient(105deg,rgba(6,15,12,0.94) 0%,rgba(6,15,12,0.72) 55%,rgba(6,15,12,0.25) 100%)}
.wrap{position:relative;z-index:5;padding:86px 96px;display:flex;flex-direction:column;justify-content:space-between;height:100%}
.kicker{display:inline-block;background:#10b981;color:#06120e;font-size:40px;font-weight:900;padding:12px 28px;letter-spacing:0.06em;align-self:flex-start}
.big{font-size:112px;font-weight:900;line-height:1.14;color:#fff;text-shadow:0 10px 30px rgba(0,0,0,0.9)}
.big span{color:#facc15}
.pills{display:flex;gap:24px;margin-top:16px}
.pill{background:rgba(11,18,22,0.92);border:4px solid #34d399;color:#e2e8f0;font-size:38px;font-weight:900;padding:16px 30px}
.audit{position:absolute;right:72px;bottom:72px;background:rgba(8,14,18,0.92);border:4px solid #facc15;padding:24px 36px;font-size:48px;font-weight:900;color:#fff;z-index:6}
</style></head><body>
<img class="bg" src="${b64(hero)}">
<div class="grad"></div>
<div class="wrap">
  <div class="kicker">$500,000 AI 電影大賽 // 48H 單人神作</div>
  <div class="big">爆炸全藏<span>牆外</span><br>一幀不畫反而封神</div>
  <div class="pills">
    <div class="pill">🔒 單一房間空景</div>
    <div class="pill">🔗 尾幀接龍</div>
    <div class="pill">🔊 牆外原生音效</div>
  </div>
</div>
<div class="audit">鐵砧體檢 🟡🟡🟢</div>
</body></html>`;

fs.writeFileSync(path.join(DIR, 'a.html'), htmlA);
fs.writeFileSync(path.join(DIR, 'b.html'), htmlB);
execFileSync('node', [RENDER, DIR, 'a.html', path.join(OUT, 'ep07-green-room-thumbnail-a.jpg')]);
execFileSync('node', [RENDER, DIR, 'b.html', path.join(OUT, 'ep07-green-room-thumbnail-b.jpg')]);
console.log('Rendered EP.07 thumbnails A & B');
