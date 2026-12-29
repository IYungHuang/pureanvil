/**
 * PureAnvil Hair & Beard Studio — Face Shape & Proportion Analyzer
 * Uses MediaPipe 478 Face Landmarks to classify face shape and recommend styles.
 */
import { FACE_SHAPE_ADVICE } from './hair-presets.js?v=17';

function dist(a, b, w, h) {
  const dx = (a.x - b.x) * w;
  const dy = (a.y - b.y) * h;
  return Math.hypot(dx, dy);
}

export function analyzeFaceShape(landmarks, w, h) {
  if (!landmarks || landmarks.length < 468) return null;

  const topForehead = landmarks[10];
  const browMid = landmarks[9];
  const noseBase = landmarks[2];
  const chin = landmarks[152];

  const leftTemple = landmarks[127];
  const rightTemple = landmarks[356];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const leftJaw = landmarks[172];
  const rightJaw = landmarks[397];
  const leftForehead = landmarks[103];
  const rightForehead = landmarks[332];

  const faceHeight = dist(topForehead, chin, w, h);
  const cheekWidth = dist(leftCheek, rightCheek, w, h);
  const jawWidth = dist(leftJaw, rightJaw, w, h);
  const foreheadWidth = dist(leftForehead, rightForehead, w, h);
  const templeWidth = dist(leftTemple, rightTemple, w, h);

  // Three courts (approximate hairline = 15% above landmark 10)
  const upperH = dist(topForehead, browMid, w, h) * 1.28;
  const midH = dist(browMid, noseBase, w, h);
  const lowerH = dist(noseBase, chin, w, h);
  const total3 = upperH + midH + lowerH || 1;

  const lengthToWidth = faceHeight / (cheekWidth || 1);
  const jawToCheek = jawWidth / (cheekWidth || 1);
  const foreheadToCheek = foreheadWidth / (cheekWidth || 1);

  let shapeKey = 'oval';
  if (lengthToWidth >= 1.40) {
    shapeKey = 'long';
  } else if (lengthToWidth <= 1.19 && jawToCheek < 0.84) {
    shapeKey = 'round';
  } else if (jawToCheek >= 0.845 && lengthToWidth < 1.36) {
    shapeKey = 'square';
  } else if (foreheadToCheek < 0.78 && jawToCheek < 0.79) {
    shapeKey = 'diamond';
  } else {
    shapeKey = 'oval';
  }

  const advice = FACE_SHAPE_ADVICE[shapeKey] || FACE_SHAPE_ADVICE.oval;

  return {
    shapeKey,
    label: advice.label,
    summary: advice.summary,
    hairGoodMale: advice.hairGoodMale,
    hairGoodFemale: advice.hairGoodFemale,
    hairAvoid: advice.hairAvoid,
    beardGood: advice.beardGood,
    femaleTip: advice.femaleTip,
    metrics: {
      lengthToWidth: Number(lengthToWidth.toFixed(2)),
      jawToCheek: Number(jawToCheek.toFixed(2)),
      upperPct: Math.round((upperH / total3) * 100),
      midPct: Math.round((midH / total3) * 100),
      lowerPct: Math.round((lowerH / total3) * 100),
      templeWidth: Math.round(templeWidth),
    },
  };
}
