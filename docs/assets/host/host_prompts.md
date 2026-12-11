# PureAnvil 2.0｜8-Bit 像素工匠主理人生成提示詞（3×2 Sprite Sheet）

請將下方英文 Prompt 複製貼到 **Google AI Studio / Gemini 網頁版**（推薦 `Nano Banana` / `Imagen`，比例選 **3:2**）。
生成滿意後，將圖片下載並存成：
`docs/assets/host/sprite-sheet.png`

放好後跟我說一聲，我會直接執行 `slice_host_sprites.mjs` 自動切成 6 張標準表情圖（`idle.png`、`talk.png`、`hype.png`、`sus.png`、`shock.png`、`stamp.png`）並套進 2.0 CRT 通訊頭像窗。

---

## 推薦 Prompt（一次生成 6 表情 3×2 Sprite Sheet）

```text
Authentic 8-bit retro NES pixel art character portrait sprite sheet, arranged in a clean 3 columns by 2 rows grid (6 equal-sized square panels, no grid lines, no borders, no text, no labels).

Character design (consistent across all 6 panels): A sharp, charismatic indie tech blacksmith / tinkerer from the chest up, facing slightly right (3/4 view). Wearing heavy industrial brass-and-steel welding goggles with chunky pixel lenses, a dark charcoal workshop apron over a rugged dark jacket, messy dark hair, crisp 1-pixel black outlines, chunky low-res 8-bit pixels, strictly limited retro color palette (obsidian #0B0D12, steel grey #94A3B8, forge amber-orange #F59E0B, glowing cyan #38BDF8, warm skin tone). No anti-aliasing, no smooth gradients, no painterly shading. Uniform solid flat dark obsidian (#0B0D12) background in every panel.

6 distinct expressions in exact order:
Top-left (1): Calm neutral idle pose, mouth closed, welding goggles resting on eyes with steady cool cyan pixel reflection.
Top-middle (2): Actively speaking pose, mouth open mid-sentence, slight energetic lean forward, identical framing to panel 1 for seamless lip-sync toggling.
Top-right (3): Hype / impressed expression, big grin, welding goggle lenses glowing bright molten amber-gold and cyan with tiny pixel sparkles around the head.
Bottom-left (4): Skeptical / suspicious expression, one pixelated gloved hand pushing up the welding goggles to reveal one raised eyebrow and squinting eye.
Bottom-center (5): Shocked / baffled expression, welding goggles knocked slightly crooked, jaw dropped wide open, red pixel exclamation mark and tiny steam puff beside head.
Bottom-right (6): Verdict / judgment expression, confident smirk, holding up a chunky 8-bit steel forging hammer with a glowing amber-orange spark tip ready to strike.
```

---

## 若 AI 偶爾把 6 格排歪，補救技巧
- 只要指定輸出比例為 **3:2**（例如 1536×1024），AI 通常會非常工整地切成 3×2 等分。
- 如果第 1 格（閉嘴 `idle`）和第 2 格（張嘴 `talk`）頭部位置稍微有偏移沒關係，切圖腳本會自動置中，而且我們也可以單獨微調偏移量。
