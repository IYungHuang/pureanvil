# Threads 草稿 06｜Never Ask A Fish for More（單一主力模型＋視覺錨點調度）

- **類型**：純 AI 影片（Video）
- **作者**：Simon Meyer（發表於 Curious Refuge AI Film Gallery）
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（發文前請觀看原片並截 1–2 張「黃色雨衣漁夫 × 海面風暴黑化」畫面 ＋ 附上驗證後的連結）

---

### 【主文｜實測體感破題】
我看 AI 敘事短片有個老毛病：前 15 秒都在等主角什麼時候換一張臉、劇情什麼時候接不起來。

前幾天在 Curious Refuge 點開這部改編自格林童話的《Never Ask A Fish for More》，本來也是抱著抓穿幫的心態在看——導演 Simon Meyer 只靠單一主力影音模型 **Seedance 2.5** 加上剪輯，要一路演完漁夫「茅屋 → 宮殿 → 王冠」的貪念升級。

結果看到中段我反而有點服氣：中遠景偶爾還是看得出 AI 微幅漂浮，但整個故事竟然一路順暢成立到最後，秘密全藏在**一件黃色雨衣**跟**越來越黑的海面**。

（建議附上 1–2 張「黃色雨衣漁夫 × 海面風暴」截圖）

---

### 【串文 1｜沒靠黑科技 LoRA，怎麼讓觀眾不臉盲？】
導演沒去堆一堆複雜模型，而是做了兩個很聰明的視覺調度：

1. **用高飽和物件當「視覺錨點」**
   他沒讓漁夫穿一般深色衣服，而是套上一件**極度搶眼的亮黃色雨衣**。在陰暗的海景裡，只要那抹黃色還在畫面裡，就算拉遠景或切換角度時五官細節有些微浮動，觀眾大腦也會一秒認定「這還是同一個人」。

2. **拿氣候當成貪婪的進度條**
   每次漁夫被妻子逼著回到海邊許願，海浪跟天空就比上一幕更暗、更狂暴。把環境天氣直接當作情緒計量表，完美掩護了 AI 短片最怕的「跳場接不起來」。

---

### 【串文 2｜看完整部片的實務吐槽】
不過話說回來，這套單模型打法有兩個很挑條件的地方：

一是**亮黃色雨衣是「童話／寓言限定」**。在暴風雨海邊穿亮黃色雨衣很合理，但如果你今天拍的是現代辦公室或日常寫實劇，總不能叫主角從頭到尾穿同一件螢光風衣。寫實劇最後還是得乖乖回頭靠 LoRA 或多張角色參考圖硬鎖。

二是**影像之外的細節沒公開**。這部片影像主力是 Seedance 2.5 搭 Artlist 剪輯，但童話寓言要成立，旁白語氣跟配樂節奏佔了極大比例——這部分工具細節沒有公開；單看純影像的話，部分中遠景依然看得出 AI 的漂浮感。

---

### 【串文 3｜寫分鏡 Prompt 明天就能偷走的兩招】
不用換新模型，下次寫 AI 分鏡腳本直接套這兩招試試看：

1. **幫主角加上「高對比服裝錨點」**
   別只寫「穿著深色外套的男子」。改成「戴紅色毛帽、穿亮黃色防水雨衣的瘦高男子」，跨鏡頭辨識度會直接翻倍。

2. **把三幕情緒轉折寫進「天氣與光線關鍵字」**
   主角描述鎖死不動，只隨場次遞進環境詞：第 1 幕 `soft morning mist` → 第 2 幕 `overcast heavy clouds` → 第 3 幕 `pitch-black storm & lightning`。情緒曲線自然就拉開了。

---

### 【串文 4｜收尾互動】
用最經典的格林童話結構配上一件黃色雨衣，這支片蠻好地示範了「導演調度」比「多塞三個模型」更管用。

🔗 原片連結：（貼上驗證後的 Curious Refuge 連結）

好奇問問有在寫 AI 分鏡的朋友：你現在維持角色一致性的主力做法，是靠「強特徵服裝 Prompt」，還是乖乖丟多張參考圖硬鎖？

---

### 英文技術提問（留給原作者 Simon Meyer）
> Using the bright yellow raincoat as a visual anchor while escalating the sea storm to mirror the wife's greed is brilliant visual storytelling—it makes the whole fable feel cohesive even across wide cuts. Out of curiosity, when prompting Seedance 2.5 across the escalating storm stages, did you keep a locked character prompt and only swap the weather tokens, or did you feed frame-end stills back as image references between scenes?
