/**
 * Facial Anthropometric Proportion Analyzer ("三庭五眼" & Side Profile E-Line)
 * Computes roll-compensated facial ratios from MediaPipe 478 landmarks (+ optional side profile)
 * and derives gentle, evidence-based, identity-preserving aesthetic presets (zero medical diagnosis).
 */

import { emptyParams } from './sculpt-presets.js?v=19';

function clampInt(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Analyze key neoclassical & East Asian aesthetic facial proportions on the detected face.
 * Landmarks used:
 *  - Mid-third: Glabella (lm[8]) -> Subnasale (lm[2])
 *  - Lower-third: Subnasale (lm[2]) -> Menton (lm[152])
 *  - Intercanthal width (1-eye reference): Inner canthi (lm[133] <-> lm[362])
 *  - Outer alar width: Alar rims (lm[48] <-> lm[278])
 *  - Bizygomatic cheekbone width: (lm[234] <-> lm[454])
 *  - Bigonial lower-jaw width: Mandibular angles (lm[172] <-> lm[397])
 *  - Bitemporal width: Temples (lm[162] <-> lm[389])
 */
export function analyzeFacialProportions(landmarks, width = 768, height = 1024, sideLandmarks = null, sideW = 768, sideH = 1024) {
  if (!landmarks || landmarks.length < 468) return null;

  const P = (i) => ({ x: landmarks[i].x * width, y: landmarks[i].y * height });
  const glabella = P(8);
  const subnasale = P(2);
  const menton = P(152);

  // Orthonormal roll-compensated face axes (up: menton -> glabella, right: perpendicular)
  let ux = glabella.x - menton.x;
  let uy = glabella.y - menton.y;
  const uLen = Math.hypot(ux, uy) || 1;
  ux /= uLen;
  uy /= uLen;
  const rx = -uy;
  const ry = ux;

  const spanAlong = (a, b, ax, ay) => Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay);

  const midThirdPx = Math.max(1, spanAlong(subnasale, glabella, ux, uy));
  const lowerThirdPx = Math.max(1, spanAlong(menton, subnasale, ux, uy));
  const lowerMidRatio = lowerThirdPx / midThirdPx; // Reference: 0.95 – 1.05

  const intercanthalPx = Math.max(1, spanAlong(P(133), P(362), rx, ry));
  const alarWidthPx = spanAlong(P(48), P(278), rx, ry);
  const alarEyeRatio = alarWidthPx / intercanthalPx; // Reference: 0.96 – 1.06

  const cheekWidthPx = Math.max(1, spanAlong(P(234), P(454), rx, ry));
  const jawWidthPx = spanAlong(P(172), P(397), rx, ry);
  const jawCheekRatio = jawWidthPx / cheekWidthPx; // Reference: 0.73 – 0.79

  const templeWidthPx = spanAlong(P(162), P(389), rx, ry);
  const templeCheekRatio = templeWidthPx / cheekWidthPx; // Reference: 0.95 – 1.01

  // Nasal dorsum projection (uses real side-profile geometry when sideLandmarks is provided,
  // otherwise estimates conservatively from MediaPipe frontal relative Z)
  let bridgeProj = 0.62;
  let hasSideDepth = false;
  if (sideLandmarks && sideLandmarks.length >= 468) {
    const SP = (i) => ({ x: sideLandmarks[i].x * sideW, y: sideLandmarks[i].y * sideH });
    const sEye = {
      x: (SP(133).x + SP(362).x) * 0.5,
      y: (SP(133).y + SP(362).y) * 0.5,
    };
    const sRadix = SP(6);
    const sBridge = SP(197);
    const sFaceH = Math.max(1, Math.hypot(SP(8).x - SP(152).x, SP(8).y - SP(152).y));
    const sideOffset = (Math.hypot(sRadix.x - sEye.x, sRadix.y - sEye.y) + Math.hypot(sBridge.x - sEye.x, sBridge.y - sEye.y)) * 0.5;
    // Check that side view actually has yaw turn (>= ~18 deg)
    const sCheekSpan = Math.abs(SP(234).x - SP(454).x);
    if (sideOffset / sFaceH > 0.045 || sCheekSpan < sFaceH * 0.65) {
      hasSideDepth = true;
      bridgeProj = Math.min(0.95, Math.max(0.35, (sideOffset / sFaceH) * 5.6));
    }
  }
  if (!hasSideDepth) {
    const eyeZ = 0.5 * (landmarks[133].z + landmarks[362].z) * width;
    const bridgeZ = 0.5 * (landmarks[6].z + landmarks[197].z) * width;
    bridgeProj = (eyeZ - bridgeZ) / intercanthalPx; // Frontal reference ~0.58 – 0.66
  }

  // Classify each proportion clearly
  const thirdsState = lowerMidRatio < 0.94 ? 'short' : lowerMidRatio > 1.06 ? 'long' : 'balanced';
  const alarState = alarEyeRatio > 1.06 ? 'wide' : alarEyeRatio < 0.93 ? 'narrow' : 'balanced';
  const jawState = jawCheekRatio > 0.79 ? 'wide' : jawCheekRatio < 0.71 ? 'narrow' : 'balanced';
  const templeState = templeCheekRatio < 0.95 ? 'hollow' : 'balanced';
  const bridgeState = bridgeProj >= 0.64 ? 'high' : bridgeProj < 0.57 ? 'soft' : 'balanced';

  const metrics = [
    {
      id: 'thirds',
      label: '中下庭比',
      value: lowerMidRatio.toFixed(2),
      ideal: '0.95–1.05',
      ok: thirdsState === 'balanced',
      status: thirdsState === 'short' ? '下庭略短' : thirdsState === 'long' ? '下庭偏修長' : '均衡 ✓',
    },
    {
      id: 'alar',
      label: '鼻翼／眼距',
      value: alarEyeRatio.toFixed(2),
      ideal: '0.96–1.06',
      ok: alarState === 'balanced',
      status: alarState === 'wide' ? '鼻翼略寬' : alarState === 'narrow' ? '鼻翼偏窄 ✓' : '合五眼 ✓',
    },
    {
      id: 'jaw',
      label: '下顎／顴寬',
      value: jawCheekRatio.toFixed(2),
      ideal: '0.73–0.79',
      ok: jawState === 'balanced' || jawState === 'narrow',
      status: jawState === 'wide' ? '折角略寬' : '順暢 ✓',
    },
    {
      id: 'bridge',
      label: hasSideDepth ? '山根（側臉實測）' : '山根（正面推估）',
      value: bridgeState === 'high' ? '高挺' : bridgeState === 'soft' ? '柔和' : '適中',
      ideal: '立體適中',
      ok: bridgeState !== 'soft',
      status: bridgeState === 'high' ? '已立體 ✓' : bridgeState === 'soft' ? '可微提立體' : '自然 ✓',
    },
  ];

  // Compute gentle, personalized, identity-preserving recommendations (NEVER touches eyeTilt/doubleEyelid/smileLift/eyeOpen!)
  const recChin =
    thirdsState === 'short'
      ? clampInt((0.96 - lowerMidRatio) * 230, 10, 26)
      : thirdsState === 'long'
        ? -clampInt((lowerMidRatio - 1.05) * 180, 8, 20)
        : 0;

  const recNoseWing = alarState === 'wide' ? clampInt((alarEyeRatio - 1.04) * 210, 10, 28) : 0;
  const recNoseBridge = bridgeState === 'soft' ? clampInt((0.60 - bridgeProj) * 240, 12, 26) : 0;
  const recNoseTip = recNoseWing > 0 || recNoseBridge > 0 ? clampInt(Math.max(recNoseWing, recNoseBridge) * 0.55, 10, 20) : 0;

  const recJaw = jawState === 'wide' ? clampInt((jawCheekRatio - 0.77) * 320, 12, 30) : 0;
  const recJowl = recJaw > 0 ? clampInt(recJaw * 0.65, 10, 20) : 12;
  const recTemple = templeState === 'hollow' ? clampInt((0.97 - templeCheekRatio) * 230, 10, 24) : 0;

  // Build plain-language clinical rationale for Smart Balance
  const kept = [];
  const tuned = [];
  if (recChin === 0) kept.push('中下庭均衡（不拉下巴）');
  else tuned.push(recChin > 0 ? `下巴微延伸 +${recChin}%` : `下巴微柔化 ${recChin}%`);

  if (recNoseWing === 0 && recNoseBridge === 0) kept.push(bridgeState === 'high' ? '山根與鼻翼已合基準（不動鼻型）' : '鼻翼合五眼（不動鼻寬）');
  else {
    if (recNoseWing > 0) tuned.push(`鼻翼微收 ${recNoseWing}%`);
    if (recNoseBridge > 0) tuned.push(`山根微提 ${recNoseBridge}%`);
  }

  if (recJaw === 0) kept.push('下顎角順暢（不削咀嚼肌）');
  else tuned.push(`下顎角柔化 ${recJaw}%`);

  const smartParams = {
    ...emptyParams(),
    jawSlim: recJaw,
    jowlLift: recJowl,
    chinRatio: recChin,
    templeSmooth: recTemple,
     noseWing: recNoseWing,
    noseBridge: recNoseBridge,
    noseTip: recNoseTip,
    tearTrough: 18,
    nasolabial: 14,
  };

  const smartNote = tuned.length > 0
    ? `依本人實測：${tuned.join('、')}；${kept.slice(0, 2).join('、')}，保留原本眼神與表情。`
    : `你的三庭五眼與山根骨相已相當均衡（${kept.slice(0, 2).join('、')}），僅做 14%–18% 淚溝與下顎線輕度去疲態。`;

  // Preset 2: Contour Harmony (proportion-calibrated lower/outer contour only)
  const contourParams = {
    ...emptyParams(),
    jawSlim: recJaw > 0 ? recJaw : 14,
    jowlLift: Math.max(18, recJowl),
    templeSmooth: recTemple > 0 ? recTemple : 12,
    chinRatio: recChin,
  };
  const contourNote = recChin === 0
    ? `依下顎／顴寬 (${jawCheekRatio.toFixed(2)}) 輕度順修下顎緣與外輪廓；中下庭 (${lowerMidRatio.toFixed(2)}) 已均衡故不拉尖下巴，不動五官。`
    : `依下顎／顴寬 (${jawCheekRatio.toFixed(2)}) 與中下庭 (${lowerMidRatio.toFixed(2)}) 微調外輪廓比例，完全不動眼鼻唇神韻。`;

  // Preset 3: Five-Eyes Nasal Harmony (proportion-calibrated nose only)
  const nasalParams = {
    ...emptyParams(),
    noseWing: recNoseWing > 0 ? recNoseWing : (alarEyeRatio > 1.00 ? 12 : 0),
    noseBridge: recNoseBridge > 0 ? recNoseBridge : (bridgeState === 'high' ? 0 : 12),
    noseTip: recNoseTip > 0 ? recNoseTip : 14,
  };
  const nasalNote = bridgeState === 'high'
    ? `實測山根已立體（山根 +0% 不墊高）、鼻翼／眼距 ${alarEyeRatio.toFixed(2)}，僅做 12%–14% 鼻頭精緻度微收斂。`
    : `依五眼鼻翼／眼距比 (${alarEyeRatio.toFixed(2)}) 與山根立體度溫和協調鼻型，不動臉型與眼神。`;

  // Preset 4: Soft-Tissue Fatigue Refresh (zero bone / zero feature distortion)
  const refreshParams = {
    ...emptyParams(),
    tearTrough: 28,
    nasolabial: 24,
    jowlLift: 16,
  };
  const refreshNote = '零動骨相與五官比例：僅針對淚溝暗影 (28%)、法令紋陰影 (24%) 與下顎緣緊實度 (16%) 做睡飽感提亮。';

  return {
    hasSideDepth,
    ratios: { lowerMidRatio, alarEyeRatio, jawCheekRatio, templeCheekRatio, bridgeProj },
    metrics,
    presets: [
      {
        id: 'smartBalance',
        name: '三庭五眼智慧平衡',
        sub: tuned.length > 0 ? `針對 ${tuned.length} 項比例微調` : '骨相均衡・僅輕度去疲態',
        tag: 'AI 比例平衡',
        basis: smartNote,
        params: smartParams,
      },
      {
        id: 'contourHarmony',
        name: '外輪廓比例順修',
        sub: `下顎/顴寬 ${jawCheekRatio.toFixed(2)} 參考`,
        tag: '依下顎/三庭比',
        basis: contourNote,
        params: contourParams,
      },
      {
        id: 'nasalFiveEyes',
        name: '五眼鼻型微協調',
        sub: `鼻翼/眼距 ${alarEyeRatio.toFixed(2)} 參考`,
        tag: '依五眼/山根比',
        basis: nasalNote,
        params: nasalParams,
      },
      {
        id: 'fatigueRefresh',
        name: '減齡去疲態（不動骨）',
        sub: '僅淡化淚溝與法令暗影',
        tag: '100% 保留五官',
        basis: refreshNote,
        params: refreshParams,
      },
    ],
  };
}
