import { FaceTracker } from './core/face-tracker.js';
import {
  CameraController,
  computeBoundedSize,
  decodeAndNormalizeImage,
  loadImageUrl,
} from './core/media-controller.js';
import { exportCollageCanvas } from './core/collage-exporter.js';
import { createMakeupPipeline } from './makeup-pipeline.js';
import { analyzeSkinTone } from './passes/foundation-pass.js';
import {
  PRESET_CATEGORIES,
  MAKEUP_PRESETS,
  DEFAULT_COLLAGE_PRESETS,
  FOUNDATION_SHADES,
  FOUNDATION_FINISHES,
  BROW_STYLES,
  BROW_SHADES,
  LIP_SHADES,
  EYELINER_STYLES,
  LASH_STYLES,
  LIP_FINISHES,
  BLUSH_STYLES,
  getPresetById,
  getFoundationShadeById,
  getBrowShadeById,
  getLipShadeById,
  getPresetsByCategory,
  resolveEffectivePreset,
} from './presets.js';

if (!('switch' in HTMLInputElement.prototype)) {
  document.documentElement.classList.add('no-native-switch');
}

const emptyOverrides = () => ({
  foundationShadeId: null,
  foundationFinish: null,
  browStyle: null,
  browShadeId: null,
  lipShadeId: null,
  lipFinish: null,
  blushStyle: null,
  eyelinerStyle: null,
  lashStyle: null,
  forceShimmer: null,
  forceLowerDrop: null,
  mole: null,
  freckles: null,
  gems: null,
});

const defaultControls = () => ({
  intensity: 0.85,
  base: 1.0,
  coverage: 0.65,
  concealer: 0.55,
  brow: 1.0,
  blush: 1.0,
  eye: 1.0,
  lip: 1.0,
  lens: 0.75,
  enableBase: true,
  enableBrow: true,
  enableBlush: true,
  enableEye: true,
  enableLip: true,
  enableLens: false,
});

const state = {
  mode: 'photo',
  activeTab: 'presets',
  categoryId: 'star',
  presetId: 'idolBunny',
  barePreview: false,
  showCompare: false,
  splitRatio: 0.5,
  usingDemo: true,
  photoVersion: 0,
  photoRequestId: 0,
  cameraControlsDirty: true,
  collageIds: [...DEFAULT_COLLAGE_PRESETS],
  includeBareFirst: false,
  collageDataUrl: '',
  collageBlobPromise: null,
  skinAnalysis: null,
  overrides: emptyOverrides(),
  controls: defaultControls(),
  photoCanvas: null,
  photoDetection: null,
  lastCameraDetection: null,
  pendingRenderRaf: null,
};

const els = {
  inAppBanner: document.getElementById('inAppBanner'),
  dismissInAppBtn: document.getElementById('dismissInAppBtn'),
  privacyInfoBtn: document.getElementById('privacyInfoBtn'),
  offlineBadgeText: document.getElementById('offlineBadgeText'),
  installGuideBtn: document.getElementById('installGuideBtn'),
  mobileCollageBtn: document.getElementById('mobileCollageBtn'),
  mobileSaveBtn: document.getElementById('mobileSaveBtn'),
  mobileResetBtn: document.getElementById('mobileResetBtn'),
  installDialog: document.getElementById('installDialog'),
  aboutDialog: document.getElementById('aboutDialog'),
  collageDialog: document.getElementById('collageDialog'),
  collagePreviewImg: document.getElementById('collagePreviewImg'),
  collagePickStatus: document.getElementById('collagePickStatus'),
  collagePicks: document.getElementById('collagePicks'),
  bareFirstSwitch: document.getElementById('bareFirstSwitch'),
  downloadCollageBtn: document.getElementById('downloadCollageBtn'),
  shareCollageBtn: document.getElementById('shareCollageBtn'),
  modePhotoBtn: document.getElementById('modePhotoBtn'),
  modeCameraBtn: document.getElementById('modeCameraBtn'),
  photoUpload: document.getElementById('photoUpload'),
  useDemoBtn: document.getElementById('useDemoBtn'),
  viewportWrap: document.getElementById('viewportWrap'),
  canvasFrame: document.getElementById('canvasFrame'),
  outputCanvas: document.getElementById('outputCanvas'),
  cameraVideo: document.getElementById('cameraVideo'),
  splitLine: document.getElementById('splitLine'),
  splitHandle: document.getElementById('splitHandle'),
  beforeTag: document.getElementById('beforeTag'),
  afterTag: document.getElementById('afterTag'),
  stageStatus: document.getElementById('stageStatus'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),
  compareSwitch: document.getElementById('compareSwitch'),
  bareHoldBtn: document.getElementById('bareHoldBtn'),
  currentPresetMeta: document.getElementById('currentPresetMeta'),
  studioTabs: document.getElementById('studioTabs'),
  desktopCategoryTabs: document.getElementById('desktopCategoryTabs'),
  presetGrid: document.getElementById('presetGrid'),
  skinAvgDot: document.getElementById('skinAvgDot'),
  skinDetectText: document.getElementById('skinDetectText'),
  applySkinRecBtn: document.getElementById('applySkinRecBtn'),
  foundationPalette: document.getElementById('foundationPalette'),
  activeFoundationName: document.getElementById('activeFoundationName'),
  foundationFinishChips: document.getElementById('foundationFinishChips'),
  browStyleChips: document.getElementById('browStyleChips'),
  browPalette: document.getElementById('browPalette'),
  activeBrowShadeName: document.getElementById('activeBrowShadeName'),
  lipPalette: document.getElementById('lipPalette'),
  activeLipShadeName: document.getElementById('activeLipShadeName'),
  eyelinerChips: document.getElementById('eyelinerChips'),
  lashChips: document.getElementById('lashChips'),
  lipFinishChips: document.getElementById('lipFinishChips'),
  blushChips: document.getElementById('blushChips'),
  shimmerToggleBtn: document.getElementById('shimmerToggleBtn'),
  lowerDropToggleBtn: document.getElementById('lowerDropToggleBtn'),
  moleToggleBtn: document.getElementById('moleToggleBtn'),
  frecklesToggleBtn: document.getElementById('frecklesToggleBtn'),
  gemsToggleBtn: document.getElementById('gemsToggleBtn'),
  masterIntensity: document.getElementById('masterIntensity'),
  masterIntensityVal: document.getElementById('masterIntensityVal'),
  coverageSlider: document.getElementById('coverageSlider'),
  coverageVal: document.getElementById('coverageVal'),
  concealerSlider: document.getElementById('concealerSlider'),
  concealerVal: document.getElementById('concealerVal'),
  baseSlider: document.getElementById('baseSlider'),
  baseVal: document.getElementById('baseVal'),
  browSlider: document.getElementById('browSlider'),
  browVal: document.getElementById('browVal'),
  eyeSlider: document.getElementById('eyeSlider'),
  eyeVal: document.getElementById('eyeVal'),
  lensSlider: document.getElementById('lensSlider'),
  lensVal: document.getElementById('lensVal'),
  lipSlider: document.getElementById('lipSlider'),
  lipVal: document.getElementById('lipVal'),
  blushSlider: document.getElementById('blushSlider'),
  blushVal: document.getElementById('blushVal'),
  baseSwitch: document.getElementById('baseSwitch'),
  browSwitch: document.getElementById('browSwitch'),
  eyeSwitch: document.getElementById('eyeSwitch'),
  lensSwitch: document.getElementById('lensSwitch'),
  lipSwitch: document.getElementById('lipSwitch'),
  blushSwitch: document.getElementById('blushSwitch'),
  overviewToggleGrid: document.getElementById('overviewToggleGrid'),
  tunerResetBtn: document.getElementById('tunerResetBtn'),
  collageBtn: document.getElementById('collageBtn'),
  saveSingleBtn: document.getElementById('saveSingleBtn'),
  saveSingleText: document.getElementById('saveSingleText'),
  resetBtn: document.getElementById('resetBtn'),
};

const outCtx = els.outputCanvas.getContext('2d');
const tracker = new FaceTracker();
const camera = new CameraController(els.cameraVideo);
const pipeline = createMakeupPipeline();

function getEffectivePreset() {
  return resolveEffectivePreset(getPresetById(state.presetId), state.overrides);
}

function showStatus(msg, ms = 0) {
  els.stageStatus.textContent = msg;
  els.stageStatus.hidden = !msg;
  if (ms > 0) {
    window.setTimeout(() => {
      if (els.stageStatus.textContent === msg) els.stageStatus.hidden = true;
    }, ms);
  }
}

function setLoading(show, text = '') {
  els.loadingOverlay.hidden = !show;
  if (text) els.loadingText.textContent = text;
}

function markOfflineReady() {
  if (els.offlineBadgeText) els.offlineBadgeText.textContent = '素顏不上傳・離線就緒';
}

function detectInAppBrowser() {
  const ua = navigator.userAgent || '';
  if (/Line\/|Instagram|FBAN|FBAV|FB_IAB|YouTube/i.test(ua)) els.inAppBanner.hidden = false;
}

function attachDialogHelpers(dialog) {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }
}

function syncSlider(slider) {
  const min = Number(slider.min || 0);
  const max = Number(slider.max || 100);
  const val = Number(slider.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  slider.style.setProperty('--control-value', `${pct.toFixed(1)}%`);
}

function syncSplitUI() {
  const showSplit = state.showCompare && !state.barePreview;
  els.splitLine.hidden = !showSplit;
  els.afterTag.hidden = !showSplit;
  els.beforeTag.hidden = !showSplit && !state.barePreview;
  const pct = Math.round(state.splitRatio * 100);
  els.splitLine.style.left = `${(state.splitRatio * 100).toFixed(2)}%`;
  els.splitHandle.setAttribute('aria-valuenow', String(pct));
  els.splitHandle.setAttribute('aria-valuetext', `${pct}% 分割對照`);
}

function getEffectiveSplit() {
  if (state.barePreview) return 1;
  return state.showCompare ? state.splitRatio : 0;
}

function getPhotoCacheKey() {
  return JSON.stringify({
    v: state.photoVersion,
    p: state.presetId,
    o: state.overrides,
    c: state.controls,
  });
}

function setActiveTab(tabId) {
  state.activeTab = tabId;
  for (const btn of els.studioTabs.querySelectorAll('.studio-tab-btn')) {
    const active = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', String(active));
  }
  for (const pane of document.querySelectorAll('.tab-pane')) {
    pane.hidden = pane.id !== `pane-${tabId}`;
  }
}

function updateTabDirtyDots() {
  const o = state.overrides;
  const c = state.controls;
  const dirty = {
    presets: false,
    foundation: Boolean(o.foundationShadeId || o.foundationFinish || !c.enableBase),
    brows: Boolean(o.browStyle || o.browShadeId || !c.enableBrow),
    eyes: Boolean(
      o.eyelinerStyle || o.lashStyle ||
      typeof o.forceShimmer === 'boolean' ||
      typeof o.forceLowerDrop === 'boolean' ||
      !c.enableEye || c.enableLens
    ),
    lips: Boolean(o.lipShadeId || o.lipFinish || !c.enableLip),
    blush: Boolean(o.blushStyle || o.mole || o.freckles || o.gems || !c.enableBlush),
    tuner: false,
  };
  const hasSkinRec = Boolean(state.skinAnalysis && !o.foundationShadeId);

  for (const btn of els.studioTabs.querySelectorAll('.studio-tab-btn')) {
    const dot = btn.querySelector('.tab-dirty-dot');
    if (!dot) continue;
    const id = btn.dataset.tab;
    if (dirty[id]) {
      dot.hidden = false;
      dot.classList.remove('rec');
    } else if (id === 'foundation' && hasSkinRec) {
      dot.hidden = false;
      dot.classList.add('rec');
    } else {
      dot.hidden = true;
      dot.classList.remove('rec');
    }
  }
}

function syncOverviewToggles() {
  if (!els.overviewToggleGrid) return;
  for (const btn of els.overviewToggleGrid.querySelectorAll('.overview-chip')) {
    const sw = document.getElementById(btn.dataset.toggleSwitch);
    if (sw) btn.setAttribute('aria-pressed', String(sw.checked));
  }
}

function syncActionLabels() {
  const isCam = state.mode === 'camera';
  if (els.saveSingleText) els.saveSingleText.textContent = isCam ? '定格拍照' : '儲存這張';
  if (els.mobileSaveBtn) els.mobileSaveBtn.textContent = isCam ? '拍照' : '儲存';
  if (els.useDemoBtn) els.useDemoBtn.hidden = isCam || state.usingDemo;
}

function renderSkinAnalysisBar() {
  if (!state.skinAnalysis) {
    els.skinDetectText.textContent = '請上傳正面自然光照片偵測膚色';
    els.applySkinRecBtn.hidden = true;
    return;
  }
  const s = state.skinAnalysis;
  els.skinAvgDot.style.backgroundColor = s.avgHex;
  els.skinDetectText.textContent = `${s.summary}｜推薦 ${s.recommendedShadeName}`;
  els.applySkinRecBtn.hidden = false;
}

function renderCategoryTabs() {
  els.desktopCategoryTabs.innerHTML = '';
  for (const cat of PRESET_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-tab-btn';
    btn.dataset.catId = cat.id;
    btn.textContent = cat.label;
    btn.setAttribute('aria-pressed', String(state.categoryId === cat.id));
    btn.addEventListener('click', () => {
      state.categoryId = cat.id;
      renderCategoryTabs();
      renderPresetGrid();
    });
    els.desktopCategoryTabs.appendChild(btn);
  }
}

function createPresetCard(preset) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'preset-card';
  btn.dataset.presetId = preset.id;
  btn.setAttribute('aria-pressed', String(!state.barePreview && preset.id === state.presetId));

  const swatchRow = document.createElement('div');
  swatchRow.className = 'swatch-row';
  for (const hex of preset.swatches) {
    const dot = document.createElement('span');
    dot.className = 'swatch';
    dot.style.backgroundColor = hex;
    swatchRow.appendChild(dot);
  }

  const name = document.createElement('span');
  name.className = 'preset-name';
  name.textContent = preset.name;

  const scene = document.createElement('span');
  scene.className = 'preset-scene';
  scene.textContent = preset.scene;

  btn.append(swatchRow, name, scene);
  btn.addEventListener('click', () => {
    state.presetId = preset.id;
    state.categoryId = preset.category;
    state.barePreview = false;
    state.overrides = emptyOverrides();
    // Re-enable primary makeup switches when choosing a fresh look (keep lens & master intensity)
    state.controls.enableBase = true;
    state.controls.enableBrow = true;
    state.controls.enableEye = true;
    state.controls.enableLip = true;
    state.controls.enableBlush = true;
    els.baseSwitch.checked = true;
    els.browSwitch.checked = true;
    els.eyeSwitch.checked = true;
    els.lipSwitch.checked = true;
    els.blushSwitch.checked = true;
    syncAllUI();
    scheduleRender();
  });
  return btn;
}

function renderPresetGrid() {
  const list = getPresetsByCategory(state.categoryId);
  els.presetGrid.innerHTML = '';
  for (const preset of list) {
    els.presetGrid.appendChild(createPresetCard(preset));
  }
}

function buildChipRow(container, options, activeId, onPick) {
  container.innerHTML = '';
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-chip';
    btn.textContent = opt.label;
    btn.setAttribute('aria-pressed', String(activeId === opt.id));
    btn.addEventListener('click', () => {
      onPick(opt.id);
      syncAllUI();
      scheduleRender();
    });
    container.appendChild(btn);
  }
}

function buildSwatchPill({ color, short, ariaLabel, title, pressed, onClick }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'swatch-pill';
  btn.title = title;
  btn.setAttribute('aria-label', ariaLabel);
  btn.setAttribute('aria-pressed', String(pressed));

  const circle = document.createElement('span');
  circle.className = 'swatch-circle';
  circle.style.backgroundColor = color;

  const label = document.createElement('span');
  label.className = 'swatch-name';
  label.textContent = short;

  btn.append(circle, label);
  btn.addEventListener('click', onClick);
  return btn;
}

function renderMixPalette() {
  const eff = getEffectivePreset();

  // Foundation shades & finishes
  els.foundationPalette.innerHTML = '';
  const activeFoundation = getFoundationShadeById(eff.base.shadeId);
  els.activeFoundationName.textContent = state.overrides.foundationShadeId && activeFoundation
    ? `${activeFoundation.name}（再按還原）`
    : (activeFoundation ? `預設：${activeFoundation.name}` : '跟隨妝容');
  for (const shade of FOUNDATION_SHADES) {
    els.foundationPalette.appendChild(buildSwatchPill({
      color: shade.hex,
      short: shade.short,
      title: `${shade.name}（${shade.desc}）`,
      ariaLabel: `粉底色號 ${shade.name}`,
      pressed: eff.base.shadeId === shade.id,
      onClick: () => {
        state.overrides.foundationShadeId = state.overrides.foundationShadeId === shade.id ? null : shade.id;
        syncAllUI();
        scheduleRender();
      },
    }));
  }
  buildChipRow(els.foundationFinishChips, FOUNDATION_FINISHES, eff.base.finish || 'dewy', (id) => {
    state.overrides.foundationFinish = id;
  });

  // Independent Brow styles & shades
  buildChipRow(els.browStyleChips, BROW_STYLES, eff.brows?.style || 'softMist', (id) => {
    state.overrides.browStyle = id;
  });
  els.browPalette.innerHTML = '';
  const activeBrowShade = state.overrides.browShadeId ? getBrowShadeById(state.overrides.browShadeId) : null;
  els.activeBrowShadeName.textContent = activeBrowShade
    ? `${activeBrowShade.name}（再按還原）`
    : '跟隨妝容';
  for (const shade of BROW_SHADES) {
    els.browPalette.appendChild(buildSwatchPill({
      color: shade.color,
      short: shade.short,
      title: shade.name,
      ariaLabel: `眉色 ${shade.name}`,
      pressed: state.overrides.browShadeId === shade.id,
      onClick: () => {
        state.overrides.browShadeId = state.overrides.browShadeId === shade.id ? null : shade.id;
        syncAllUI();
        scheduleRender();
      },
    }));
  }

  // 10-shade lipstick palette
  els.lipPalette.innerHTML = '';
  const activeShade = state.overrides.lipShadeId ? getLipShadeById(state.overrides.lipShadeId) : null;
  els.activeLipShadeName.textContent = activeShade ? `${activeShade.name}（再按還原）` : '跟隨妝容';
  for (const shade of LIP_SHADES) {
    els.lipPalette.appendChild(buildSwatchPill({
      color: shade.color,
      short: shade.short,
      title: shade.name,
      ariaLabel: `口紅色號 ${shade.name}`,
      pressed: state.overrides.lipShadeId === shade.id,
      onClick: () => {
        state.overrides.lipShadeId = state.overrides.lipShadeId === shade.id ? null : shade.id;
        syncAllUI();
        scheduleRender();
      },
    }));
  }

  buildChipRow(els.eyelinerChips, EYELINER_STYLES, eff.eyeliner.style, (id) => {
    state.overrides.eyelinerStyle = id;
  });
  buildChipRow(els.lashChips, LASH_STYLES, eff.lashes.style, (id) => {
    state.overrides.lashStyle = id;
  });
  buildChipRow(els.lipFinishChips, LIP_FINISHES, eff.lip.finish, (id) => {
    state.overrides.lipFinish = id;
  });
  buildChipRow(els.blushChips, BLUSH_STYLES, eff.blush.style, (id) => {
    state.overrides.blushStyle = id;
  });

  els.shimmerToggleBtn.setAttribute('aria-pressed', String(Boolean(eff.eyeshadow?.shimmer?.enabled)));
  els.lowerDropToggleBtn.setAttribute('aria-pressed', String((eff.eyeshadow?.lowerDrop?.strength ?? 0) > 0.05));
  els.moleToggleBtn.setAttribute('aria-pressed', String(Boolean(eff.accents?.mole)));
  els.frecklesToggleBtn.setAttribute('aria-pressed', String(Boolean(eff.accents?.freckles)));
  els.gemsToggleBtn.setAttribute('aria-pressed', String(Boolean(eff.accents?.gems)));
}

function updatePresetSelectionUI() {
  for (const btn of document.querySelectorAll('.preset-card')) {
    btn.setAttribute('aria-pressed', String(!state.barePreview && btn.dataset.presetId === state.presetId));
  }
  els.bareHoldBtn.setAttribute('aria-pressed', String(state.barePreview));
  const preset = getPresetById(state.presetId);
  els.currentPresetMeta.textContent = state.barePreview
    ? '目前：素顏原圖'
    : `目前：${preset.name}`;
  syncSplitUI();
  syncOverviewToggles();
  updateTabDirtyDots();
}

function syncAllUI() {
  renderSkinAnalysisBar();
  renderCategoryTabs();
  renderPresetGrid();
  renderMixPalette();
  updatePresetSelectionUI();
  syncActionLabels();
}

function renderCurrentFrame({ compositeOnly = false } = {}) {
  state.cameraControlsDirty = true;
  if (state.mode !== 'photo' || !state.photoCanvas) return;
  const w = state.photoCanvas.width;
  const h = state.photoCanvas.height;
  if (els.outputCanvas.width !== w || els.outputCanvas.height !== h) {
    els.outputCanvas.width = w;
    els.outputCanvas.height = h;
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;
  }
  if (compositeOnly && pipeline.cacheKey === getPhotoCacheKey()) {
    pipeline.renderCompositeOnly(outCtx, w, h, getEffectiveSplit());
    return;
  }
  pipeline.render({
    targetCtx: outCtx,
    source: state.photoCanvas,
    width: w,
    height: h,
    detection: state.photoDetection,
    preset: getEffectivePreset(),
    controls: state.controls,
    mirror: false,
    splitRatio: getEffectiveSplit(),
    reuseCacheKey: getPhotoCacheKey(),
  });
}

function scheduleRender({ compositeOnly = false } = {}) {
  if (state.mode === 'camera') {
    state.cameraControlsDirty = true;
    return;
  }
  if (state.pendingRenderRaf !== null) return;
  state.pendingRenderRaf = requestAnimationFrame(() => {
    state.pendingRenderRaf = null;
    renderCurrentFrame({ compositeOnly });
  });
}

function prewarmEngineInBackground() {
  if (tracker.imageLandmarker) {
    markOfflineReady();
    return;
  }
  window.setTimeout(() => {
    if (tracker.imageLandmarker) {
      markOfflineReady();
      return;
    }
    if (els.offlineBadgeText) els.offlineBadgeText.textContent = '載入離線引擎中…';
    tracker.initImage()
      .then(() => markOfflineReady())
      .catch(() => {
        if (els.offlineBadgeText) els.offlineBadgeText.textContent = '素顏不上傳・本機運行';
      });
  }, 300);
}

async function setPhotoSource(canvasSource, isDemo = false, requestId = null) {
  const reqId = requestId ?? ++state.photoRequestId;
  const msg = tracker.imageLandmarker
    ? '正在分析這張照片的五官與膚色（本機運算不上傳）…'
    : '首次下載本機離線 AI 引擎（約 13 MB，僅需一次，完成後開飛航也能用）…';
  setLoading(true, msg);
  try {
    const det = await tracker.detectImage(canvasSource);
    if (reqId !== state.photoRequestId || state.mode !== 'photo') return;

    markOfflineReady();
    state.photoCanvas = canvasSource;
    state.photoDetection = det;
    state.photoVersion += 1;
    state.usingDemo = isDemo;
    state.skinAnalysis = det ? analyzeSkinTone(canvasSource, det.landmarks) : null;
    syncActionLabels();
    pipeline.invalidateCache();

    if (!det) showStatus('未偵測到清晰正臉，請換一張正面自然光照片試試。', 5000);
    else showStatus('');

    renderSkinAnalysisBar();
    updateTabDirtyDots();
    renderCurrentFrame();
  } catch (err) {
    if (reqId !== state.photoRequestId) return;
    console.error('Face detect failed:', err);
    showStatus('辨識引擎載入失敗，請重新整理後再試。', 5000);
  } finally {
    if (reqId === state.photoRequestId) setLoading(false);
  }
}

async function loadDemoPhoto() {
  const reqId = ++state.photoRequestId;
  setLoading(true, '正在載入本機範例素顏照…');
  try {
    const [img, demoDet] = await Promise.all([
      loadImageUrl('./assets/demo-bareface.jpg'),
      fetch('./assets/demo-landmarks.json')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]);
    if (reqId !== state.photoRequestId || state.mode !== 'photo') return;
    const normalized = await decodeAndNormalizeImage(img);
    if (demoDet?.landmarks?.length >= 468) {
      state.photoCanvas = normalized;
      state.photoDetection = demoDet;
      state.photoVersion += 1;
      state.usingDemo = true;
      state.skinAnalysis = analyzeSkinTone(normalized, demoDet.landmarks);
      syncActionLabels();
      pipeline.invalidateCache();
      showStatus('');
      renderSkinAnalysisBar();
      updateTabDirtyDots();
      renderCurrentFrame();
      setLoading(false);
      prewarmEngineInBackground();
      return;
    }
    await setPhotoSource(normalized, true, reqId);
  } catch (err) {
    if (reqId !== state.photoRequestId) return;
    console.error('Demo load failed:', err);
    setLoading(false);
    showStatus('範例照載入失敗，請直接上傳您的照片試玩。');
  }
}

function handleCameraFrame({ video, frameChanged, timestamp }) {
  const { w, h } = computeBoundedSize(video.videoWidth, video.videoHeight);
  if (els.outputCanvas.width !== w || els.outputCanvas.height !== h) {
    els.outputCanvas.width = w;
    els.outputCanvas.height = h;
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;
    state.cameraControlsDirty = true;
  }
  if (frameChanged) {
    try {
      state.lastCameraDetection = tracker.detectVideo(video, timestamp);
    } catch (err) {
      console.warn('detectVideo transient error:', err);
    }
    if (!state.lastCameraDetection) showStatus('請將臉部置於畫面中央，保持光線均勻。');
    else showStatus('');
  }
  if (frameChanged || state.cameraControlsDirty) {
    pipeline.render({
      targetCtx: outCtx,
      source: video,
      width: w,
      height: h,
      detection: state.lastCameraDetection,
      preset: getEffectivePreset(),
      controls: state.controls,
      mirror: true,
      splitRatio: getEffectiveSplit(),
      reuseCacheKey: null,
    });
    state.cameraControlsDirty = false;
  }
}

async function startCamera() {
  if (!camera.isSupported()) {
    showStatus('此瀏覽器不支援相機存取，請改用 Safari / Chrome 或上傳照片試妝。', 5000);
    await switchMode('photo');
    return;
  }
  const camMsg = tracker.videoLandmarker
    ? '正在開啟本機 AR 鏡頭…'
    : '正在開啟鏡頭並準備本機離線 AI 引擎（素顏不上傳）…';
  setLoading(true, camMsg);
  try {
    const res = await camera.start(() => state.mode === 'camera');
    if (!res.active) return;
    await tracker.initVideo();
    if (state.mode !== 'camera') {
      camera.stop();
      return;
    }
    markOfflineReady();
    state.cameraControlsDirty = true;
    pipeline.invalidateCache();
    setLoading(false);
    camera.startLoop(res.sessionId, handleCameraFrame, () => {
      showStatus('相機已中斷，請重新切換即時鏡頭。', 5000);
    });
  } catch (err) {
    console.error('Camera start failed:', err);
    setLoading(false);
    await switchMode('photo');
    showStatus('無法取得相機權限，請改用「上傳素顏照」試妝。', 5000);
  }
}

async function switchMode(nextMode) {
  if (state.mode === nextMode) return;
  state.mode = nextMode;
  els.modePhotoBtn.setAttribute('aria-pressed', String(nextMode === 'photo'));
  els.modeCameraBtn.setAttribute('aria-pressed', String(nextMode === 'camera'));
  syncActionLabels();
  if (nextMode === 'camera') {
    state.photoRequestId += 1;
    await startCamera();
  } else {
    camera.stop();
    tracker.resetStabilizer();
    state.lastCameraDetection = null;
    pipeline.invalidateCache();
    if (state.photoCanvas) renderCurrentFrame();
    else await loadDemoPhoto();
  }
}

function getActiveSourceSnapshot() {
  if (state.mode === 'camera' && els.cameraVideo.readyState >= 2 && state.lastCameraDetection) {
    const { w, h } = computeBoundedSize(els.cameraVideo.videoWidth, els.cameraVideo.videoHeight);
    const snap = document.createElement('canvas');
    snap.width = w;
    snap.height = h;
    snap.getContext('2d').drawImage(els.cameraVideo, 0, 0, w, h);
    return { source: snap, width: w, height: h, detection: state.lastCameraDetection, mirror: true };
  }
  if (state.photoCanvas && state.photoDetection) {
    return { source: state.photoCanvas, width: state.photoCanvas.width, height: state.photoCanvas.height, detection: state.photoDetection, mirror: false };
  }
  return null;
}

function requiredCollageCount() {
  return state.includeBareFirst ? 3 : 4;
}

function refreshCollageModal() {
  const needed = requiredCollageCount();
  const count = state.collageIds.length;
  const ready = count === needed;
  els.collagePickStatus.textContent = ready
    ? `已選 ${count} / ${needed} 種妝感`
    : `請再選 ${needed - count} 種妝感（目前 ${count} / ${needed}）`;
  els.collagePickStatus.className = ready ? '' : 'collage-count-warn';
  els.downloadCollageBtn.disabled = !ready;
  els.shareCollageBtn.disabled = !ready;
  if (!ready) return;

  const snap = getActiveSourceSnapshot();
  if (!snap) return;

  const tiles = state.includeBareFirst
    ? [{ id: '__bare__', label: '素顏原圖', badgeText: 'BEFORE' }, ...state.collageIds.slice(0, 3).map((id) => {
        const p = getPresetById(id);
        return { id, label: p.name, swatches: p.swatches };
      })]
    : state.collageIds.slice(0, 4).map((id) => {
        const p = getPresetById(id);
        return { id, label: p.name, swatches: p.swatches };
      });

  const collageControls = { ...state.controls, intensity: Math.max(0.75, state.controls.intensity) };
  const collageCanvas = exportCollageCanvas({
    title: '幫我選！哪一款明星妝造最適合我？',
    subtitle: '這週約會／上班／派對，你們投票幾號？',
    footer: 'Made by PureAnvil 免費試妝鏡・$0 免註冊・素顏零上傳',
    tiles,
    renderTile: (tCtx, tile, w, h) => {
      if (tile.id === '__bare__') {
        pipeline.render({
          targetCtx: tCtx,
          source: snap.source,
          width: w,
          height: h,
          detection: snap.detection,
          preset: null,
          controls: { ...collageControls, intensity: 0 },
          mirror: snap.mirror,
          splitRatio: 1,
          reuseCacheKey: null,
        });
      } else {
        pipeline.render({
          targetCtx: tCtx,
          source: snap.source,
          width: w,
          height: h,
          detection: snap.detection,
          preset: getPresetById(tile.id),
          controls: collageControls,
          mirror: snap.mirror,
          splitRatio: 0,
          reuseCacheKey: null,
        });
      }
    },
  });
  pipeline.invalidateCache();
  state.collageDataUrl = collageCanvas.toDataURL('image/png');
  els.collagePreviewImg.src = state.collageDataUrl;
  state.collageBlobPromise = new Promise((resolve) => collageCanvas.toBlob((blob) => resolve(blob), 'image/png'));
}

function openCollageModal() {
  if (!getActiveSourceSnapshot()) {
    showStatus('請等待人臉偵測完成後再產生對比圖。', 3500);
    return;
  }
  const needed = requiredCollageCount();
  if (state.collageIds.length > needed) state.collageIds = state.collageIds.slice(0, needed);
  renderCollagePicks();
  refreshCollageModal();
  if (!els.collageDialog.open) els.collageDialog.showModal();
}

function renderCollagePicks() {
  const needed = requiredCollageCount();
  els.collagePicks.innerHTML = '';
  for (const preset of MAKEUP_PRESETS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'pick-chip';
    chip.textContent = preset.name;
    const selected = state.collageIds.includes(preset.id);
    chip.setAttribute('aria-pressed', String(selected));
    chip.addEventListener('click', () => {
      if (selected) state.collageIds = state.collageIds.filter((id) => id !== preset.id);
      else if (state.collageIds.length < needed) state.collageIds = [...state.collageIds, preset.id];
      else state.collageIds = [...state.collageIds.slice(1), preset.id];
      renderCollagePicks();
      refreshCollageModal();
    });
    els.collagePicks.appendChild(chip);
  }
}

function downloadDataUrl(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function saveCurrentSingle() {
  const snap = getActiveSourceSnapshot();
  if (!snap) {
    showStatus('請等待人臉偵測完成後再儲存照片。', 3500);
    return;
  }
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = snap.width;
  exportCanvas.height = snap.height;
  pipeline.render({
    targetCtx: exportCanvas.getContext('2d'),
    source: snap.source,
    width: snap.width,
    height: snap.height,
    detection: snap.detection,
    preset: getEffectivePreset(),
    controls: state.controls,
    mirror: snap.mirror,
    splitRatio: 0,
    reuseCacheKey: null,
  });
  pipeline.invalidateCache();
  downloadDataUrl(exportCanvas.toDataURL('image/png'), `pureanvil-makeup-${state.presetId}.png`);
  showStatus(state.mode === 'camera' ? '已定格儲存照片！' : '已儲存完妝照片！', 2500);
}

function resetAllMakeup() {
  state.barePreview = false;
  state.showCompare = false;
  state.splitRatio = 0.5;
  state.overrides = emptyOverrides();
  state.controls = defaultControls();
  els.compareSwitch.checked = false;
  els.masterIntensity.value = '85';
  els.masterIntensityVal.textContent = '85%';
  els.coverageSlider.value = '65';
  els.coverageVal.textContent = '65%';
  els.concealerSlider.value = '55';
  els.concealerVal.textContent = '55%';
  els.baseSlider.value = '100';
  els.baseVal.textContent = '100%';
  els.browSlider.value = '100';
  els.browVal.textContent = '100%';
  els.eyeSlider.value = '100';
  els.eyeVal.textContent = '100%';
  els.lensSlider.value = '75';
  els.lensVal.textContent = '75%';
  els.lipSlider.value = '100';
  els.lipVal.textContent = '100%';
  els.blushSlider.value = '100';
  els.blushVal.textContent = '100%';
  els.baseSwitch.checked = true;
  els.browSwitch.checked = true;
  els.eyeSwitch.checked = true;
  els.lensSwitch.checked = false;
  els.lipSwitch.checked = true;
  els.blushSwitch.checked = true;
  for (const s of [
    els.masterIntensity, els.coverageSlider, els.concealerSlider, els.baseSlider,
    els.browSlider, els.eyeSlider, els.lensSlider, els.lipSlider, els.blushSlider,
  ]) syncSlider(s);
  syncAllUI();
  scheduleRender();
}

function bindSplitControls() {
  const updateFromClientX = (clientX) => {
    const rect = els.canvasFrame.getBoundingClientRect();
    if (rect.width <= 0) return;
    state.splitRatio = Math.min(0.96, Math.max(0.04, (clientX - rect.left) / rect.width));
    syncSplitUI();
    scheduleRender({ compositeOnly: true });
  };

  let dragging = false;
  els.splitHandle.addEventListener('pointerdown', (e) => {
    dragging = true;
    els.splitHandle.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  });
  els.splitHandle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });
  const endDrag = () => { dragging = false; };
  els.splitHandle.addEventListener('pointerup', endDrag);
  els.splitHandle.addEventListener('pointercancel', endDrag);

  els.splitHandle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.1 : 0.04;
    if (e.key === 'ArrowLeft') {
      state.splitRatio = Math.max(0.04, state.splitRatio - step);
    } else if (e.key === 'ArrowRight') {
      state.splitRatio = Math.min(0.96, state.splitRatio + step);
    } else {
      return;
    }
    e.preventDefault();
    syncSplitUI();
    scheduleRender({ compositeOnly: true });
  });
}

function bindBareHoldButton() {
  // Pure hold-to-compare: never gets accidentally stuck in bare mode on short tap
  const startBare = (e) => {
    if (e.type === 'pointerdown' && e.button !== 0) return;
    state.barePreview = true;
    updatePresetSelectionUI();
    scheduleRender({ compositeOnly: true });
  };
  const endBare = () => {
    if (!state.barePreview) return;
    state.barePreview = false;
    updatePresetSelectionUI();
    scheduleRender({ compositeOnly: true });
  };

  els.bareHoldBtn.addEventListener('pointerdown', startBare);
  els.bareHoldBtn.addEventListener('pointerup', endBare);
  els.bareHoldBtn.addEventListener('pointercancel', endBare);
  els.bareHoldBtn.addEventListener('pointerleave', endBare);
  els.bareHoldBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startBare(e);
    }
  });
  els.bareHoldBtn.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') endBare();
  });
  els.bareHoldBtn.addEventListener('blur', endBare);
}

function bindControls() {
  // 7-tab studio navigation
  for (const btn of els.studioTabs.querySelectorAll('.studio-tab-btn')) {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  }

  els.modePhotoBtn.addEventListener('click', () => switchMode('photo'));
  els.modeCameraBtn.addEventListener('click', () => switchMode('camera'));

  els.photoUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reqId = ++state.photoRequestId;
    if (state.mode !== 'photo') await switchMode('photo');
    try {
      const normalized = await decodeAndNormalizeImage(file);
      await setPhotoSource(normalized, false, reqId);
    } catch (err) {
      if (reqId === state.photoRequestId) {
        console.error('Upload decode failed:', err);
        showStatus('無法讀取這張照片，請改試 JPG 或 PNG 圖檔。', 4500);
      }
    }
  });

  els.useDemoBtn.addEventListener('click', async () => {
    if (state.mode !== 'photo') await switchMode('photo');
    await loadDemoPhoto();
  });

  els.compareSwitch.addEventListener('change', () => {
    state.showCompare = els.compareSwitch.checked;
    syncSplitUI();
    scheduleRender({ compositeOnly: true });
  });

  els.applySkinRecBtn.addEventListener('click', () => {
    if (!state.skinAnalysis) return;
    state.overrides.foundationShadeId = state.skinAnalysis.shadeId;
    state.controls.enableBase = true;
    els.baseSwitch.checked = true;
    syncAllUI();
    scheduleRender();
    showStatus(`已套用推薦色號：${state.skinAnalysis.recommendedShadeName}`, 2600);
  });

  const sliderBindings = [
    [els.masterIntensity, (v) => { state.controls.intensity = v / 100; els.masterIntensityVal.textContent = `${v}%`; }],
    [els.coverageSlider, (v) => { state.controls.coverage = v / 100; els.coverageVal.textContent = `${v}%`; }],
    [els.concealerSlider, (v) => { state.controls.concealer = v / 100; els.concealerVal.textContent = `${v}%`; }],
    [els.baseSlider, (v) => { state.controls.base = v / 100; els.baseVal.textContent = `${v}%`; }],
    [els.browSlider, (v) => { state.controls.brow = v / 100; els.browVal.textContent = `${v}%`; }],
    [els.eyeSlider, (v) => { state.controls.eye = v / 100; els.eyeVal.textContent = `${v}%`; }],
    [els.lensSlider, (v) => { state.controls.lens = v / 100; els.lensVal.textContent = `${v}%`; }],
    [els.lipSlider, (v) => { state.controls.lip = v / 100; els.lipVal.textContent = `${v}%`; }],
    [els.blushSlider, (v) => { state.controls.blush = v / 100; els.blushVal.textContent = `${v}%`; }],
  ];
  for (const [slider, apply] of sliderBindings) {
    syncSlider(slider);
    slider.addEventListener('input', () => {
      syncSlider(slider);
      apply(Number(slider.value));
      scheduleRender();
    });
  }

  const switchBindings = [
    [els.baseSwitch, 'enableBase'],
    [els.browSwitch, 'enableBrow'],
    [els.eyeSwitch, 'enableEye'],
    [els.lensSwitch, 'enableLens'],
    [els.lipSwitch, 'enableLip'],
    [els.blushSwitch, 'enableBlush'],
  ];
  for (const [sw, key] of switchBindings) {
    sw.addEventListener('change', () => {
      state.controls[key] = sw.checked;
      syncOverviewToggles();
      updateTabDirtyDots();
      scheduleRender();
    });
  }

  // Overview chips inside Tuner pane mirror the 6 part switches
  for (const btn of els.overviewToggleGrid.querySelectorAll('.overview-chip')) {
    btn.addEventListener('click', () => {
      const sw = document.getElementById(btn.dataset.toggleSwitch);
      if (!sw) return;
      sw.checked = !sw.checked;
      sw.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  els.shimmerToggleBtn.addEventListener('click', () => {
    const eff = getEffectivePreset();
    state.overrides.forceShimmer = !eff.eyeshadow?.shimmer?.enabled;
    syncAllUI();
    scheduleRender();
  });
  els.lowerDropToggleBtn.addEventListener('click', () => {
    const eff = getEffectivePreset();
    state.overrides.forceLowerDrop = (eff.eyeshadow?.lowerDrop?.strength ?? 0) <= 0.05;
    syncAllUI();
    scheduleRender();
  });
  els.moleToggleBtn.addEventListener('click', () => {
    state.overrides.mole = !getEffectivePreset().accents?.mole;
    syncAllUI();
    scheduleRender();
  });
  els.frecklesToggleBtn.addEventListener('click', () => {
    state.overrides.freckles = !getEffectivePreset().accents?.freckles;
    syncAllUI();
    scheduleRender();
  });
  els.gemsToggleBtn.addEventListener('click', () => {
    state.overrides.gems = !getEffectivePreset().accents?.gems;
    syncAllUI();
    scheduleRender();
  });

  els.collageBtn.addEventListener('click', () => openCollageModal());
  els.mobileCollageBtn.addEventListener('click', () => openCollageModal());
  els.saveSingleBtn.addEventListener('click', () => saveCurrentSingle());
  els.mobileSaveBtn.addEventListener('click', () => saveCurrentSingle());
  els.resetBtn.addEventListener('click', () => resetAllMakeup());
  els.mobileResetBtn.addEventListener('click', () => resetAllMakeup());
  els.tunerResetBtn.addEventListener('click', () => resetAllMakeup());

  els.bareFirstSwitch.addEventListener('change', () => {
    state.includeBareFirst = els.bareFirstSwitch.checked;
    const needed = requiredCollageCount();
    if (state.includeBareFirst && state.collageIds.length > 3) state.collageIds = state.collageIds.slice(0, 3);
    else if (!state.includeBareFirst && state.collageIds.length < 4) {
      const missing = MAKEUP_PRESETS.find((p) => !state.collageIds.includes(p.id));
      if (missing) state.collageIds = [...state.collageIds, missing.id];
    }
    if (state.collageIds.length > needed) state.collageIds = state.collageIds.slice(0, needed);
    renderCollagePicks();
    refreshCollageModal();
  });

  els.downloadCollageBtn.addEventListener('click', () => {
    if (!state.collageDataUrl || els.downloadCollageBtn.disabled) return;
    downloadDataUrl(state.collageDataUrl, 'pureanvil-4-star-looks.png');
  });

  els.shareCollageBtn.addEventListener('click', async () => {
    if (els.shareCollageBtn.disabled) return;
    const blob = state.collageBlobPromise ? await state.collageBlobPromise : null;
    if (blob && navigator.canShare) {
      const file = new File([blob], 'pureanvil-4-star-looks.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '幫我選！哪一款明星妝造最適合我？',
            text: '我用 PureAnvil 免費試妝鏡試了 4 款明星妝造，你們覺得幾號最適合我？',
          });
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }
    }
    if (state.collageDataUrl) {
      downloadDataUrl(state.collageDataUrl, 'pureanvil-4-star-looks.png');
      showStatus('已下載對比圖，可直接傳到 LINE 問閨蜜！', 3200);
    }
  });

  els.privacyInfoBtn.addEventListener('click', () => els.aboutDialog.showModal());
  els.installGuideBtn.addEventListener('click', () => els.installDialog.showModal());
  els.dismissInAppBtn.addEventListener('click', () => { els.inAppBanner.hidden = true; });
  for (const closeBtn of document.querySelectorAll('[data-close]')) {
    closeBtn.addEventListener('click', () => document.getElementById(closeBtn.dataset.close)?.close());
  }

  document.addEventListener('visibilitychange', () => {
    if (state.mode !== 'camera') return;
    if (document.hidden) camera.pauseLoop();
    else {
      state.cameraControlsDirty = true;
      camera.resumeLoop(handleCameraFrame, () => showStatus('相機已中斷，請重新切換即時鏡頭。', 5000));
    }
  });

  attachDialogHelpers(els.collageDialog);
  attachDialogHelpers(els.installDialog);
  attachDialogHelpers(els.aboutDialog);
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW registration skipped:', err));
}

detectInAppBrowser();
syncAllUI();
bindSplitControls();
bindBareHoldButton();
bindControls();
loadDemoPhoto();
