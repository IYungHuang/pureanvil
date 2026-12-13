// 用法: node check.js <組資料夾> <csv> <輸出png>  — 開主頁、匯入 CSV、截圖、回報錯誤與圖表是否有畫
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const [dir,csv,out]=process.argv.slice(2);
const page=await (await chromium.launch()).newPage({viewport:{width:1280,height:900}});
const errs=[];page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>m.type()==='error'&&errs.push('console: '+m.text()));
await page.goto('file://'+path.resolve(dir,'index.html'));
const inp=await page.$('input[type=file]');
if(inp){await inp.setInputFiles(path.resolve(csv));}else errs.push('no file input');
await page.waitForTimeout(1500);
const info=await page.evaluate(()=>{
 const c=[...document.querySelectorAll('canvas')].map(cv=>{try{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n}catch(e){return -1}});
 const s=[...document.querySelectorAll('svg')].map(v=>v.querySelectorAll('path,circle,polyline,line,rect').length);
 return {canvasPixels:c,svgShapes:s,text:document.body.innerText.slice(0,1500)}});
await page.screenshot({path:out,fullPage:true});
fs.writeFileSync(out.replace(/\.png$/,'.json'),JSON.stringify({errs,...info},null,1));
console.log(JSON.stringify({errs,canvasPixels:info.canvasPixels,svgShapes:info.svgShapes}));process.exit(0)})();
