/**
 * PureAnvil Makeup AR Studio v2.0 — Presets, Categories & Mix-and-Match Palette
 * 12 curated styles across 3 categories (Star Looks / Daily / Editorial Play)
 * + 10 counter-grade lipstick shades + technique override options.
 */

export const PRESET_CATEGORIES = [
  { id: 'star', label: '明星款妝造' },
  { id: 'daily', label: '日常顯白' },
  { id: 'editorial', label: '氛圍玩妝' },
];

export const FOUNDATION_SHADES = [
  { id: 'natural', name: '原生透肌', short: '原生', hex: '#F3DFD0', desc: '保留原膚色、僅均勻柔焦' },
  { id: 'porcelain17C', name: '#17C 冷調瓷白', short: '#17C', hex: '#FCE7E3', desc: '微粉冷白提亮' },
  { id: 'ivory21N', name: '#21N 自然象牙', short: '#21N', hex: '#F6E2D4', desc: '台灣最通用顯白' },
  { id: 'warm21W', name: '#21W 暖調米白', short: '#21W', hex: '#F2DBBF', desc: '黃一白自然融合' },
  { id: 'olive23O', name: '#23O 橄欖自然', short: '#23O', hex: '#E7D9BF', desc: '中和泛紅不發灰' },
  { id: 'sand25W', name: '#25W 健康暖沙', short: '#25W', hex: '#DBB998', desc: '陽光小麥／輕歐美' },
  { id: 'lavenderToneUp', name: '校色紫提亮乳', short: '校色紫', hex: '#EFE3FA', desc: '去蠟黃暗沉透亮' },
];

export const FOUNDATION_FINISHES = [
  { id: 'dewy', label: '水光奶油肌' },
  { id: 'satin', label: '微霧緞光肌' },
  { id: 'matte', label: '柔霧控油肌' },
];

export const BROW_STYLES = [
  { id: 'softMist', label: '柔霧眉' },
  { id: 'feathered', label: '野生毛流' },
  { id: 'archedBold', label: '港風挑眉' },
];

export const BROW_SHADES = [
  { id: 'charcoal', name: '自然炭灰', short: '炭灰', color: '#2F2C2D' },
  { id: 'coolDarkBrown', name: '冷調深棕', short: '深棕', color: '#3F3431' },
  { id: 'warmTea', name: '暖茶棕', short: '茶棕', color: '#5A443B' },
  { id: 'caramelBrown', name: '焦糖棕', short: '焦糖', color: '#6E4C38' },
  { id: 'ashBlonde', name: '亞麻淺棕', short: '亞麻', color: '#7D6857' },
  { id: 'redBrown', name: '紅棕栗色', short: '紅棕', color: '#5B342E' },
];

export const LIP_SHADES = [
  { id: 'whitePeach', name: '白桃烏龍', short: '白桃', color: '#C8746D', outerColor: '#DF9A92', linerColor: '#9E554F' },
  { id: 'bunnyPink', name: '兔舌嫩粉', short: '兔舌', color: '#DD6386', outerColor: '#F2A0B8', linerColor: '#A84262' },
  { id: 'smokedRose', name: '煙燻玫瑰', short: '玫瑰', color: '#B15E66', outerColor: '#CE868C', linerColor: '#843E46' },
  { id: 'cinnamon', name: '肉桂奶茶', short: '肉桂', color: '#A65B43', outerColor: '#C7846C', linerColor: '#7A3C29' },
  { id: 'tomato', name: '爛番茄紅', short: '爛番茄', color: '#C83E2B', outerColor: '#E37360', linerColor: '#96271A' },
  { id: 'hkRed', name: '正宮復古紅', short: '復古紅', color: '#B51F29', outerColor: '#D14A52', linerColor: '#80121B' },
  { id: 'coolBerry', name: '冷調甜莓果', short: '甜莓果', color: '#B83358', outerColor: '#DE7B96', linerColor: '#851E3C' },
  { id: 'caramelBrick', name: '焦糖磚橘', short: '磚橘', color: '#C95932', outerColor: '#E38862', linerColor: '#943B1D' },
  { id: 'taroMauve', name: '紫芋薔薇', short: '紫芋', color: '#964E74', outerColor: '#BF83A2', linerColor: '#692E4F' },
  { id: 'merlot', name: '黑櫻桃酒紅', short: '黑櫻桃', color: '#6E1F2E', outerColor: '#9E4758', linerColor: '#4A111D' },
];

export const EYELINER_STYLES = [
  { id: 'tightline', label: '內眼線' },
  { id: 'puppy', label: '狗狗下垂' },
  { id: 'catFox', label: '狐系貓眼' },
  { id: 'colored', label: '彩色眼線' },
];

export const LASH_STYLES = [
  { id: 'natural', label: '原生纖長' },
  { id: 'idolCluster', label: '女團太陽花' },
  { id: 'foxWing', label: '狐系濃睫' },
];

export const LIP_FINISHES = [
  { id: 'sheer', label: '清透潤唇' },
  { id: 'glass', label: '糖葫蘆水光' },
  { id: 'ombre', label: '花瓣咬唇' },
  { id: 'velvet', label: '絲絨柔霧' },
  { id: 'plumpLine', label: '微豐唇線' },
];

export const BLUSH_STYLES = [
  { id: 'apple', label: '蘋果肌' },
  { id: 'midUnderEye', label: '韓系眼下' },
  { id: 'igari', label: '日系微醺' },
  { id: 'sunburn', label: 'W型曬傷' },
  { id: 'draping', label: 'C字拉提' },
  { id: 'sculpted', label: '斜掃修容' },
];

export const MAKEUP_PRESETS = [
  // ==================== 頁籤 1：明星款妝造 (6) ====================
  {
    id: 'idolBunny',
    category: 'star',
    name: '女團兔舌碎鑽妝',
    sub: 'Idol Bunny Glow',
    scene: '韓系 C 位・約會封神',
    swatches: ['#E26A8D', '#F6B2C6', '#FFF0F5'],
    base: { shadeId: 'ivory21N', finish: 'dewy', smooth: 0.28, brighten: 0.14, toneTint: '#FFF5F8', toneAlpha: 0.1, highlightAlpha: 0.34 },
    contour: { color: '#9C8078', alpha: 0.1, noseAlpha: 0.13 },
    blush: { style: 'midUnderEye', color: '#F49CB5', alpha: 0.38, softLightAlpha: 0.26, radiusScale: 0.16, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'wash',
      coolSafe: false,
      baseColor: '#EBB7C5',
      baseAlpha: 0.38,
      creaseColor: '#BA7488',
      creaseAlpha: 0.32,
      lowerAlpha: 0.22,
      aegyoSal: 0.62,
      aegyoShadow: 0.3,
      shimmer: {
        enabled: true,
        preset: 'silverPink',
        glowColor: '#FFE8F2',
        sparkleColor: '#FFFFFF',
        alpha: 0.78,
        density: 18,
        innerCornerAlpha: 0.62,
        aegyoGlitter: 0.72,
      },
      lowerDrop: { strength: 0.22, color: '#6E5058', innerGlow: 0.24 },
    },
    eyeliner: { style: 'tightline', color: '#3B262B', alpha: 0.62, widthScale: 0.012, wingScale: 0.02, softness: 1.35, innerFlick: false },
    lashes: { style: 'idolCluster', color: '#201618', alpha: 0.72, lengthScale: 0.036, outerBoost: 1.15, density: 8, lowerLashes: true },
    brows: { style: 'softMist', color: '#5A4843', alpha: 0.26 },
    lip: {
      finish: 'glass',
      color: '#DD6386',
      outerColor: '#F2A0B8',
      linerColor: '#A84262',
      multiplyAlpha: 0.62,
      softLightAlpha: 0.4,
      glossAlpha: 0.84,
    },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#B98B63', midColor: '#8A603E', rimColor: '#3A261B', alpha: 0.7, radiusScale: 1.06 },
  },
  {
    id: 'catStage',
    category: 'star',
    name: '冷豔貓系舞台妝',
    sub: 'Cool Cat Stage',
    scene: '高冷人間貓・派對門面',
    swatches: ['#9F5D66', '#8C868A', '#3E3538'],
    base: { shadeId: 'porcelain17C', finish: 'matte', smooth: 0.28, brighten: 0.11, toneTint: '#F8F4F5', toneAlpha: 0.08, highlightAlpha: 0.24 },
    contour: { color: '#786A6B', alpha: 0.26, noseAlpha: 0.24 },
    blush: { style: 'sculpted', color: '#BA8589', alpha: 0.28, softLightAlpha: 0.16, radiusScale: 0.155, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'smokey',
      coolSafe: true,
      baseColor: '#B8AEB2',
      baseAlpha: 0.42,
      creaseColor: '#483E43',
      creaseAlpha: 0.56,
      lowerAlpha: 0.36,
      aegyoSal: 0.16,
      aegyoShadow: 0.1,
      shimmer: {
        enabled: true,
        preset: 'champagne',
        glowColor: '#F2E9E4',
        sparkleColor: '#FFFFFF',
        alpha: 0.42,
        density: 9,
        innerCornerAlpha: 0.46,
        aegyoGlitter: 0.22,
      },
      lowerDrop: { strength: 0.65, color: '#4E4246', innerGlow: 0.32 },
    },
    eyeliner: { style: 'catFox', color: '#1A1618', alpha: 0.86, widthScale: 0.015, wingScale: 0.052, softness: 0.85, innerFlick: true },
    lashes: { style: 'foxWing', color: '#171314', alpha: 0.84, lengthScale: 0.038, outerBoost: 1.75, density: 18, lowerLashes: true },
    brows: { style: 'archedBold', color: '#332C2D', alpha: 0.42 },
    lip: {
      finish: 'velvet',
      color: '#A3626A',
      outerColor: '#BF8A90',
      linerColor: '#723F46',
      multiplyAlpha: 0.62,
      softLightAlpha: 0.32,
      glossAlpha: 0.12,
    },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#7E8E9B', midColor: '#505E69', rimColor: '#21262B', alpha: 0.72, radiusScale: 1.03 },
  },
  {
    id: 'hkBeauty',
    category: 'star',
    name: '港風復古大美人',
    sub: '90s HK Cinema',
    scene: '電影感女主・復古寫真',
    swatches: ['#B51F29', '#C8947D', '#322420'],
    base: { shadeId: 'warm21W', finish: 'matte', smooth: 0.24, brighten: 0.08, toneTint: '#FBF2EA', toneAlpha: 0.08, highlightAlpha: 0.18 },
    contour: { color: '#7D5C4C', alpha: 0.28, noseAlpha: 0.26 },
    blush: { style: 'sculpted', color: '#B87866', alpha: 0.26, softLightAlpha: 0.14, radiusScale: 0.155, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'wash',
      coolSafe: false,
      baseColor: '#C9A18B',
      baseAlpha: 0.38,
      creaseColor: '#6D4838',
      creaseAlpha: 0.44,
      lowerAlpha: 0.26,
      aegyoSal: 0.08,
      aegyoShadow: 0,
      shimmer: { enabled: false, preset: 'champagne', glowColor: '#FFF2DC', sparkleColor: '#FFFFFF', alpha: 0.28, density: 8, innerCornerAlpha: 0.2, aegyoGlitter: 0 },
      lowerDrop: { strength: 0, color: '#5D4034', innerGlow: 0.2 },
    },
    eyeliner: { style: 'smokedFlat', color: '#191211', alpha: 0.78, widthScale: 0.015, wingScale: 0.032, softness: 1.35, innerFlick: false },
    lashes: { style: 'natural', color: '#171110', alpha: 0.8, lengthScale: 0.032, outerBoost: 1.25, density: 15, lowerLashes: false },
    brows: { style: 'archedBold', color: '#241B18', alpha: 0.54 },
    lip: {
      finish: 'velvet',
      color: '#B51F29',
      outerColor: '#CF3E46',
      linerColor: '#80121B',
      multiplyAlpha: 0.74,
      softLightAlpha: 0.38,
      glossAlpha: 0.16,
    },
    accents: { mole: true, freckles: false, gems: false },
    lens: { color: '#61483B', midColor: '#3E2D24', rimColor: '#1E1510', alpha: 0.48, radiusScale: 1.0 },
  },
  {
    id: 'cutModel',
    category: 'star',
    name: '輕歐美截斷名模妝',
    sub: 'Cut-Crease Model',
    scene: '立體骨相・拍照超顯瘦',
    swatches: ['#9C533D', '#E8C3A4', '#6E442C'],
    base: { shadeId: 'sand25W', finish: 'satin', smooth: 0.26, brighten: 0.07, toneTint: '#F8E9DB', toneAlpha: 0.08, highlightAlpha: 0.28 },
    contour: { color: '#704A34', alpha: 0.34, noseAlpha: 0.34 },
    blush: { style: 'draping', color: '#C77354', alpha: 0.36, softLightAlpha: 0.2, radiusScale: 0.16, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'cutCrease',
      coolSafe: false,
      baseColor: '#C99068',
      cutColor: '#F5E1CB',
      baseAlpha: 0.44,
      creaseColor: '#693A22',
      creaseAlpha: 0.56,
      lowerAlpha: 0.3,
      aegyoSal: 0.18,
      aegyoShadow: 0.08,
      shimmer: {
        enabled: true,
        preset: 'champagne',
        glowColor: '#FFEAC7',
        sparkleColor: '#FFFDF5',
        alpha: 0.68,
        density: 14,
        innerCornerAlpha: 0.58,
        aegyoGlitter: 0.32,
      },
      lowerDrop: { strength: 0.3, color: '#694028', innerGlow: 0.24 },
    },
    eyeliner: { style: 'catFox', color: '#231712', alpha: 0.84, widthScale: 0.014, wingScale: 0.048, softness: 0.9, innerFlick: true },
    lashes: { style: 'foxWing', color: '#1A110E', alpha: 0.84, lengthScale: 0.039, outerBoost: 1.72, density: 18, lowerLashes: true },
    brows: { style: 'feathered', color: '#38251B', alpha: 0.44 },
    lip: {
      finish: 'plumpLine',
      color: '#A35842',
      outerColor: '#BE7860',
      linerColor: '#6B3123',
      multiplyAlpha: 0.62,
      softLightAlpha: 0.32,
      glossAlpha: 0.3,
    },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#BA925C', midColor: '#846338', rimColor: '#362413', alpha: 0.72, radiusScale: 1.04 },
  },
  {
    id: 'jpEthereal',
    category: 'star',
    name: '日雜空靈透明妝',
    sub: 'Ethereal Muse',
    scene: '微醺純欲・咖啡廳街拍',
    swatches: ['#D4665A', '#F19888', '#FFEAD8'],
    base: { shadeId: 'ivory21N', finish: 'dewy', smooth: 0.24, brighten: 0.12, toneTint: '#FFF6EE', toneAlpha: 0.1, highlightAlpha: 0.26 },
    contour: { color: '#A17F6E', alpha: 0.07, noseAlpha: 0.08 },
    blush: { style: 'igari', color: '#EE7A70', alpha: 0.42, softLightAlpha: 0.32, radiusScale: 0.175, bridgeFlush: 0.3 },
    eyeshadow: {
      mode: 'wash',
      coolSafe: false,
      baseColor: '#EEBBA4',
      baseAlpha: 0.36,
      creaseColor: '#C2725F',
      creaseAlpha: 0.32,
      lowerAlpha: 0.28,
      aegyoSal: 0.42,
      aegyoShadow: 0.2,
      shimmer: {
        enabled: true,
        preset: 'roseGold',
        glowColor: '#FFF0E4',
        sparkleColor: '#FFFBF7',
        alpha: 0.66,
        density: 15,
        innerCornerAlpha: 0.52,
        aegyoGlitter: 0.56,
      },
      lowerDrop: { strength: 0.45, color: '#8A5648', innerGlow: 0.28 },
    },
    eyeliner: { style: 'puppy', color: '#4F3227', alpha: 0.58, widthScale: 0.011, wingScale: 0.028, softness: 1.35, innerFlick: false },
    lashes: { style: 'idolCluster', color: '#332018', alpha: 0.58, lengthScale: 0.03, outerBoost: 1.1, density: 7, lowerLashes: true },
    brows: { style: 'softMist', color: '#6E4F40', alpha: 0.24 },
    lip: {
      finish: 'glass',
      color: '#D4665A',
      outerColor: '#EC988A',
      linerColor: '#9E4239',
      multiplyAlpha: 0.56,
      softLightAlpha: 0.38,
      glossAlpha: 0.78,
    },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#B98E58', midColor: '#866035', rimColor: '#402B17', alpha: 0.66, radiusScale: 1.03 },
  },
  {
    id: 'y2kIce',
    category: 'star',
    name: 'Y2K 冰藍打歌舞台妝',
    sub: 'Y2K Cyber Idol',
    scene: '女團舞台・派對吸睛王',
    swatches: ['#C86892', '#8EC8F2', '#E6F5FF'],
    base: { shadeId: 'lavenderToneUp', finish: 'dewy', smooth: 0.28, brighten: 0.14, toneTint: '#F5FAFF', toneAlpha: 0.1, highlightAlpha: 0.36 },
    contour: { color: '#7C7A88', alpha: 0.16, noseAlpha: 0.18 },
    blush: { style: 'draping', color: '#E68BB2', alpha: 0.36, softLightAlpha: 0.26, radiusScale: 0.16, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'dualTone',
      coolSafe: true, // MUST use soft-light + pastel veil to stay crisp ice-blue on Asian skin
      baseColor: '#8FC8F2',
      secondColor: '#527BB0',
      baseAlpha: 0.56,
      creaseColor: '#486694',
      creaseAlpha: 0.42,
      lowerAlpha: 0.3,
      aegyoSal: 0.58,
      aegyoShadow: 0.22,
      shimmer: {
        enabled: true,
        preset: 'mermaidBlue',
        glowColor: '#EBF8FF',
        sparkleColor: '#FFFFFF',
        alpha: 0.9,
        density: 22,
        innerCornerAlpha: 0.76,
        aegyoGlitter: 0.85,
      },
      lowerDrop: { strength: 0.35, color: '#465874', innerGlow: 0.32 },
    },
    eyeliner: { style: 'colored', color: '#253348', alpha: 0.78, widthScale: 0.014, wingScale: 0.044, softness: 1.0, innerFlick: true },
    lashes: { style: 'idolCluster', color: '#1B1E28', alpha: 0.8, lengthScale: 0.039, outerBoost: 1.32, density: 8, lowerLashes: true },
    brows: { style: 'feathered', color: '#464148', alpha: 0.3 },
    lip: {
      finish: 'glass',
      color: '#C6658E',
      outerColor: '#E8A0BF',
      linerColor: '#8F3F63',
      multiplyAlpha: 0.62,
      softLightAlpha: 0.42,
      glossAlpha: 0.86,
    },
    accents: { mole: false, freckles: false, gems: true },
    lens: { color: '#7AB2DE', midColor: '#487AA3', rimColor: '#1E2D3D', alpha: 0.78, radiusScale: 1.06 },
  },

  // ==================== 頁籤 2：日常顯白 (3) ====================
  {
    id: 'bare',
    category: 'daily',
    name: '偽素顏白開水',
    sub: 'Clear Water',
    scene: '上班日常・視訊零破綻',
    swatches: ['#C87B74', '#E5B2AA', '#DFB6A2'],
    base: { shadeId: 'natural', finish: 'satin', smooth: 0.24, brighten: 0.1, toneTint: '#FFF5EE', toneAlpha: 0.08, highlightAlpha: 0.22 },
    contour: { color: '#9C7E6E', alpha: 0.09, noseAlpha: 0.09 },
    blush: { style: 'apple', color: '#E69A92', alpha: 0.3, softLightAlpha: 0.18, radiusScale: 0.155, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'wash',
      coolSafe: false,
      baseColor: '#DFB6A2',
      baseAlpha: 0.3,
      creaseColor: '#AC8372',
      creaseAlpha: 0.22,
      lowerAlpha: 0.14,
      aegyoSal: 0.22,
      aegyoShadow: 0.12,
      shimmer: { enabled: false, preset: 'champagne', glowColor: '#FFF4E8', sparkleColor: '#FFFFFF', alpha: 0.3, density: 8, innerCornerAlpha: 0.2, aegyoGlitter: 0.2 },
      lowerDrop: { strength: 0, color: '#8A6B5E', innerGlow: 0.15 },
    },
    eyeliner: { style: 'tightline', color: '#46322B', alpha: 0.54, widthScale: 0.011, wingScale: 0.012, softness: 1.25, innerFlick: false },
    lashes: { style: 'natural', color: '#2A1E1B', alpha: 0.44, lengthScale: 0.023, outerBoost: 1.15, density: 11, lowerLashes: false },
    brows: { style: 'softMist', color: '#5A443B', alpha: 0.24 },
    lip: { finish: 'sheer', color: '#C8746D', outerColor: '#DF9A92', linerColor: '#9E554F', multiplyAlpha: 0.46, softLightAlpha: 0.28, glossAlpha: 0.42 },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#A57B5A', midColor: '#7B5A42', rimColor: '#3A281E', alpha: 0.52, radiusScale: 1.0 },
  },
  {
    id: 'rose',
    category: 'daily',
    name: '溫柔乾燥玫瑰',
    sub: 'Muted Rose',
    scene: '黃皮顯白安全牌',
    swatches: ['#B15E66', '#D8A2A6', '#A1787B'],
    base: { shadeId: 'ivory21N', finish: 'satin', smooth: 0.25, brighten: 0.1, toneTint: '#FCF2F0', toneAlpha: 0.08, highlightAlpha: 0.18 },
    contour: { color: '#94746E', alpha: 0.14, noseAlpha: 0.13 },
    blush: { style: 'apple', color: '#CE8C92', alpha: 0.32, softLightAlpha: 0.18, radiusScale: 0.155, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'wash',
      coolSafe: false,
      baseColor: '#D9B1B3',
      baseAlpha: 0.3,
      creaseColor: '#99676F',
      creaseAlpha: 0.28,
      lowerAlpha: 0.22,
      aegyoSal: 0.24,
      aegyoShadow: 0.12,
      shimmer: { enabled: true, preset: 'roseGold', glowColor: '#FCE9E4', sparkleColor: '#FFFFFF', alpha: 0.36, density: 8, innerCornerAlpha: 0.3, aegyoGlitter: 0.34 },
      lowerDrop: { strength: 0, color: '#7D585E', innerGlow: 0.16 },
    },
    eyeliner: { style: 'smokedFlat', color: '#422C30', alpha: 0.52, widthScale: 0.01, wingScale: 0.018, softness: 1.45, innerFlick: false },
    lashes: { style: 'natural', color: '#2B1D1F', alpha: 0.52, lengthScale: 0.026, outerBoost: 1.2, density: 12, lowerLashes: false },
    brows: { style: 'softMist', color: '#5B4546', alpha: 0.24 },
    lip: { finish: 'velvet', color: '#B15E66', outerColor: '#CE868C', linerColor: '#843E46', multiplyAlpha: 0.58, softLightAlpha: 0.34, glossAlpha: 0.2 },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#987570', midColor: '#6E514E', rimColor: '#312323', alpha: 0.58, radiusScale: 1.02 },
  },
  {
    id: 'olivetea',
    category: 'daily',
    name: '高智感橄欖茶棕',
    sub: 'Quiet Luxury',
    scene: '靜奢提案・橄欖皮本命',
    swatches: ['#9B6A58', '#C6A992', '#7E725E'],
    base: { shadeId: 'olive23O', finish: 'matte', smooth: 0.26, brighten: 0.08, toneTint: '#F7F3EC', toneAlpha: 0.08, highlightAlpha: 0.2 },
    contour: { color: '#7D6E5D', alpha: 0.24, noseAlpha: 0.22 },
    blush: { style: 'sculpted', color: '#C28F7A', alpha: 0.3, softLightAlpha: 0.16, radiusScale: 0.155, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'cutCrease',
      coolSafe: false,
      baseColor: '#C7B7A2',
      cutColor: '#EAE0D2',
      baseAlpha: 0.34,
      creaseColor: '#776956',
      creaseAlpha: 0.4,
      lowerAlpha: 0.22,
      aegyoSal: 0.12,
      aegyoShadow: 0.06,
      shimmer: { enabled: false, preset: 'champagne', glowColor: '#F3ECE0', sparkleColor: '#FFFFFF', alpha: 0.25, density: 6, innerCornerAlpha: 0.2, aegyoGlitter: 0 },
      lowerDrop: { strength: 0, color: '#615545', innerGlow: 0.15 },
    },
    eyeliner: { style: 'smokedFlat', color: '#322B24', alpha: 0.62, widthScale: 0.012, wingScale: 0.028, softness: 1.5, innerFlick: false },
    lashes: { style: 'natural', color: '#241F1A', alpha: 0.58, lengthScale: 0.028, outerBoost: 1.28, density: 13, lowerLashes: false },
    brows: { style: 'feathered', color: '#473D32', alpha: 0.36 },
    lip: { finish: 'velvet', color: '#9B6A58', outerColor: '#B58978', linerColor: '#6E4638', multiplyAlpha: 0.6, softLightAlpha: 0.3, glossAlpha: 0.14 },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#8D9473', midColor: '#5F664C', rimColor: '#2B2E22', alpha: 0.68, radiusScale: 1.02 },
  },

  // ==================== 頁籤 3：氛圍玩妝 (3) ====================
  {
    id: 'taro',
    category: 'editorial',
    name: '冷調芋泥紫丁香',
    sub: 'Lilac Taro',
    scene: '去黃仙氣・冷白甜酷',
    swatches: ['#9E5A7B', '#C9A4CE', '#EFE2FA'],
    base: { shadeId: 'lavenderToneUp', finish: 'dewy', smooth: 0.28, brighten: 0.14, toneTint: '#FAF5FF', toneAlpha: 0.11, highlightAlpha: 0.3 },
    contour: { color: '#87768E', alpha: 0.14, noseAlpha: 0.16 },
    blush: { style: 'draping', color: '#C99DD4', alpha: 0.34, softLightAlpha: 0.34, radiusScale: 0.165, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'dualTone',
      coolSafe: true,
      baseColor: '#CCB2DA',
      secondColor: '#825E99',
      baseAlpha: 0.54,
      creaseColor: '#6E4D85',
      creaseAlpha: 0.42,
      lowerAlpha: 0.28,
      aegyoSal: 0.48,
      aegyoShadow: 0.2,
      shimmer: {
        enabled: true,
        preset: 'silverPink',
        glowColor: '#F3E8FF',
        sparkleColor: '#FFFFFF',
        alpha: 0.76,
        density: 18,
        innerCornerAlpha: 0.64,
        aegyoGlitter: 0.7,
      },
      lowerDrop: { strength: 0.25, color: '#644A73', innerGlow: 0.24 },
    },
    eyeliner: { style: 'smokedFlat', color: '#38263E', alpha: 0.64, widthScale: 0.012, wingScale: 0.028, softness: 1.3, innerFlick: false },
    lashes: { style: 'idolCluster', color: '#241B29', alpha: 0.7, lengthScale: 0.035, outerBoost: 1.2, density: 8, lowerLashes: true },
    brows: { style: 'softMist', color: '#534556', alpha: 0.28 },
    lip: { finish: 'ombre', color: '#9E4470', outerColor: '#CA8BA9', linerColor: '#692E4F', multiplyAlpha: 0.64, softLightAlpha: 0.38, glossAlpha: 0.64 },
    accents: { mole: false, freckles: false, gems: false },
    lens: { color: '#8E7FA8', midColor: '#5D4F76', rimColor: '#282035', alpha: 0.72, radiusScale: 1.05 },
  },
  {
    id: 'sunset',
    category: 'editorial',
    name: '落日焦糖曬傷妝',
    sub: 'Sunset Freckles',
    scene: '海邊出遊・音樂祭元氣',
    swatches: ['#C95932', '#EB8E56', '#FFE0A8'],
    base: { shadeId: 'warm21W', finish: 'satin', smooth: 0.22, brighten: 0.08, toneTint: '#FFF1E2', toneAlpha: 0.08, highlightAlpha: 0.28 },
    contour: { color: '#8A5B3E', alpha: 0.16, noseAlpha: 0.16 },
    blush: { style: 'sunburn', color: '#E87042', alpha: 0.42, softLightAlpha: 0.3, radiusScale: 0.165, bridgeFlush: 0.68 },
    eyeshadow: {
      mode: 'dualTone',
      coolSafe: false,
      baseColor: '#ECA66B',
      secondColor: '#B55830',
      baseAlpha: 0.44,
      creaseColor: '#9C4826',
      creaseAlpha: 0.38,
      lowerAlpha: 0.28,
      aegyoSal: 0.32,
      aegyoShadow: 0.14,
      shimmer: {
        enabled: true,
        preset: 'champagne',
        glowColor: '#FFE4B2',
        sparkleColor: '#FFF8E0',
        alpha: 0.72,
        density: 15,
        innerCornerAlpha: 0.56,
        aegyoGlitter: 0.48,
      },
      lowerDrop: { strength: 0.15, color: '#8A482A', innerGlow: 0.18 },
    },
    eyeliner: { style: 'colored', color: '#6E351B', alpha: 0.68, widthScale: 0.012, wingScale: 0.026, softness: 1.35, innerFlick: false },
    lashes: { style: 'idolCluster', color: '#2F1D14', alpha: 0.62, lengthScale: 0.032, outerBoost: 1.18, density: 7, lowerLashes: true },
    brows: { style: 'feathered', color: '#5A3A27', alpha: 0.34 },
    lip: { finish: 'glass', color: '#C95932', outerColor: '#E5885B', linerColor: '#943B1D', multiplyAlpha: 0.62, softLightAlpha: 0.38, glossAlpha: 0.7 },
    accents: { mole: false, freckles: true, gems: false },
    lens: { color: '#C6934B', midColor: '#8E622B', rimColor: '#3E2810', alpha: 0.74, radiusScale: 1.03 },
  },
  {
    id: 'burgundy',
    category: 'editorial',
    name: '酒紅暗黑千金妝',
    sub: 'Velvet Merlot',
    scene: '微醺晚宴・魅惑氣場',
    swatches: ['#6E1F2E', '#9C4959', '#4B212A'],
    base: { shadeId: 'porcelain17C', finish: 'matte', smooth: 0.27, brighten: 0.1, toneTint: '#FAF1F3', toneAlpha: 0.08, highlightAlpha: 0.24 },
    contour: { color: '#74545A', alpha: 0.24, noseAlpha: 0.22 },
    blush: { style: 'draping', color: '#A8586B', alpha: 0.34, softLightAlpha: 0.2, radiusScale: 0.16, bridgeFlush: 0 },
    eyeshadow: {
      mode: 'smokey',
      coolSafe: false,
      baseColor: '#B87883',
      baseAlpha: 0.42,
      creaseColor: '#662333',
      creaseAlpha: 0.52,
      lowerAlpha: 0.38,
      aegyoSal: 0.22,
      aegyoShadow: 0.12,
      shimmer: {
        enabled: true,
        preset: 'roseGold',
        glowColor: '#F7D7D2',
        sparkleColor: '#FFF5F0',
        alpha: 0.62,
        density: 13,
        innerCornerAlpha: 0.5,
        aegyoGlitter: 0.4,
      },
      lowerDrop: { strength: 0.5, color: '#581D2B', innerGlow: 0.26 },
    },
    eyeliner: { style: 'colored', color: '#6A1828', alpha: 0.84, widthScale: 0.014, wingScale: 0.044, softness: 1.0, innerFlick: true },
    lashes: { style: 'foxWing', color: '#211115', alpha: 0.82, lengthScale: 0.036, outerBoost: 1.65, density: 17, lowerLashes: true },
    brows: { style: 'archedBold', color: '#352226', alpha: 0.42 },
    lip: { finish: 'glass', color: '#6E1F2E', outerColor: '#9E4455', linerColor: '#4A111D', multiplyAlpha: 0.72, softLightAlpha: 0.36, glossAlpha: 0.62 },
    accents: { mole: true, freckles: false, gems: false },
    lens: { color: '#94626E', midColor: '#613842', rimColor: '#2B151B', alpha: 0.68, radiusScale: 1.04 },
  },
];

// High-impact 4-grid star showcase
export const DEFAULT_COLLAGE_PRESETS = ['idolBunny', 'catStage', 'hkBeauty', 'y2kIce'];

export function getPresetById(id) {
  return MAKEUP_PRESETS.find((p) => p.id === id) || MAKEUP_PRESETS[0];
}

export function getLipShadeById(id) {
  return LIP_SHADES.find((s) => s.id === id) || null;
}

export function getFoundationShadeById(id) {
  return FOUNDATION_SHADES.find((s) => s.id === id) || null;
}

export function getBrowShadeById(id) {
  return BROW_SHADES.find((s) => s.id === id) || null;
}

export function getPresetsByCategory(catId) {
  return MAKEUP_PRESETS.filter((p) => p.category === catId);
}

/**
 * Pure preset override merger (moved out of rendering engine for clean separation).
 */
export function resolveEffectivePreset(preset, overrides = null) {
  if (!preset || !overrides) return preset;
  const p = {
    ...preset,
    base: { ...preset.base },
    contour: { ...preset.contour },
    blush: { ...preset.blush },
    eyeshadow: {
      ...preset.eyeshadow,
      shimmer: { ...preset.eyeshadow.shimmer },
      lowerDrop: { ...preset.eyeshadow.lowerDrop },
    },
    eyeliner: { ...preset.eyeliner },
    lashes: { ...preset.lashes },
    brows: { ...preset.brows },
    lip: { ...preset.lip },
    accents: { ...preset.accents },
    lens: { ...preset.lens },
  };

  if (overrides.foundationShadeId) p.base.shadeId = overrides.foundationShadeId;
  if (overrides.foundationFinish) p.base.finish = overrides.foundationFinish;

  if (overrides.browStyle) {
    p.brows.style = overrides.browStyle;
    if (overrides.browStyle === 'softMist') {
      p.brows.alpha = Math.max(p.brows.alpha ?? 0, 0.28);
    } else if (overrides.browStyle === 'feathered') {
      p.brows.alpha = Math.max(p.brows.alpha ?? 0, 0.36);
    } else if (overrides.browStyle === 'archedBold') {
      p.brows.alpha = Math.max(p.brows.alpha ?? 0, 0.44);
    }
  }
  if (overrides.browShadeId) {
    const browShade = getBrowShadeById(overrides.browShadeId);
    if (browShade) p.brows.color = browShade.color;
  }

  if (overrides.lipShadeId) {
    const shade = getLipShadeById(overrides.lipShadeId);
    if (shade) {
      p.lip.color = shade.color;
      p.lip.outerColor = shade.outerColor;
      p.lip.linerColor = shade.linerColor;
    }
  }
  if (overrides.lipFinish) {
    p.lip.finish = overrides.lipFinish;
    if (overrides.lipFinish === 'glass') p.lip.glossAlpha = Math.max(p.lip.glossAlpha ?? 0, 0.78);
    else if (overrides.lipFinish === 'velvet') p.lip.glossAlpha = 0.14;
    else if (overrides.lipFinish === 'sheer') p.lip.glossAlpha = 0.44;
    else if (overrides.lipFinish === 'ombre') p.lip.glossAlpha = Math.max(p.lip.glossAlpha ?? 0, 0.56);
    else if (overrides.lipFinish === 'plumpLine') p.lip.glossAlpha = Math.max(p.lip.glossAlpha ?? 0, 0.34);
  }
  if (overrides.blushStyle) {
    p.blush.style = overrides.blushStyle;
    p.blush.bridgeFlush = overrides.blushStyle === 'sunburn'
      ? Math.max(p.blush.bridgeFlush ?? 0, 0.65)
      : overrides.blushStyle === 'igari'
        ? Math.max(p.blush.bridgeFlush ?? 0, 0.28)
        : 0;
  }
  if (overrides.eyelinerStyle) {
    p.eyeliner.style = overrides.eyelinerStyle;
    if (overrides.eyelinerStyle === 'catFox') {
      p.eyeliner.wingScale = Math.max(p.eyeliner.wingScale ?? 0, 0.048);
      p.eyeliner.innerFlick = true;
      p.eyeliner.softness = 1.15;
    } else if (overrides.eyelinerStyle === 'puppy') {
      p.eyeliner.wingScale = Math.max(p.eyeliner.wingScale ?? 0, 0.028);
      p.eyeliner.innerFlick = false;
    } else if (overrides.eyelinerStyle === 'colored') {
      p.eyeliner.color = preset.eyeliner.style === 'colored' ? preset.eyeliner.color : '#6D1D2B';
      p.eyeliner.wingScale = Math.max(p.eyeliner.wingScale ?? 0, 0.036);
    } else if (overrides.eyelinerStyle === 'tightline') {
      p.eyeliner.wingScale = 0.012;
      p.eyeliner.innerFlick = false;
    }
  }
  if (overrides.lashStyle) {
    p.lashes.style = overrides.lashStyle;
    p.lashes.lowerLashes = overrides.lashStyle !== 'natural';
    if (overrides.lashStyle === 'idolCluster') {
      p.lashes.density = 8;
      p.lashes.lengthScale = Math.max(p.lashes.lengthScale ?? 0, 0.034);
      p.lashes.alpha = Math.max(p.lashes.alpha ?? 0, 0.72);
    } else if (overrides.lashStyle === 'foxWing') {
      p.lashes.density = 17;
      p.lashes.outerBoost = Math.max(p.lashes.outerBoost ?? 0, 1.7);
      p.lashes.alpha = Math.max(p.lashes.alpha ?? 0, 0.8);
    }
  }
  if (typeof overrides.forceShimmer === 'boolean') {
    p.eyeshadow.shimmer.enabled = overrides.forceShimmer;
    if (overrides.forceShimmer && (p.eyeshadow.shimmer.alpha ?? 0) < 0.5) {
      p.eyeshadow.shimmer.alpha = 0.72;
      p.eyeshadow.shimmer.density = Math.max(p.eyeshadow.shimmer.density ?? 0, 16);
      p.eyeshadow.shimmer.innerCornerAlpha = Math.max(p.eyeshadow.shimmer.innerCornerAlpha ?? 0, 0.56);
      p.eyeshadow.shimmer.aegyoGlitter = Math.max(p.eyeshadow.shimmer.aegyoGlitter ?? 0, 0.62);
    }
  }
  if (typeof overrides.forceLowerDrop === 'boolean') {
    p.eyeshadow.lowerDrop.strength = overrides.forceLowerDrop
      ? Math.max(p.eyeshadow.lowerDrop.strength ?? 0, 0.55)
      : 0;
  }
  if (typeof overrides.mole === 'boolean') p.accents.mole = overrides.mole;
  if (typeof overrides.freckles === 'boolean') p.accents.freckles = overrides.freckles;
  if (typeof overrides.gems === 'boolean') p.accents.gems = overrides.gems;

  return p;
}
