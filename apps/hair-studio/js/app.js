/**
 * PureAnvil Hair & Beard Studio — Main Application Controller
 * Zero-upload, 100% local MediaPipe FaceLandmarker + Hair ImageSegmenter + Procedural Beard Engine
 */
import { FilesetResolver, FaceLandmarker, ImageSegmenter } from '../../makeup-ar/vendor/mediapipe/vision_bundle.mjs';
import { HAIR_COLORS, BEARD_STYLES, HAIR_STYLE_LIST, DEFAULT_STATE } from './hair-presets.js?v=17';
import { analyzeFaceShape } from './face-analyzer.js?v=17';
import { HairEngine } from './hair-engine.js?v=17';
import { BeardEngine } from './beard-engine.js?v=17';
import { exportSalonCard, exportFourGrid } from './card-exporter.js?v=17';

const WASM_PATH = '../makeup-ar/vendor/mediapipe/wasm';
const FACE_MODEL = '../makeup-ar/vendor/mediapipe/face_landmarker.task';
const HAIR_MODEL = './vendor/mediapipe/hair_segmenter.tflite';

const state = { ...DEFAULT_STATE };
const hairEngine = new HairEngine();
const beardEngine = new BeardEngine();

let faceLandmarker = null;
let hairSegmenter = null;
let currentMode = 'IMAGE'; // 'IMAGE' | 'VIDEO'
let isCameraRunning = false;
let cameraStream = null;
let rafId = null;

let sourceCanvas = document.createElement('canvas');
let sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
let renderedCanvas = document.createElement('canvas');
let renderedCtx = renderedCanvas.getContext('2d', { willReadFrequently: true });

let currentLandmarks = null;
let currentAnalysis = null;
let genderFilter = 'all'; // 'all' | 'male' | 'female'
let holdOriginal = false;
let savedLooks = []; // up to 3 saved looks (+ original = 4-grid)

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const stageCanvas = $('#stageCanvas');
const stageCtx = stageCanvas.getContext('2d');
const videoEl = $('#cameraVideo');
const statusText = $('#statusText');
const splitLine = $('#splitLine');

function setStatus(msg, tone = 'info') {
  if (!statusText) return;
  statusText.textContent = msg;
  statusText.dataset.tone = tone;
}

async function initMediaPipe(runningMode = 'IMAGE') {
  if (faceLandmarker && hairSegmenter && currentMode === runningMode) return;
  setStatus('正在本機載入 AI 臉部與髮絲引擎（僅首次需數秒）…', 'loading');

  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);

  if (!faceLandmarker) {
    faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
      runningMode,
      numFaces: 1,
      outputFaceBlendshapes: false,
    });
  } else if (currentMode !== runningMode) {
    await faceLandmarker.setOptions({ runningMode });
  }

  if (!hairSegmenter) {
    hairSegmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: { modelAssetPath: HAIR_MODEL, delegate: 'GPU' },
      runningMode,
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
  } else if (currentMode !== runningMode) {
    await hairSegmenter.setOptions({ runningMode });
  }

  currentMode = runningMode;
}

function updateAnalysisUI() {
  const box = $('#faceAnalysisCard');
  if (!box) return;
  if (!currentAnalysis) {
    box.innerHTML = '<p class="muted">請選擇內建肖像、上傳正面照或開啟鏡頭以分析臉型。</p>';
    return;
  }
  const a = currentAnalysis;
  const isFemale = state.profileGender === 'female';
  const recHair = isFemale ? a.hairGoodFemale : a.hairGoodMale;
  box.innerHTML = `
    <div class="analysis-head">
      <span class="shape-badge">${a.label}</span>
      <span class="ratio-text">三庭 ${a.metrics.upperPct} : ${a.metrics.midPct} : ${a.metrics.lowerPct}｜長寬比 ${a.metrics.lengthToWidth}</span>
    </div>
    <p class="analysis-summary">${a.summary}</p>
    <div class="advice-grid">
      <div class="advice-item good">
        <strong>${isFemale ? '推薦女士髮型' : '推薦男士髮型'}</strong>
        <span>${recHair.join('、')}</span>
      </div>
      <div class="advice-item avoid">
        <strong>避雷提醒</strong>
        <span>${a.hairAvoid}</span>
      </div>
      <div class="advice-item beard">
        <strong>${isFemale ? '設計師剪裁建議' : '鬍型搭配建議'}</strong>
        <span>${isFemale ? a.femaleTip : a.beardGood}</span>
      </div>
    </div>
  `;
  // Sync male/female salon card fields visibility
  const maleFadeRow = $('#maleFadeRow');
  const femaleStyleRow = $('#femaleStyleRow');
  if (maleFadeRow) maleFadeRow.hidden = isFemale;
  if (femaleStyleRow) femaleStyleRow.hidden = !isFemale;
  $$('.gender-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.gmode === state.profileGender));

  // Highlight recommended hair cards
  $$('.hair-card').forEach((el) => {
    const suits = (el.dataset.suit || '').split(',');
    el.classList.toggle('is-recommended', suits.includes(a.shapeKey));
  });
}

async function processStaticImage(imgEl) {
  stopCamera();
  await initMediaPipe('IMAGE');

  // Resize comfortably to max 900px on longest edge for crisp fast rendering
  const maxDim = 900;
  const iw = imgEl.naturalWidth || imgEl.width;
  const ih = imgEl.naturalHeight || imgEl.height;
  const scale = Math.min(1, maxDim / Math.max(iw, ih));
  const w = Math.round(iw * scale);
  const h = Math.round(ih * scale);

  sourceCanvas.width = w;
  sourceCanvas.height = h;
  sourceCtx.drawImage(imgEl, 0, 0, w, h);

  renderedCanvas.width = w;
  renderedCanvas.height = h;
  stageCanvas.width = w;
  stageCanvas.height = h;

  setStatus('正在分析臉型 478 點與髮絲遮罩…', 'loading');

  const faceRes = faceLandmarker.detect(sourceCanvas);
  currentLandmarks = faceRes?.faceLandmarks?.[0] || null;
  currentAnalysis = currentLandmarks ? analyzeFaceShape(currentLandmarks, w, h) : null;

  const segRes = hairSegmenter.segment(sourceCanvas);
  hairEngine.updateHairMaskFromSegmentation(segRes, w, h);
  hairEngine.sampleOriginalHairTone(sourceCanvas);
  if (segRes?.close) segRes.close();

  updateAnalysisUI();
  await renderFrame();

  if (currentLandmarks) {
    setStatus('100% 本機偵測完成｜請點選下方髮型、染髮或鬍型開始試戴', 'ok');
  } else {
    setStatus('未偵測到正面人臉，請換一張光線均勻的正面照', 'warn');
  }
}

async function loadDemo(which) {
  state.demo = which;
  state.profileGender = which === 'female' ? 'female' : 'male';
  if (which === 'female') state.beardId = 'none';
  $$('.demo-btn').forEach((b) => b.classList.toggle('active', b.dataset.demo === which));
  const url = which === 'female' ? './assets/demos/demo-female.jpg' : './assets/demos/demo-male.jpg';
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = url;
  });
  await processStaticImage(img);
}

async function startCamera() {
  if (isCameraRunning) {
    stopCamera();
    await loadDemo(state.demo === 'female' ? 'female' : 'male');
    return;
  }
  try {
    setStatus('正在啟動前置鏡頭…', 'loading');
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
      audio: false,
    });
    videoEl.srcObject = cameraStream;
    await videoEl.play();
    await initMediaPipe('VIDEO');

    isCameraRunning = true;
    $('#cameraBtn').classList.add('active');
    $('#cameraBtn').textContent = '關閉鏡頭';
    $('#cameraGuide').hidden = false;
    setStatus('即時鏡頭運行中｜0 封包外傳，對準橢圓框即可試戴', 'ok');

    let lastVideoTime = -1;
    const loop = async () => {
      if (!isCameraRunning) return;
      if (videoEl.readyState >= 2 && videoEl.currentTime !== lastVideoTime) {
        lastVideoTime = videoEl.currentTime;
        const w = videoEl.videoWidth;
        const h = videoEl.videoHeight;
        if (sourceCanvas.width !== w || sourceCanvas.height !== h) {
          sourceCanvas.width = w;
          sourceCanvas.height = h;
          renderedCanvas.width = w;
          renderedCanvas.height = h;
          stageCanvas.width = w;
          stageCanvas.height = h;
        }
        // Mirror selfie camera horizontally
        sourceCtx.save();
        sourceCtx.translate(w, 0);
        sourceCtx.scale(-1, 1);
        sourceCtx.drawImage(videoEl, 0, 0, w, h);
        sourceCtx.restore();

        const ts = performance.now();
        const faceRes = faceLandmarker.detectForVideo(sourceCanvas, ts);
        currentLandmarks = faceRes?.faceLandmarks?.[0] || null;
        if (currentLandmarks && !currentAnalysis) {
          currentAnalysis = analyzeFaceShape(currentLandmarks, w, h);
          updateAnalysisUI();
        }
        if (state.hairColorId !== 'natural' || state.hairId !== 'none') {
          const segRes = hairSegmenter.segmentForVideo(sourceCanvas, ts);
          hairEngine.updateHairMaskFromSegmentation(segRes, w, h);
          if (segRes?.close) segRes.close();
        }
        await renderFrame();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  } catch (err) {
    console.error(err);
    setStatus('無法存取鏡頭（請確認權限或改用上傳照片）', 'warn');
  }
}

function stopCamera() {
  isCameraRunning = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  const btn = $('#cameraBtn');
  if (btn) {
    btn.classList.remove('active');
    btn.textContent = '即時鏡頭';
  }
  const guide = $('#cameraGuide');
  if (guide) guide.hidden = true;
}

async function renderFrame() {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  if (!w || !h) return;

  // 1. Base original photo
  renderedCtx.clearRect(0, 0, w, h);
  renderedCtx.drawImage(sourceCanvas, 0, 0);

  if (currentLandmarks) {
    const colorObj = HAIR_COLORS.find((c) => c.id === state.hairColorId);

    // 2. If keeping original hair and dyeing -> apply real-hair segmentation dye
    if (state.hairId === 'none' && colorObj?.hex) {
      hairEngine.applyRealHairDye(renderedCtx, sourceCanvas, w, h, colorObj.hex, state.dyeIntensity, state.dyeHighlight);
    }

    // 3. If trying a new hairstyle sprite (built-in or user-extracted reference)
    if (state.hairId !== 'none') {
      const styleMeta = HAIR_STYLE_LIST.find((x) => x.id === state.hairId);
      const isUltraShort = styleMeta?.cat === 'm-ultra' || styleMeta?.id === 'f-frenchpixie';
      if (state.oldHairFade > 0.02) {
        hairEngine.fadeProtrudingOldHair(renderedCtx, w, h, currentLandmarks, state.oldHairFade, isUltraShort);
      }
      if (state.hairId === 'custom-ref') {
        hairEngine.drawHairstyleOverlay(renderedCtx, w, h, currentLandmarks, state, null);
      } else {
        const sprite = await hairEngine.loadSprite(state.hairId);
        if (sprite) {
          hairEngine.drawHairstyleOverlay(renderedCtx, w, h, currentLandmarks, state, sprite);
        }
      }
    }

    // 4. Procedural 5-zone beard
    if (state.beardId !== 'none') {
      beardEngine.draw(renderedCtx, w, h, currentLandmarks, state);
    }
  }

  // 5. Present onto stageCanvas (with optional holdOriginal or split compare)
  stageCtx.clearRect(0, 0, w, h);
  if (holdOriginal) {
    stageCtx.drawImage(sourceCanvas, 0, 0);
  } else if (state.compareMode === 'split') {
    const splitX = Math.round(w * state.splitPos);
    stageCtx.drawImage(sourceCanvas, 0, 0, splitX, h, 0, 0, splitX, h);
    stageCtx.drawImage(renderedCanvas, splitX, 0, w - splitX, h, splitX, 0, w - splitX, h);
  } else {
    stageCtx.drawImage(renderedCanvas, 0, 0);
  }

  updateSummaryPill();
}

function updateSummaryPill() {
  const pill = $('#activeSummary');
  if (!pill) return;
  const h = state.hairId === 'custom-ref'
    ? { id: 'custom-ref', name: '參考照擷取髮型' }
    : HAIR_STYLE_LIST.find((x) => x.id === state.hairId);
  const c = HAIR_COLORS.find((x) => x.id === state.hairColorId);
  const b = BEARD_STYLES.find((x) => x.id === state.beardId);
  const parts = [];
  if (h && h.id !== 'none') parts.push(h.name);
  if (c && c.id !== 'natural') parts.push(c.name);
  if (b && b.id !== 'none') parts.push(b.name);
  pill.textContent = parts.length ? parts.join(' ＋ ') : '原圖未套用';
}

function renderHairGrid() {
  const hairGrid = $('#hairGrid');
  hairGrid.innerHTML = '';

  const list = [...HAIR_STYLE_LIST];
  if (hairEngine.customHair) {
    list.splice(1, 0, {
      id: 'custom-ref',
      name: '參考照擷取髮型',
      gender: 'all',
      cat: 'all',
      star: true,
      starTag: '自訂擷取',
      suit: [],
      file: hairEngine.customHair.thumbUrl,
      rawThumb: true,
    });
  }

  list.forEach((style) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hair-card' + (state.hairId === style.id ? ' active' : '');
    btn.dataset.id = style.id;
    btn.dataset.cat = style.cat || 'all';
    btn.dataset.star = style.star ? '1' : '0';
    btn.dataset.suit = (style.suit || []).join(',');
    btn.innerHTML = `
      <div class="hair-thumb">
        ${style.file ? `<img src="${style.file}" class="${style.rawThumb ? 'raw-thumb' : ''}" alt="${style.name}" loading="lazy">` : '<span class="none-icon">原髮</span>'}
        <span class="rec-tag">適合臉型</span>
        ${style.starTag ? `<span class="star-tag">${style.starTag}</span>` : ''}
      </div>
      <div class="hair-name">${style.name}</div>
    `;
    btn.addEventListener('click', () => {
      state.hairId = style.id;
      $$('.hair-card').forEach((el) => el.classList.toggle('active', el.dataset.id === style.id));
      $('#hairFineTune').hidden = style.id === 'none';
      setStatus(style.id === 'none' ? '已切換回保留原髮' : `已套用：${style.name}`, 'ok');
      renderFrame();
    });
    hairGrid.appendChild(btn);
  });

  if (currentAnalysis) {
    $$('.hair-card').forEach((el) => {
      const suits = (el.dataset.suit || '').split(',');
      el.classList.toggle('is-recommended', suits.includes(currentAnalysis.shapeKey));
    });
  }
  applyGenderFilter(genderFilter);
}

function buildControls() {
  // 1. Hair grid
  renderHairGrid();

  // 2. Color swatches
  const colorGrid = $('#colorGrid');
  colorGrid.innerHTML = '';
  HAIR_COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-chip' + (state.hairColorId === c.id ? ' active' : '');
    btn.dataset.id = c.id;
    btn.innerHTML = `
      <span class="swatch" style="background:${c.swatch}"></span>
      <span class="color-meta">
        <span class="color-label">${c.name}</span>
        <span class="color-sub">${c.level}・${c.bleach}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      state.hairColorId = c.id;
      $$('.color-chip').forEach((el) => el.classList.toggle('active', el.dataset.id === c.id));
      $('#colorNote').textContent = c.note;
      setStatus(c.id === 'natural' ? '已恢復原生髮色' : `已套用染髮：${c.name}（${c.level}・${c.bleach}）`, 'ok');
      renderFrame();
    });
    colorGrid.appendChild(btn);
  });

  // 3. Beard grid
  const beardGrid = $('#beardGrid');
  beardGrid.innerHTML = '';
  BEARD_STYLES.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'beard-card' + (state.beardId === b.id ? ' active' : '');
    btn.dataset.id = b.id;
    btn.innerHTML = `
      <div class="beard-head">
        <strong>${b.name}</strong>
        <span class="beard-tag">${b.tag}</span>
      </div>
      <p>${b.note}</p>
    `;
    btn.addEventListener('click', () => {
      state.beardId = b.id;
      if (b.id !== 'none') {
        state.beardDensity = b.density;
        state.beardLength = b.length;
        $('#beardDensity').value = Math.round(b.density * 100);
        $('#beardLength').value = Math.round(b.length * 100);
        $('#beardDensityVal').textContent = `${Math.round(b.density * 100)}%`;
        $('#beardLengthVal').textContent = `${Math.round(b.length * 100)}%`;
      }
      $$('.beard-card').forEach((el) => el.classList.toggle('active', el.dataset.id === b.id));
      $('#beardSliders').hidden = b.id === 'none';
      setStatus(b.id === 'none' ? '已清除鬍型' : `已套用鬍型：${b.name}`, 'ok');
      renderFrame();
    });
    beardGrid.appendChild(btn);
  });
}

function applyGenderFilter(f) {
  genderFilter = f;
  $$('.filter-pill').forEach((b) => b.classList.toggle('active', b.dataset.filter === f));
  $$('.hair-card').forEach((el) => {
    const id = el.dataset.id;
    if (id === 'none' || id === 'custom-ref') {
      el.hidden = false;
      return;
    }
    if (f === 'all') el.hidden = false;
    else if (f === 'star') el.hidden = el.dataset.star !== '1';
    else el.hidden = el.dataset.cat !== f;
  });
}

async function handleReferenceHairUpload(file) {
  if (!file) return;
  setStatus('正在本機從參考照自動擷取明星髮型（0 上傳）…', 'loading');
  try {
    const prevMode = currentMode;
    if (prevMode !== 'IMAGE') await initMediaPipe('IMAGE');

    const url = URL.createObjectURL(file);
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    URL.revokeObjectURL(url);

    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const rc = document.createElement('canvas');
    rc.width = Math.round(img.naturalWidth * scale);
    rc.height = Math.round(img.naturalHeight * scale);
    rc.getContext('2d').drawImage(img, 0, 0, rc.width, rc.height);

    const fRes = faceLandmarker.detect(rc);
    const refLm = fRes?.faceLandmarks?.[0];
    if (!refLm) {
      setStatus('參考照未偵測到正面人臉，請換一張清晰正面明星照', 'warn');
      if (prevMode !== 'IMAGE') await initMediaPipe(prevMode);
      return;
    }

    const sRes = hairSegmenter.segment(rc);
    const extracted = hairEngine.extractHairFromReference(rc, refLm, sRes);
    if (sRes?.close) sRes.close();
    if (prevMode !== 'IMAGE') await initMediaPipe(prevMode);

    if (!extracted) {
      setStatus('未能從參考照分離出足夠髮絲，請換一張背景較乾淨的正面照', 'warn');
      return;
    }

    state.hairId = 'custom-ref';
    renderHairGrid();
    $('#hairFineTune').hidden = false;
    await renderFrame();
    setStatus('參考照髮型擷取成功！可用「貼合微調」調整大小與高低', 'ok');
  } catch (err) {
    console.error(err);
    setStatus('參考照擷取失敗，請重新嘗試', 'warn');
  }
}

function resetAll() {
  Object.assign(state, {
    hairId: 'none',
    hairColorId: 'natural',
    dyeIntensity: DEFAULT_STATE.dyeIntensity,
    hairScale: 1.0,
    hairOffsetY: 0.0,
    oldHairFade: DEFAULT_STATE.oldHairFade,
    beardId: 'none',
    beardDensity: DEFAULT_STATE.beardDensity,
    beardLength: DEFAULT_STATE.beardLength,
    beardGray: 0.0,
    beardColorMatch: true,
    compareMode: 'off',
  });

  $$('.hair-card').forEach((el) => el.classList.toggle('active', el.dataset.id === 'none'));
  $$('.color-chip').forEach((el) => el.classList.toggle('active', el.dataset.id === 'natural'));
  $$('.beard-card').forEach((el) => el.classList.toggle('active', el.dataset.id === 'none'));

  $('#hairFineTune').hidden = true;
  $('#beardSliders').hidden = true;
  $('#dyeIntensity').value = 78;
  $('#dyeIntensityVal').textContent = '78%';
  $('#hairScale').value = 100;
  $('#hairScaleVal').textContent = '100%';
  $('#hairOffsetY').value = 0;
  $('#hairOffsetYVal').textContent = '0%';
  $('#oldHairFade').value = 35;
  $('#oldHairFadeVal').textContent = '35%';
  $('#beardGray').value = 0;
  $('#beardGrayVal').textContent = '0%';
  $('#beardColorMatch').checked = true;
  $('#splitCompareBtn').classList.remove('active');
  splitLine.hidden = true;

  renderFrame();
  setStatus('已全部重置回原始照片狀態', 'info');
}

function saveCurrentLookForGrid() {
  const c = document.createElement('canvas');
  c.width = renderedCanvas.width;
  c.height = renderedCanvas.height;
  c.getContext('2d').drawImage(renderedCanvas, 0, 0);

  const h = HAIR_STYLE_LIST.find((x) => x.id === state.hairId);
  const col = HAIR_COLORS.find((x) => x.id === state.hairColorId);
  const b = BEARD_STYLES.find((x) => x.id === state.beardId);
  const title = [
    h && h.id !== 'none' ? h.name : '',
    col && col.id !== 'natural' ? col.name : '',
    b && b.id !== 'none' ? b.name : '',
  ].filter(Boolean).join('・') || '目前造型';

  if (savedLooks.length >= 3) savedLooks.shift();
  savedLooks.push({ canvas: c, title });
  updateSavedLooksUI();
  setStatus(`已收藏第 ${savedLooks.length} 組造型（滿 3 組可一鍵生成 4 格投票圖）`, 'ok');
}

function updateSavedLooksUI() {
  const el = $('#savedLooksCount');
  if (el) el.textContent = `${savedLooks.length} / 3`;
  const btn = $('#exportGridBtn');
  if (btn) btn.disabled = savedLooks.length === 0;
}

function openExportDialog(dataUrl, filename, title) {
  const dlg = $('#exportDialog');
  $('#exportDialogTitle').textContent = title;
  $('#exportPreviewImg').src = dataUrl;
  const dl = $('#exportDownloadLink');
  dl.href = dataUrl;
  dl.download = filename;
  dlg.showModal();
}

function bindEvents() {
  // Tabs
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      $$('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      $$('.tab-panel').forEach((p) => {
        p.hidden = p.id !== `panel-${target}`;
      });
    });
  });

  // Gender filter pills
  $$('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyGenderFilter(btn.dataset.filter));
  });

  // Demo switchers
  $$('.demo-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadDemo(btn.dataset.demo));
  });

  // Upload reference celebrity hair photo
  $('#refHairInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleReferenceHairUpload(file);
    e.target.value = '';
  });

  // Upload photo
  $('#photoInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      $$('.demo-btn').forEach((b) => b.classList.remove('active'));
      processStaticImage(img);
    };
    img.src = url;
    e.target.value = '';
  });

  // Camera
  $('#cameraBtn').addEventListener('click', startCamera);

  // Reset all
  $('#resetAllBtn').addEventListener('click', resetAll);

  // Hold to compare original
  const holdBtn = $('#holdCompareBtn');
  const setHold = (val) => {
    holdOriginal = val;
    holdBtn.classList.toggle('active', val);
    renderFrame();
  };
  holdBtn.addEventListener('pointerdown', () => setHold(true));
  holdBtn.addEventListener('pointerup', () => setHold(false));
  holdBtn.addEventListener('pointerleave', () => { if (holdOriginal) setHold(false); });
  holdBtn.addEventListener('pointercancel', () => setHold(false));

  // Split compare toggle & drag
  const splitBtn = $('#splitCompareBtn');
  splitBtn.addEventListener('click', () => {
    state.compareMode = state.compareMode === 'split' ? 'off' : 'split';
    splitBtn.classList.toggle('active', state.compareMode === 'split');
    splitLine.hidden = state.compareMode !== 'split';
    splitLine.style.left = `${state.splitPos * 100}%`;
    renderFrame();
  });

  const stageWrap = $('#stageWrap');
  let draggingSplit = false;
  const updateSplitFromClientX = (clientX) => {
    const rect = stageCanvas.getBoundingClientRect();
    const frac = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
    state.splitPos = frac;
    splitLine.style.left = `${frac * 100}%`;
    renderFrame();
  };
  stageWrap.addEventListener('pointerdown', (e) => {
    if (state.compareMode !== 'split') return;
    draggingSplit = true;
    updateSplitFromClientX(e.clientX);
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingSplit) return;
    updateSplitFromClientX(e.clientX);
  });
  window.addEventListener('pointerup', () => { draggingSplit = false; });

  // Sliders
  const bindSlider = (id, key, scale = 0.01, suffix = '%') => {
    const input = $(`#${id}`);
    const out = $(`#${id}Val`);
    if (!input) return;
    input.addEventListener('input', () => {
      const v = Number(input.value);
      state[key] = v * scale;
      if (out) out.textContent = `${v}${suffix}`;
      renderFrame();
    });
  };
  bindSlider('dyeIntensity', 'dyeIntensity', 0.01, '%');
  bindSlider('hairScale', 'hairScale', 0.01, '%');
  bindSlider('hairOffsetY', 'hairOffsetY', 0.01, '%');
  bindSlider('oldHairFade', 'oldHairFade', 0.01, '%');
  bindSlider('beardDensity', 'beardDensity', 0.01, '%');
  bindSlider('beardLength', 'beardLength', 0.01, '%');
  bindSlider('beardGray', 'beardGray', 0.01, '%');

  $('#beardColorMatch').addEventListener('change', (e) => {
    state.beardColorMatch = e.target.checked;
    renderFrame();
  });

  // Salon card gender profile switcher & tech fields
  $$('.gender-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profileGender = btn.dataset.gmode;
      updateAnalysisUI();
    });
  });
  $('#hairTextureSelect')?.addEventListener('change', (e) => { state.hairTexture = e.target.value; });
  $('#fadeHeightSelect')?.addEventListener('change', (e) => { state.fadeHeight = e.target.value; });
  $('#stylingPrefSelect')?.addEventListener('change', (e) => { state.stylingPref = e.target.value; });

  // Export Salon Card
  $('#exportCardBtn').addEventListener('click', () => {
    const dataUrl = exportSalonCard({
      originalCanvas: sourceCanvas,
      resultCanvas: renderedCanvas,
      state,
      analysis: currentAnalysis,
    });
    openExportDialog(dataUrl, 'pureanvil-salon-reference-card.png', '美髮／理容造型溝通參考卡');
  });

  // Save look & Export 4-Grid
  $('#saveLookBtn').addEventListener('click', saveCurrentLookForGrid);
  $('#exportGridBtn').addEventListener('click', () => {
    const items = [{ canvas: sourceCanvas, title: '原本造型' }, ...savedLooks];
    // Pad up to 4 if fewer than 3 saved
    while (items.length < 4) {
      items.push({ canvas: renderedCanvas, title: $('#activeSummary').textContent });
    }
    const dataUrl = exportFourGrid(items);
    openExportDialog(dataUrl, 'pureanvil-hair-4grid-vote.png', '4 格髮型投票對比圖');
  });

  // Light-dismiss dialog Safari fallback (per Modern Web Guidance)
  const dlg = $('#exportDialog');
  if (dlg && !('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', (event) => {
      if (event.target !== dlg) return;
      const rect = dlg.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dlg.close();
    });
  }
}

async function boot() {
  buildControls();
  bindEvents();
  updateSavedLooksUI();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const isLocal = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
    if (isLocal) {
      // Unregister SW on localhost so iterative visual fixes always load fresh without stale cache
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
    } else {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  try {
    await loadDemo('male');
  } catch (err) {
    console.error(err);
    setStatus('初始化失敗，請重新整理或改用 Chrome / Safari 開啟', 'warn');
  }
}

boot();
