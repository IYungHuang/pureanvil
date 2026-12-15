# Threads 草稿 06｜Never Ask A Fish for More（視覺錨點＋三模型實景選角調度）

- **類型**：純 AI 影片（Video）
- **作者**：Simon Meyer（發表於 Curious Refuge AI Film Gallery / LinkedIn）
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：2026-12-14 已核對原作與補上連結（發文前補 1–2 張「黃色雨衣漁夫 × 海面風暴」截圖＋完整長片連結）

---

### 【主文｜實測體感破題】
我看 AI 敘事短片有個老毛病：前 15 秒都在等主角什麼時候換一張臉、劇情什麼時候接不起來。

點開這部改編自格林童話的《Never Ask A Fish for More》，本來也是抱著抓穿幫的心態在看——導演 Simon Meyer 在 Artlist 裡串接 **Seedance 2.5 ＋ Nano Banana ＋ Gemini Omni Flash**，要一路演完漁夫「茅屋 → 宮殿 → 王冠」的貪念升級。

結果看到中段我反而有點服氣：中遠景偶爾還是看得出 AI 微幅漂浮，但整個故事竟然一路順暢成立到最後，秘密全藏在**一件黃色雨衣**、**越來越黑的海面**，還有他在 LinkedIn 公開的「實景 30 人選角」怪招。

（建議附上 1–2 張「黃色雨衣漁夫 × 海面風暴」截圖）

---

### 【串文 1｜作者公開的兩大視覺調度】
導演沒只靠硬堆文字 Prompt，而是做了兩個很聰明的調度：

1. **用高飽和物件當「視覺錨點」＋ 實景選角**
   他先從廣角截圖當參考，叫 Seedance 2.5「每秒換一位漁夫、連切 30 人」直接在實景光線裡選角，挑中後用 Nano Banana 放大到 4K 鎖畫質；再給漁夫套上一件極搶眼的亮黃色雨衣——只要那抹黃色在陰暗海景裡出現，就算拉遠景五官微飄，觀眾大腦照樣一秒認人。

2. **拿氣候當成貪婪的進度條**
   每次漁夫被妻子逼著回到海邊許願，海浪跟天空就比上一幕更暗、更狂暴。把環境天氣直接當作情緒計量表，完美掩護了 AI 短片最怕的「跳場接不起來」。遇到完美鏡頭但背景多出一台露營車，他也不重抽，直接丟進 Gemini Omni Flash 局部擦掉。

---

### 【串文 2｜看完整部片的實務吐槽】
不過話說回來，這套打法也有三個很現實的條件：

一是**這是一支 Artlist 贊助示範片**，三模型接力加上 4K 放大與影片修補，背後調度跟算力成本不是免費一鍵就能複刻。

二是**亮黃色雨衣是「童話／寓言限定」**。暴風雨海邊穿亮黃色雨衣超合理，但拍現代辦公室或日常寫實劇，總不能叫主角從頭到尾穿同一件螢光大衣；寫實劇還是得乖乖靠角色參考圖硬鎖。

三是單看純影像的話，部分中遠景依然看得出 AI 的微幅漂浮感，是靠剪輯節奏跟天氣遞進幫它加分。

---

### 【串文 3｜寫分鏡 Prompt 明天就能偷走的兩招】
不用換新模型，下次寫 AI 分鏡腳本直接套這兩招試試看：

1. **幫主角加上「高對比服裝錨點」**
   別只寫「穿著深色外套的男子」。改成「戴紅色毛帽、穿亮黃色防水雨衣的瘦高男子」，跨鏡頭辨識度直接翻倍。

2. **把三幕情緒轉折寫進「天氣與光線關鍵字」**
   主角描述鎖死不動，只隨場次遞進環境詞：第 1 幕 `soft morning mist` → 第 2 幕 `heavy grey storm clouds` → 第 3 幕 `pitch-black lightning storm`。情緒曲線自然就拉開了。

---

### 【串文 4｜收尾互動】
用經典格林童話配上一件黃色雨衣，這支片蠻好地示範了「導演調度」比盲目重抽一百次更管用。

🔗 Curious Refuge 收錄頁：https://curiousrefuge.com/ai-film-gallery/never-ask-a-fish-for-more-ai-short-film
🔗 作者完整工作流原文：https://www.linkedin.com/feed/update/urn:li:activity:7528500427219230721

好奇問問有在寫 AI 分鏡的朋友：你現在維持角色一致性的主力做法，是靠「強特徵服裝 Prompt」，還是乖乖丟多張參考圖硬鎖？

---

### 英文技術提問（留給原作者 Simon Meyer）
> Casting 30 fishermen inside the actual boat lighting and upscaling the winner to 4K with Nano Banana before feeding Seedance 2.5 is such a clever workflow—and pairing that bright yellow raincoat with escalating storm weather ties the whole fable together. Out of curiosity, across the storm escalation stages, did you keep the same 4K character still as a reference for every scene, or re-anchor from the last clean frame of each prior shot?
