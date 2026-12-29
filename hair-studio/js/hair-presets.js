/**
 * PureAnvil Hair & Beard Studio — Presets, Color Palettes, Beard Styles & Face-Shape Advisor
 * Zero-upload, 100% local offline simulation.
 */

export const HAIR_COLORS = [
  { id: 'natural', name: '保留原色', level: '原生底色', bleach: '免漂', hex: null, swatch: 'linear-gradient(135deg,#2c2a29,#5a5450)', note: '不額外染色，對齊你原圖光線下的原生自然髮色' },
  { id: 'jet-black', name: '質感黑茶', level: '4 度', bleach: '免漂', hex: '#1E1B1A', swatch: '#1E1B1A', note: '4 度免漂｜比純死黑更通透，最顯白不沉重' },
  { id: 'ash-brown', name: '霧感冷茶棕', level: '6 度', bleach: '免漂', hex: '#5A473B', swatch: '#5A473B', note: '6 度免漂｜台灣最百搭零失誤色，素顏也顯氣色' },
  { id: 'milk-tea', name: '日系奶茶棕', level: '8 度', bleach: '需漂 1 次', hex: '#A88667', swatch: '#A88667', note: '8 度需漂 1 次｜柔和輕盈，讓厚重髮型瞬間有空氣感' },
  { id: 'olive-ash', name: '亞麻霧灰棕', level: '7 度', bleach: '微褪色', hex: '#76725E', swatch: '#76725E', note: '7 度可提淺免漂或微漂｜去黃顯白首選，陽光下帶高級冷灰調' },
  { id: 'caramel', name: '暖栗焦糖棕', level: '6.5 度', bleach: '免漂', hex: '#885336', swatch: '#885336', note: '6.5 度免漂｜暖黃皮友善，增加髮絲光澤與層次' },
  { id: 'honey-blonde', name: '蜂蜜奶油金', level: '9 度', bleach: '需漂 1–2 次', hex: '#D4B07D', swatch: '#D4B07D', note: '9 度需漂 1–2 次｜混血感與立體度極強' },
  { id: 'silver-ash', name: '極光霧銀灰', level: '9.5 度', bleach: '需漂 2 次', hex: '#A8AEB8', swatch: '#A8AEB8', note: '9.5 度需漂 2 次｜搭配短髮或狼尾超有個性，需搭配矯色洗' },
  { id: 'berry-wine', name: '微醺莓果紅', level: '6 度', bleach: '免漂', hex: '#78303D', swatch: '#78303D', note: '6 度免漂｜低調酒紅顯白，原生黑髮也能直接上色' },
  { id: 'midnight-blue', name: '霧霾藍黑', level: '5 度', bleach: '免漂', hex: '#283A52', swatch: '#283A52', note: '5 度免漂｜室內像黑髮、戶外透冷藍，褪色不泛橘' },
];

export const BEARD_STYLES = [
  {
    id: 'none',
    name: '清爽無鬍',
    tag: '乾淨',
    note: '保持乾淨下巴線條',
    zones: { mustache: 0, chin: 0, soul: 0, jaw: 0, cheek: 0, sideburn: 0 },
    length: 0,
    density: 0,
  },
  {
    id: 'stubble',
    name: '微渣青茬',
    tag: '最百搭',
    note: '約 2–3 天自然鬍渣，修飾下顎不顯老',
    zones: { mustache: 0.72, chin: 0.78, soul: 0.55, jaw: 0.68, cheek: 0.35, sideburn: 0.50 },
    length: 0.25,
    density: 0.52,
  },
  {
    id: 'goatee',
    name: '質感山羊鬍',
    tag: '顯臉尖',
    note: '集中人中與下巴，拉長圓臉與短下巴比例',
    zones: { mustache: 0.90, chin: 0.95, soul: 0.85, jaw: 0.0, cheek: 0.0, sideburn: 0.0 },
    length: 0.52,
    density: 0.78,
  },
  {
    id: 'van-dyke',
    name: '型男分離八字',
    tag: '俐落',
    note: '八字鬍＋下巴鬍分離設計，清爽有藝術感',
    zones: { mustache: 0.92, chin: 0.88, soul: 0.75, jaw: 0.0, cheek: 0.0, sideburn: 0.0 },
    length: 0.48,
    density: 0.74,
    separated: true,
  },
  {
    id: 'short-boxed',
    name: '修剪短落腮',
    tag: '修容王',
    note: '緊貼下顎線條修齊，立體下顎角、顯臉小',
    zones: { mustache: 0.88, chin: 0.92, soul: 0.78, jaw: 0.88, cheek: 0.42, sideburn: 0.78 },
    length: 0.46,
    density: 0.76,
  },
  {
    id: 'chinstrap',
    name: '俐落下顎線鬍',
    tag: '修臉寬',
    note: '沿下顎骨勾勒陰影線，強效收窄寬下巴',
    zones: { mustache: 0.35, chin: 0.72, soul: 0.35, jaw: 0.92, cheek: 0.10, sideburn: 0.85 },
    length: 0.34,
    density: 0.70,
  },
  {
    id: 'full-beard',
    name: '成熟全落腮',
    tag: '氣場',
    note: '飽滿濃密毛流，適合長臉或想增添熟男穩重感',
    zones: { mustache: 0.95, chin: 1.0, soul: 0.88, jaw: 0.96, cheek: 0.65, sideburn: 0.90 },
    length: 0.76,
    density: 0.88,
  },
  {
    id: 'mustache-only',
    name: '復古人中鬍',
    tag: '個性',
    note: '單留人中鬍，日系復古與港風造型必備',
    zones: { mustache: 0.95, chin: 0.0, soul: 0.25, jaw: 0.0, cheek: 0.0, sideburn: 0.0 },
    length: 0.45,
    density: 0.78,
  },
];

export const FACE_SHAPE_ADVICE = {
  oval: {
    label: '鵝蛋臉',
    summary: '臉長與顴寬比例均衡，幾乎所有髮型都能駕馭。',
    hairGoodMale: ['韓系逗號短髮', '極短美式寸頭', '韓系呆萌栗子頭', '日系軟狼尾剪'],
    hairGoodFemale: ['法式八字鎖骨髮', '韓系精靈極短髮', '氣質大波浪長捲', '韓系空氣短鮑伯'],
    hairAvoid: '避免把兩側壓得過扁、頭頂又吹得過高，否則容易拉成馬臉。',
    beardGood: '「微渣青茬」或「修剪短落腮」都能自然加分，不必過度遮蓋下顎。',
    femaleTip: '瀏海與分線自由度高，建議依「平常願不願意吹整」決定選一刀切或蓬鬆八字。',
  },
  round: {
    label: '圓潤臉',
    summary: '臉長偏短、雙頰飽滿有親和力，造型重點在「拉高頭頂＋收窄兩側」。',
    hairGoodMale: ['商務側分油頭', '俐落短飛機頭', '高漸層硬派平頭', '韓系中分微捲'],
    hairGoodFemale: ['中分高層次長直', '法式八字鎖骨髮', '俐落側分一刀切', '日系羽毛高層次'],
    hairAvoid: '避開厚重齊平瀏海與耳旁過度蓬鬆的捲度，容易顯臉更圓。',
    beardGood: '「質感山羊鬍」或「俐落下顎線鬍」可明顯拉長下巴線條、視覺顯瘦。',
    femaleTip: '保留臉際兩側長八字瀏海收窄雙頰，頭頂吹鬆 1–2 公分立刻顯小臉。',
  },
  square: {
    label: '方正／國字臉',
    summary: '下顎線條俐落有骨感，造型重點在「柔和下顎角＋增加頭頂層次」。',
    hairGoodMale: ['韓系中分微捲', '文青層次中長', '商務側分油頭', '極短美式寸頭'],
    hairGoodFemale: ['日系羽毛高層次', '氣質大波浪長捲', '法式八字鎖骨髮', '掛耳微捲短髮'],
    hairAvoid: '避開剛硬貼臉、剛好停在下顎角的一刀切直髮，會放大方形線條。',
    beardGood: '「修剪短落腮」把兩側收薄、下巴略留長，能把方形下顎修成俐落倒三角。',
    femaleTip: '讓層次髮尾或微捲弧度落在下顎骨下方，能最自然地柔化下顎稜角。',
  },
  long: {
    label: '長形臉',
    summary: '臉部縱向比例偏長，造型重點在「瀏海縮短上庭＋兩側增加蓬鬆寬度」。',
    hairGoodMale: ['日系碎蓋短髮', '韓系呆萌栗子頭', '慵懶紋理燙捲', '韓系逗號短髮'],
    hairGoodFemale: ['韓系空氣短鮑伯', '漫畫瀏海絲滑直', '韓系慵懶羊毛捲', '日系少年耳上短'],
    hairAvoid: '避開頭頂抓得超高、兩側剃過光或完全露額頭的貼頭皮長直髮。',
    beardGood: '「微渣青茬」或「成熟全落腮」留兩頰略厚、下巴修短，避免留長山羊鬍。',
    femaleTip: '搭配空氣瀏海或法式瀏海縮短額頭視覺，耳側增加蓬鬆微捲最能平衡臉長。',
  },
  diamond: {
    label: '菱形／高顴骨臉',
    summary: '顴骨較立體、額頭與下巴偏窄，造型重點在「用八字／逗號瀏海修飾太陽穴與顴骨」。',
    hairGoodMale: ['韓系逗號短髮', '日系軟狼尾剪', '日系碎蓋短髮', '韓系呆萌栗子頭'],
    hairGoodFemale: ['法式八字鎖骨髮', '日系羽毛高層次', '韓系精靈極短髮', '氣質大波浪長捲'],
    hairAvoid: '避開全往後梳露出窄額頭與高顴骨的貼頭皮造型。',
    beardGood: '「微渣青茬」或「修剪短落腮」增加下顎份量感，能完美平衡顴骨寬度。',
    femaleTip: '請設計師在太陽穴到顴骨處剪出輕盈八字修飾層次，最能藏住高顴骨。',
  },
};

export const HAIR_STYLE_LIST = [
  { id: 'none', name: '保留原髮', gender: 'all', cat: 'all', star: false, suit: ['oval','round','square','long','diamond'], note: '不疊加新髮片，專注測試「即時染髮」與「鬍型」效果', file: null },

  // === Male Ultra-Short & Star Short (4) ===
  { id: 'm-buzz', name: '極短美式寸頭', gender: 'male', cat: 'm-ultra', star: true, starTag: '貝克漢風', suit: ['oval','square','diamond'], note: '3–6mm 超短清爽寸頭，硬派俐落顯五官立體', file: './assets/hair/m-buzz.webp', widthMult: 1.26, topRatio: 0.42, yOffset: 0.05 },
  { id: 'm-chestnut', name: '韓系呆萌栗子頭', gender: 'male', cat: 'm-ultra', star: true, starTag: '朴敘俊風', suit: ['oval','long','diamond'], note: '兩側推高＋極短弧形微瀏海，陽光減齡招牌款', file: './assets/hair/m-chestnut.webp', widthMult: 1.24, topRatio: 0.44, yOffset: 0.04 },
  { id: 'm-crewfade', name: '高漸層硬派平頭', gender: 'male', cat: 'm-ultra', star: false, suit: ['round','square','oval'], note: '俐落平頂搭配收窄漸層兩側，拉長圓臉比例', file: './assets/hair/m-crewfade.webp', widthMult: 1.20, topRatio: 0.46, yOffset: 0.03 },
  { id: 'm-fauxhawk', name: '俐落短飛機頭', gender: 'male', cat: 'm-ultra', star: true, starTag: '彭于晏風', suit: ['round','oval','square'], note: '前額抓高微刺造型，瞬間拉高頭身比與氣場', file: './assets/hair/m-fauxhawk.webp', widthMult: 1.24, topRatio: 0.48, yOffset: 0.03 },

  // === Male Short & Medium (8) ===
  { id: 'm-comma', name: '韓系逗號短髮', gender: 'male', cat: 'm-mid', star: true, starTag: '車銀優風', suit: ['oval','round','long','diamond'], note: '微弧度逗號瀏海修飾額頭與顴骨', file: './assets/hair/m-comma.webp', widthMult: 1.56, topRatio: 0.44, yOffset: 0.04 },
  { id: 'm-pompadour', name: '商務側分油頭', gender: 'male', cat: 'm-mid', star: false, suit: ['round','square','oval'], note: '拉高頭頂蓬鬆度，讓圓臉與方臉更俐落', file: './assets/hair/m-pompadour.webp', widthMult: 1.44, topRatio: 0.46, yOffset: 0.03 },
  { id: 'm-crop', name: '日系碎蓋短髮', gender: 'male', cat: 'm-mid', star: false, suit: ['long','diamond','oval'], note: '輕盈碎瀏海縮短上庭比例，減齡自然', file: './assets/hair/m-crop.webp', widthMult: 1.56, topRatio: 0.42, yOffset: 0.05 },
  { id: 'm-taper', name: '俐落漸層短寸', gender: 'male', cat: 'm-ultra', star: false, suit: ['oval','square','diamond'], note: '乾淨無負擔，突顯立體五官與下顎線', file: './assets/hair/m-taper.webp', widthMult: 1.40, topRatio: 0.42, yOffset: 0.04 },
  { id: 'm-curtain', name: '韓系中分微捲', gender: 'male', cat: 'm-mid', star: true, starTag: '孔劉風', suit: ['round','square','oval'], note: '自然中分修飾高顴骨，增添柔和熟男魅力', file: './assets/hair/m-curtain.webp', widthMult: 1.88, topRatio: 0.34, yOffset: 0.03 },
  { id: 'm-wolf', name: '日系軟狼尾剪', gender: 'male', cat: 'm-mid', star: true, starTag: '菅田將暉風', suit: ['oval','square','diamond'], note: '耳後層次與頸部線條拉長臉部立體度', file: './assets/hair/m-wolf.webp', widthMult: 2.36, topRatio: 0.29, yOffset: 0.01 },
  { id: 'm-perm', name: '慵懶紋理燙捲', gender: 'male', cat: 'm-mid', star: false, suit: ['long','diamond','oval'], note: '增加兩側蓬鬆感，平衡長臉與窄額頭', file: './assets/hair/m-perm.webp', widthMult: 1.87, topRatio: 0.36, yOffset: 0.04 },
  { id: 'm-shaggy', name: '文青層次中長', gender: 'male', cat: 'm-mid', star: false, suit: ['square','long','oval'], note: '柔和下顎角線條，適合自然隨性風格', file: './assets/hair/m-shaggy.webp', widthMult: 2.22, topRatio: 0.29, yOffset: 0.01 },

  // === Female Ultra-Short & Pixie Star (4) ===
  { id: 'f-pixie', name: '韓系精靈極短髮', gender: 'female', cat: 'f-short', star: true, starTag: '高俊熙風', suit: ['oval','diamond','heart'], note: '高顱頂蓬鬆耳上短髮＋空氣碎瀏海，時髦顯臉小', file: './assets/hair/f-pixie.webp', widthMult: 1.66, topRatio: 0.38, yOffset: 0.03 },
  { id: 'f-tomboy', name: '日系少年耳上短', gender: 'female', cat: 'f-short', star: true, starTag: '廣末涼子風', suit: ['oval','long','diamond'], note: '輕盈羽毛碎瀏海與俐落耳上輪廓，清新初戀感', file: './assets/hair/f-tomboy.webp', widthMult: 1.62, topRatio: 0.39, yOffset: 0.03 },
  { id: 'f-bixie', name: '掛耳微捲短髮', gender: 'female', cat: 'f-short', star: false, suit: ['square','round','oval'], note: '柔美側分弧度包覆顴骨，知性又好整理', file: './assets/hair/f-bixie.webp', widthMult: 1.78, topRatio: 0.36, yOffset: 0.03 },
  { id: 'f-frenchpixie', name: '法式極短眉上剪', gender: 'female', cat: 'f-short', star: true, starTag: '赫本風', suit: ['oval','diamond'], note: '極短眉上碎瀏海露耳設計，法式高級摩登感', file: './assets/hair/f-frenchpixie.webp', widthMult: 1.48, topRatio: 0.42, yOffset: 0.04 },

  // === Female Bob, Medium & Long (8) ===
  { id: 'f-airbob', name: '韓系空氣短鮑伯', gender: 'female', cat: 'f-short', star: true, starTag: 'IU 初戀風', suit: ['long','oval','diamond'], note: '空氣瀏海修飾高額頭，內彎包覆下巴顯小臉', file: './assets/hair/f-airbob.webp', widthMult: 2.04, topRatio: 0.32, yOffset: 0.02 },
  { id: 'f-bluntbob', name: '俐落側分一刀切', gender: 'female', cat: 'f-short', star: true, starTag: '宋慧喬風', suit: ['oval','round'], note: '筆直線條修飾圓潤臉頰，俐落高級感', file: './assets/hair/f-bluntbob.webp', widthMult: 2.02, topRatio: 0.28, yOffset: 0.02 },
  { id: 'f-clavicle', name: '法式八字鎖骨髮', gender: 'female', cat: 'f-long', star: true, starTag: '秀智風', suit: ['round','square','diamond','oval'], note: '八字瀏海藏顴骨＋鎖骨外翻最百搭顯瘦', file: './assets/hair/f-clavicle.webp', widthMult: 2.46, topRatio: 0.22, yOffset: 0.01 },
  { id: 'f-hushcut', name: '日系羽毛高層次', gender: 'female', cat: 'f-long', star: false, suit: ['square','round','diamond'], note: '輕盈羽毛層次順修下顎線，修飾方圓臉', file: './assets/hair/f-hushcut.webp', widthMult: 2.52, topRatio: 0.26, yOffset: 0.01 },
  { id: 'f-waves', name: '氣質大波浪長捲', gender: 'female', cat: 'f-long', star: true, starTag: '張員瑛風', suit: ['square','long','diamond','oval'], note: '蓬鬆S型波浪柔和臉部稜角，浪漫顯髮量', file: './assets/hair/f-waves.webp?v=14', widthMult: 3.16, topRatio: 0.185, yOffset: -0.01 },
  { id: 'f-straight', name: '漫畫瀏海絲滑直', gender: 'female', cat: 'f-long', star: true, starTag: 'Lisa 招牌風', suit: ['long','oval','diamond'], note: '輕盈漫畫瀏海縮短臉長，清新減齡', file: './assets/hair/f-straight.webp?v=14', widthMult: 3.24, topRatio: 0.22, yOffset: 0.005 },
  { id: 'f-hippie', name: '韓系慵懶羊毛捲', gender: 'female', cat: 'f-long', star: false, suit: ['long','oval'], note: '高顱頂蓬鬆捲度超顯髮量，復古氛圍感', file: './assets/hair/f-hippie.webp?v=14', widthMult: 3.18, topRatio: 0.18, yOffset: -0.01 },
  { id: 'f-layered', name: '中分高層次長直', gender: 'female', cat: 'f-long', star: false, suit: ['round','square','oval'], note: '兩側垂墜層次收窄臉寬，極致修飾圓臉', file: './assets/hair/f-layered.webp?v=14', widthMult: 3.20, topRatio: 0.175, yOffset: -0.01 },
];

export const DEFAULT_STATE = {
  demo: 'male',              // 'male' | 'female' | 'upload' | 'camera'
  profileGender: 'male',     // 'male' | 'female' (controls face advice & salon card fields)
  hairId: 'none',            // Default: keep original hair (zero unrequested edits on open!)
  hairColorId: 'natural',    // Default: natural
  dyeIntensity: 0.78,        // 0..1
  dyeHighlight: 0.55,        // preserve specular highlights
  hairScale: 1.0,            // user fine-tune 0.85..1.25
  hairOffsetY: 0.0,          // user fine-tune -0.12..0.12
  oldHairFade: 0.35,         // gentle outer-perimeter old hair tucking
  beardId: 'none',           // Default: none
  beardDensity: 0.72,        // 0.2..1.0
  beardLength: 0.45,         // 0.15..1.0
  beardGray: 0.0,            // 0..0.85 salt & pepper
  beardColorMatch: true,     // auto match hair color or natural dark
  hairTexture: '一般直髮',     // Salon card note
  fadeHeight: '中漸層 Mid Fade（#1–#2）', // Male salon card note
  stylingPref: '好整理自然吹乾', // Female salon card note
  compareMode: 'off',        // 'off' | 'split'
  splitPos: 0.5,
};
