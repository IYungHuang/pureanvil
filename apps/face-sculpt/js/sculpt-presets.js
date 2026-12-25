/**
 * PureAnvil Free Face Sculpt Simulator — Nurse-Reviewed Presets & Sliders
 * Zero medical brand names, zero dosage claims, natural clinic-safe caps.
 */

export const SCULPT_TABS = [
  { id: 'presets', label: '範本' },
  { id: 'contour', label: '輪廓' },
  { id: 'eyes', label: '眼周' },
  { id: 'nose', label: '鼻型' },
  { id: 'lower', label: '中下臉' },
];

export const SCULPT_SLIDERS = [
  // 輪廓線條 (4)
  { id: 'jawSlim', group: 'contour', label: '咀嚼肌柔化', min: 0, max: 100, default: 0, hint: '柔和下顎兩側線條' },
  { id: 'jowlLift', group: 'contour', label: '嘴邊肉／下顎線拉提', min: 0, max: 100, default: 0, hint: '輕微向上收緊輪廓' },
  { id: 'chinRatio', group: 'contour', label: '下巴比例微調', min: -100, max: 100, default: 0, hint: '左短圓 ↔ 右延伸微尖', bipolar: true },
  { id: 'templeSmooth', group: 'contour', label: '太陽穴／外輪廓順修', min: 0, max: 100, default: 0, hint: '流暢鵝蛋外輪廓' },

  // 眼周眼神 (5)
  { id: 'tearTrough', group: 'eyes', label: '淚溝疲憊感淡化', min: 0, max: 100, default: 0, hint: '柔化眼下暗影凹陷' },
  { id: 'doubleEyelid', group: 'eyes', label: '自然雙眼皮摺', min: 0, max: 100, default: 0, hint: '光學模擬自然開扇摺' },
  { id: 'eyeOpen', group: 'eyes', label: '眼神明亮（眼裂微開）', min: 0, max: 100, default: 0, hint: '輕微提神不誇張放大' },
  { id: 'eyeTilt', group: 'eyes', label: '眼尾弧度', min: -100, max: 100, default: 0, hint: '左柔和 ↔ 右微揚', bipolar: true },
  { id: 'browLift', group: 'eyes', label: '眉眼輕提拉', min: 0, max: 100, default: 0, hint: '緩解輕微眉壓眼感' },

  // 鼻型立體 (3)
  { id: 'noseWing', group: 'nose', label: '鼻翼微收', min: 0, max: 100, default: 0, hint: '內收兩側寬度' },
  { id: 'noseBridge', group: 'nose', label: '鼻樑立體感', min: 0, max: 100, default: 0, hint: '光影立體收斂' },
  { id: 'noseTip', group: 'nose', label: '鼻頭微精緻', min: 0, max: 100, default: 0, hint: '柔和集中微翹' },

  // 中下臉與唇 (3)
  { id: 'nasolabial', group: 'lower', label: '法令紋淡化', min: 0, max: 100, default: 0, hint: '提亮柔化陰影線' },
  { id: 'smileLift', group: 'lower', label: '微笑嘴角', min: 0, max: 100, default: 0, hint: '輕微上揚更親和' },
  { id: 'lipPlump', group: 'lower', label: '唇形豐潤／微翹', min: 0, max: 100, default: 0, hint: '視覺縮短中庭比例' },
];

export const SLIDER_BY_ID = Object.fromEntries(SCULPT_SLIDERS.map((s) => [s.id, s]));

export function emptyParams() {
  const out = {};
  for (const s of SCULPT_SLIDERS) out[s.id] = s.default;
  return out;
}

export const SCULPT_PRESETS = [
  {
    id: 'naturalGlow',
    name: '媽生感微調',
    sub: '看不出哪裡動過',
    tag: '推薦起點',
    params: {
      ...emptyParams(),
      tearTrough: 46,
      jowlLift: 36,
      jawSlim: 32,
      doubleEyelid: 38,
      nasolabial: 36,
      noseBridge: 28,
    },
  },
  {
    id: 'koreanContour',
    name: '韓系柔順輪廓',
    sub: '流暢鵝蛋線條',
    tag: '精緻氣質',
    params: {
      ...emptyParams(),
      jawSlim: 56,
      jowlLift: 46,
      templeSmooth: 48,
      chinRatio: 38,
      eyeOpen: 32,
      tearTrough: 42,
      smileLift: 34,
    },
  },
  {
    id: 'photogenicBone',
    name: '上鏡立體骨相',
    sub: '俐落五官與下顎',
    tag: '男女通用',
    params: {
      ...emptyParams(),
      noseBridge: 58,
      noseWing: 46,
      noseTip: 42,
      jowlLift: 50,
      jawSlim: 42,
      chinRatio: 36,
      browLift: 36,
      eyeTilt: 32,
    },
  },
  {
    id: 'youthfulFresh',
    name: '減齡好氣色',
    sub: '像睡飽 10 小時',
    tag: '30+ 最愛',
    params: {
      ...emptyParams(),
      tearTrough: 60,
      nasolabial: 56,
      templeSmooth: 46,
      jowlLift: 40,
      smileLift: 42,
      lipPlump: 36,
      eyeOpen: 30,
    },
  },
];

export const STYLE_PREFS = [
  '自然媽生感（怕被發現）',
  '希望保留個人特色',
  '偏好看起來有精神',
  '上鏡立體精緻',
];

export function getPresetById(id) {
  return SCULPT_PRESETS.find((p) => p.id === id) || SCULPT_PRESETS[0];
}

export function getEffectiveParams(params, master = 1) {
  const out = {};
  for (const s of SCULPT_SLIDERS) {
    out[s.id] = Math.round((params[s.id] ?? 0) * master);
  }
  return out;
}

export function getSeverityLabel(absVal) {
  if (absVal <= 45) return '輕微';
  if (absVal <= 75) return '適中';
  return '明顯';
}

export function getTierClass(absVal) {
  if (absVal === 0) return 'tier-zero';
  if (absVal <= 45) return 'tier-safe';
  if (absVal <= 75) return 'tier-mod';
  return 'tier-high';
}

/**
 * Returns top 3 adjusted concerns ordered by magnitude for the Consultation Card.
 */
export function getTopConcerns(params, master = 1) {
  const eff = getEffectiveParams(params, master);
  return SCULPT_SLIDERS
    .map((s) => {
      const val = eff[s.id] ?? 0;
      const abs = Math.abs(val);
      return { id: s.id, label: s.label, val, abs, level: getSeverityLabel(abs) };
    })
    .filter((item) => item.abs >= 8)
    .sort((a, b) => b.abs - a.abs)
    .slice(0, 3);
}

/**
 * Nurse-approved guardrails: warn gently when any slider > 75% OR >= 4 sliders > 60%.
 */
export function evaluateGuardrails(params, master = 1) {
  const eff = getEffectiveParams(params, master);
  let maxAbs = 0;
  let highCount = 0;
  for (const s of SCULPT_SLIDERS) {
    const abs = Math.abs(eff[s.id] ?? 0);
    if (abs > maxAbs) maxAbs = abs;
    if (abs > 60) highCount++;
  }
  if (maxAbs > 75) {
    return {
      level: 'high',
      text: '調整幅度較明顯，實際臉型受骨骼與組織條件限制，建議以 30%–50% 作為輕醫美溝通參考。',
    };
  }
  if (highCount >= 4) {
    return {
      level: 'multi',
      text: '已同時微調多處部位，面診建議先鎖定 1–2 個最在意的重點，溝通更精準。',
    };
  }
  return null;
}
