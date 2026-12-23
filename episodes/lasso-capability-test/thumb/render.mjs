import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const EP = fileURLToPath(new URL('..', import.meta.url));
const OUT = fileURLToPath(new URL('../output', import.meta.url));
const CHROME = '/usr/bin/google-chrome';
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');

const imgA = b64(path.join(EP, 'media_drop/screenshot_a.png'));
const imgB = b64(path.join(EP, 'media_drop/screenshot_b.png'));
const live = b64(path.join(EP, 'media_drop/lasso_live.png'));
const avatar = b64(fileURLToPath(new URL('../../../docs/assets/pureanvil-avatar.png', import.meta.url)));

function snap(html, w, h, outJpg) {
  const tmpHtml = path.join(EP, 'thumb', path.basename(outJpg) + '.html');
  const tmpPng = path.join(EP, 'thumb', path.basename(outJpg) + '.png');
  fs.writeFileSync(tmpHtml, html);
  execFileSync(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=' + w + ',' + h, '--screenshot=' + tmpPng, 'file://' + tmpHtml], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tmpPng, '-q:v', '2', outJpg]);
  console.log('THUMB OK:', outJpg);
}

const htmlA = '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>' +
'*{box-sizing:border-box;margin:0;padding:0}' +
'body{width:1920px;height:1080px;overflow:hidden;background:#05080f;font-family:"Noto Sans CJK TC",sans-serif;position:relative}' +
'.split{display:flex;width:1920px;height:1080px}' +
'.pane{flex:1;position:relative;overflow:hidden}' +
'.pane img{width:100%;height:100%;object-fit:cover;object-position:center}' +
'.pane.l{border-right:8px solid #f2b544}' +
'.pane.l::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(127,29,29,0.28),rgba(5,8,15,0.78))}' +
'.pane.r::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(6,78,59,0.20),rgba(5,8,15,0.68))}' +
'.badge{position:absolute;top:44px;padding:18px 34px;border-radius:10px;font-size:48px;font-weight:900;color:#fff;border:4px solid #fff;box-shadow:0 12px 32px rgba(0,0,0,0.6);z-index:5}' +
'.badge.l{left:44px;background:#dc2626}.badge.r{right:44px;background:#059669}' +
'.vs{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:132px;height:132px;border-radius:50%;background:#f2b544;color:#05080f;font-size:58px;font-weight:900;display:flex;align-items:center;justify-content:center;border:8px solid #05080f;box-shadow:0 14px 40px rgba(0,0,0,0.7);z-index:8}' +
'.hook{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);background:rgba(5,8,15,0.94);border:6px solid #f2b544;padding:24px 58px;font-size:78px;font-weight:900;color:#facc15;white-space:nowrap;box-shadow:0 16px 48px rgba(0,0,0,0.8);z-index:8}' +
'.ep{position:absolute;left:44px;bottom:54px;background:#ea580c;color:#fff;font-size:40px;font-weight:900;padding:14px 28px;border-radius:8px;z-index:9}' +
'</style></head><body>' +
'<div class="split"><div class="pane l"><img src="' + imgA + '"></div><div class="pane r"><img src="' + imgB + '"></div></div>' +
'<div class="badge l">盲抽 6 錯：偏 8000 km ❌</div>' +
'<div class="badge r">預計算驗證：0 錯誤 ✅</div>' +
'<div class="vs">VS</div>' +
'<div class="hook">AI 亂算座標 這樣鎖死！</div>' +
'<div class="ep">EP.13 實測</div></body></html>';

const htmlB = '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>' +
'*{box-sizing:border-box;margin:0;padding:0}' +
'body{width:1920px;height:1080px;overflow:hidden;background:#070d18;font-family:"Noto Sans CJK TC",sans-serif;position:relative}' +
'.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.62}' +
'.grad{position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,8,15,0.94) 0%,rgba(5,8,15,0.78) 54%,rgba(5,8,15,0.22) 100%)}' +
'.left{position:absolute;left:76px;top:92px;width:1060px;z-index:5}' +
'.kicker{display:inline-block;background:#ea580c;color:#fff;font-size:34px;font-weight:900;padding:10px 24px;border-radius:8px;margin-bottom:28px}' +
'.title{font-size:96px;font-weight:900;line-height:1.12;color:#fff;margin-bottom:26px;text-shadow:0 8px 28px rgba(0,0,0,0.7)}' +
'.title span{color:#facc15}.sub{font-size:44px;font-weight:700;color:#93c5fd;margin-bottom:44px}' +
'.stats{display:flex;gap:22px}.st{background:rgba(15,23,42,0.92);border:4px solid #38bdf8;border-radius:14px;padding:20px 30px}' +
'.st .n{font-size:52px;font-weight:900;color:#facc15}.st .l{font-size:26px;color:#cbd5e1;font-weight:700}' +
'.av{position:absolute;right:64px;bottom:56px;width:160px;height:160px;border-radius:50%;border:6px solid #f2b544;z-index:6;box-shadow:0 12px 32px rgba(0,0,0,0.7)}' +
'</style></head><body><img class="bg" src="' + live + '"><div class="grad"></div>' +
'<div class="left"><div class="kicker">EP.13 硬核實測｜《Lasso》地球套索</div>' +
'<div class="title">732 KB 穩塞 <span>194 題</span><br>為什麼 AI 不翻車？</div>' +
'<div class="sub">公開資料集 ＋ 離線預計算 ＋ 球面驗證</div>' +
'<div class="stats"><div class="st"><div class="n" style="color:#f87171">6 錯</div><div class="l">一句話盲抽</div></div>' +
'<div class="st" style="border-color:#34d399"><div class="n" style="color:#34d399">0 錯</div><div class="l">預計算配方</div></div></div></div>' +
'<img class="av" src="' + avatar + '"></body></html>';

const htmlSh = '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>' +
'*{box-sizing:border-box;margin:0;padding:0}' +
'body{width:1080px;height:1920px;overflow:hidden;background:#05080f;font-family:"Noto Sans CJK TC",sans-serif;position:relative;display:flex;flex-direction:column}' +
'.top,.bot{flex:1;position:relative;overflow:hidden}.top{border-bottom:10px solid #f2b544}' +
'.top img,.bot img{width:100%;height:100%;object-fit:cover}' +
'.b{position:absolute;left:42px;padding:16px 30px;border-radius:12px;font-size:44px;font-weight:900;color:#fff;border:4px solid #fff;z-index:5}' +
'.b.a{top:90px;background:#dc2626}.b.g{bottom:90px;background:#059669}' +
'.mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:960px;background:rgba(5,8,15,0.95);border:6px solid #f2b544;padding:30px 36px;text-align:center;z-index:8;border-radius:16px}' +
'.mid h1{font-size:74px;font-weight:900;color:#facc15;line-height:1.18}.mid p{font-size:36px;color:#e2e8f0;margin-top:10px;font-weight:700}' +
'</style></head><body>' +
'<div class="top"><img src="' + imgA + '"><div class="b a">一句話盲抽：偏 8000 km ❌</div></div>' +
'<div class="bot"><img src="' + imgB + '"><div class="b g">預計算驗證：64/958 0 錯 ✅</div></div>' +
'<div class="mid"><h1>AI 寫地理遊戲<br>為什麼直接全黑？</h1><p>EP.13《Lasso》真實 A/B 實測</p></div></body></html>';

snap(htmlA, 1920, 1080, path.join(OUT, 'ep13-lasso-thumbnail-a.jpg'));
snap(htmlB, 1920, 1080, path.join(OUT, 'ep13-lasso-thumbnail-b.jpg'));
snap(htmlSh, 1080, 1920, path.join(OUT, 'shorts-13-lasso-thumbnail.jpg'));
