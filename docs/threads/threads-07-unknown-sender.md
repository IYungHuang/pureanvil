# Threads 草稿 07｜The Unknown Sender（AI 心理驚悚分鏡與一致管線）

- **類型**：純 AI 影片（Video）
- **作者**：`@ALIVFX-60`（YouTube 中小型個人創作者）
- **敘事原型**：`D. 反直覺暴論體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（發文前請觀看原片與後半段 Making-of ＋ 附上驗證後的 YouTube 網址）

---

### 【主文｜反直覺暴論破題】
大家都嫌 AI 演員眼神呆滯、微表情很僵，但放到心理驚悚片裡，這種「非人感的僵硬」反而比真人還讓人發毛。

最近在 YouTube 挖到這部《The Unknown Sender》：獨自在家的女主角收到匿名郵件，點開附件一看，竟然是**「從屋外偷拍自己」**的照片。更佛心的是，作者 `@ALIVFX-60` 直接把從分鏡到成片的完整 Making-of 附在影片後半段。

他靠 **Flova AI ＋ Seedance 2.5** 拍出這種室內外窺視的壓迫感，靠的根本不是「讓 AI 演得像影后」，而是很精準地把破綻藏起來。

（建議附上原片與後半段 Making-of 截圖或短片段）

---

### 【串文 1｜驚悚感是怎麼「剪」出來的？】
AI 其實演不好「瞳孔震動、慢慢轉頭發現有人」這種細微恐懼，特寫一拉近還是會露餡。這部片做得聰明的地方在於兩件事：

1. **進模型前先用 Flova AI 鎖死空間邏輯**
   他先在 **Flova AI** 把故事板跟機位規劃好，才丟進 **Seedance 2.5** 生成。這樣在「屋內看電腦」跟「屋外偷窺視角」來回快切時，窗戶位置、室內外光影才不會上一秒在左邊、下一秒跳到右邊。

2. **用「停頓與切鏡」代替臉部演技**
   真正讓人背脊發涼的不是鬼臉，而是看到信件那一秒突然抽掉聲音的靜止、加上切回窗外視角的時間差。

---

### 【串文 2｜後半段拆解沒講到的現實面】
把這支片當教材看，有兩個地方還是得老實點出來：

第一個是特寫依然是 AI 驚悚片的死穴。中景跟背影都很穩，但一推到極近的臉部反應，那種微妙的僵硬感還是藏不住，只能靠快剪或切換物件特寫閃過去。

第二個是「Making-of 漏了聲音那一塊」。影像分鏡管線交代得很清楚，但驚悚片最吃重的心跳低頻、門窗異響是哪裡來的，配方裡沒有細講。如果照抄他的影像流程卻沒補上音效設計，成片的寒意會直接打對折。

---

### 【串文 3｜拍 AI 劇情片閃避穿幫的三個小偷吃步】
只要你的短片涉及「室內外切換」或「人物情緒轉折」，明天寫分鏡可以直接這樣改：

- **雙視角切換前，兩句 Prompt 寫死同一組光源**
  別只寫「室內女生看電腦」跟「窗外偷拍女生」。兩段都要綁定相同光源基準：`cool blue monitor glow on face, warm streetlamp outside window`，才不會內外切過去像不同時空。
- **AI 演不好驚恐臉，就用「反應物件」代演**
  與其硬生 5 秒「女生極度恐懼的臉」，改剪成「1 秒滑鼠點開圖片 → 1.5 秒手緊握桌角特寫 → 1.5 秒窗外遠景黑影」，觀眾大腦自己會幫你補完恐懼。
- **點開異常訊息前 1 秒「突然斷音」**
  把所有背景音樂在關鍵動作前突然切斷，只留純靜音或極微弱的電流聲，再切下一顆窺視鏡頭，壓迫感會立刻放大。

---

### 【串文 4｜收尾互動】
以中小型個人頻道的規模，能把分鏡、空間一致性跟後半段實作流程完整攤出來給大家參考，這支片當入門教材非常夠誠意。

🔗 原片與拆解連結：（貼上驗證後的 YouTube 網址）

好奇問一下：你看 AI 劇情短片時，哪件事最容易讓你一秒出戲——「角色臉一直變」、「眼神太僵硬」，還是「聲音跟畫面節奏對不上」？

---

### 英文技術提問（留給原作者於 YouTube `@ALIVFX-60`）
> Including the full workflow breakdown right at the end of The Unknown Sender was super helpful—especially seeing how you bridged Flova AI's storyboarding into Seedance 2.5. When cutting rapidly between the indoor screen-lit shots and the outdoor voyeuristic angles, how did you keep the room's window geometry and lighting direction consistent across generations?
