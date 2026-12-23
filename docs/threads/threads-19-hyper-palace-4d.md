# Threads 串文｜EP.19《30KB！Gemini 生成的 4D 神殿怎麼做到不穿模？》

> 敘事原型：**B+F（極端反差＋拆案驗證）**｜潤稿狀態：**已通過 pureanvil-editorial 終審**

1/ 整個檔案 **30,411 bytes**（不到 30KB）、零貼圖、零外部函式庫，全部由 Google Gemini 生成——打開卻是一座可以漫遊的 4D 大理石神殿。
滑鼠滾輪轉動 `XW` 平面，0° 的圓拱門轉到 88° 直接變形成方形黃銅走廊，真實 Chrome 跑出 **75.1 FPS**。

2/ 我最好奇的是它會不會「看著是門卻撞空氣」。
拆開檢查後，原來它的 GPU 著色器 `map(vec4 p)` 跟 CPU 碰撞 `mapCollision(x,y,z,w)` 共用了完全同一組 4D 房間與拱門常數。

3/ 我們直接打了 **1,000 個探測點**做 A/B：
- A 組（碰撞鎖死在 3D `w = 0`）：**44.2% 失誤**（29 處隱形牆＋413 處穿模）
- B 組（原版 4D 雙端同步）：**1,000 / 1,000 全對**

4/ 誠實缺點也有：浮空超立方體雕塑跟黃銅門框沒進碰撞、柱子與底座碰撞半徑微幅加寬、介面是匈牙利語，而且 30KB 單檔要靠人工同時維持 GPU／CPU 兩邊同步。

---
English technical question for `Jeboldman` (`jeboldman-rgb`):
> Impressive 30KB single-file 4D raymarcher! We verified your `map(vec4 p)` and `mapCollision(x,y,z,w)` constants match 1,000/1,000 across walls/arches/columns/pedestal (vs 44.2% desync if `w` is frozen). Quick question: did you generate any automated diff/codegen step between the GLSL SDF and the JS collision function while prompting Gemini, or keep them aligned manually by eye?
