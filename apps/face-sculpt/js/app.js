import { FaceTracker } from '../../makeup-ar/js/core/face-tracker.js';
import {
  CameraController,
  computeBoundedSize,
  decodeAndNormalizeImage,
  loadImageUrl,
} from '../../makeup-ar/js/core/media-controller.js';
import { exportCollageCanvas } from '../../makeup-ar/js/core/collage-exporter.js';
import {
  SCULPT_TABS,
  SCULPT_SLIDERS,
  SCULPT_PRESETS,
  STYLE_PREFS,
  emptyParams,
  getPresetById,
  getTopConcerns,
  getTierClass,
  getSeverityLabel,
  evaluateGuardrails,
} from './sculpt-presets.js?v=19';
import { SculptPipeline } from './sculpt-pipeline.js?v=19';
import { GNM3DEngine } from './gnm-3d-engine.js?v=19';
import { evaluateScanPose, drawScanReticle } from './scan-guide.js?v=19';
import { exportConsultCard, drawFaceAwareCover } from './consult-card-exporter.js?v=19';
import { analyzeFacialProportions } from './proportion-analyzer.js?v=19';

const DEMO_IMG = '../makeup-ar/assets/demo-bareface.jpg';
const DEMO_LM = '../makeup-ar/assets/demo-landmarks.json';

const state = {
  mode: 'photo', // 'photo' | '3d' | 'camera'
  activeTab: 'presets',
  activePresetId: null,
  params: emptyParams(),
  master: 1.0,
  preference: STYLE_PREFS[0],
  barePreview: false,
  showCompare: false,
  showGuides: false,
  splitRatio: 0.5,
  usingDemo: true,
  photoVersion: 0,
  fittedPhotoVersion: -1,
  photoRequestId: 0,
  cameraDirty: true,
  photoCanvas: null,
  photoDetection: null,
  sideCanvas: null,
  sideDetection: null,
  lastCameraDetection: null,
  proportionReport: null,
  dynamicPresets: SCULPT_PRESETS,
  lastCameraPropTs: 0,
  // Guided 2-step camera 3D scan state
  scanStep: null, // null | 'front' | 'side'
  scanHoldStart: 0,
  scanFrontSnap: null,
  pendingRaf: null,
  // 3D GNM Head orbit state
  view3DMode: 'photo', // 'photo' | 'clay' | 'heatmap'
  showHair: true,
  yawDeg: 0,
  pitchDeg: 0,
  zoom3D: 1.0,
  targetYawDeg: 0,
  targetPitchDeg: 0,
  orbitAnimRaf: null,
  sculpt3DDirty: true,
  shown3DProfileHint: false,
  consultDataUrl: '',
  consultBlobPromise: null,
  collageDataUrl: '',
  collageBlobPromise: null,
};

const els = {
  inAppBanner: document.getElementById('inAppBanner'),
  dismissInAppBtn: document.getElementById('dismissInAppBtn'),
  privacyInfoBtn: document.getElementById('privacyInfoBtn'),
  mobilePrivacyBtn: document.getElementById('mobilePrivacyBtn'),
  offlineBadgeText: document.getElementById('offlineBadgeText'),
  installGuideBtn: document.getElementById('installGuideBtn'),
  mobileCollageBtn: document.getElementById('mobileCollageBtn'),
  mobileConsultBtn: document.getElementById('mobileConsultBtn'),
  mobileResetBtn: document.getElementById('mobileResetBtn'),
  modePhotoBtn: document.getElementById('modePhotoBtn'),
  mode3DBtn: document.getElementById('mode3DBtn'),
  modeCameraBtn: document.getElementById('modeCameraBtn'),
  photoUpload: document.getElementById('photoUpload'),
  sideUploadWrap: document.getElementById('sideUploadWrap'),
  sidePhotoUpload: document.getElementById('sidePhotoUpload'),
  canvasFrame: document.getElementById('canvasFrame'),
  outputCanvas: document.getElementById('outputCanvas'),
  cameraVideo: document.getElementById('cameraVideo'),
  studio3DBar: document.getElementById('studio3DBar'),
  cameraScanBar: document.getElementById('cameraScanBar'),
  splitLine: document.getElementById('splitLine'),
  splitHandle: document.getElementById('splitHandle'),
  beforeTag: document.getElementById('beforeTag'),
  afterTag: document.getElementById('afterTag'),
  angleGuidePill: document.getElementById('angleGuidePill'),
  guardrailBanner: document.getElementById('guardrailBanner'),
  stageStatus: document.getElementById('stageStatus'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),
  bareHoldBtn: document.getElementById('bareHoldBtn'),
  capture3DBtn: document.getElementById('capture3DBtn'),
  cancelScanBtn: document.getElementById('cancelScanBtn'),
  compareToggleWrap: document.getElementById('compareToggleWrap'),
  compareSwitch: document.getElementById('compareSwitch'),
  hairToggleWrap: document.getElementById('hairToggleWrap'),
  hairSwitch: document.getElementById('hairSwitch'),
  guidesSwitch: document.getElementById('guidesSwitch'),
  currentMeta: document.getElementById('currentMeta'),
  studioTabs: document.getElementById('studioTabs'),
  proportionGrid: document.getElementById('proportionGrid'),
  proportionSourceTag: document.getElementById('proportionSourceTag'),
  presetGrid: document.getElementById('presetGrid'),
  presetBasisBox: document.getElementById('presetBasisBox'),
  masterSlider: document.getElementById('masterSlider'),
  masterVal: document.getElementById('masterVal'),
  consultBtn: document.getElementById('consultBtn'),
  collageBtn: document.getElementById('collageBtn'),
  resetBtn: document.getElementById('resetBtn'),
  resetDialog: document.getElementById('resetDialog'),
  resetParamsOnlyBtn: document.getElementById('resetParamsOnlyBtn'),
  resetFullFreshBtn: document.getElementById('resetFullFreshBtn'),
  consultDialog: document.getElementById('consultDialog'),
  prefChips: document.getElementById('prefChips'),
  consultPreviewImg: document.getElementById('consultPreviewImg'),
  shareConsultBtn: document.getElementById('shareConsultBtn'),
  downloadConsultBtn: document.getElementById('downloadConsultBtn'),
  collageDialog: document.getElementById('collageDialog'),
  collagePreviewImg: document.getElementById('collagePreviewImg'),
  shareCollageBtn: document.getElementById('shareCollageBtn'),
  downloadCollageBtn: document.getElementById('downloadCollageBtn'),
  installDialog: document.getElementById('installDialog'),
  aboutDialog: document.getElementById('aboutDialog'),
};

const outCtx = els.outputCanvas.getContext('2d');
const tracker = new FaceTracker({
  wasmBase: '../makeup-ar/vendor/mediapipe/wasm',
  modelPath: '../makeup-ar/vendor/mediapipe/face_landmarker.task',
});
const camera = new CameraController(els.cameraVideo);
const pipeline = new SculptPipeline();
const gnm3d = new GNM3DEngine();
const sliderInputs = {};
const sliderBadges = {};
const sliderResets = {};
const sliderRows = {};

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

function syncSliderFill(el) {
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  const val = Number(el.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  if (min < 0 && max > 0) {
    const zeroPct = ((0 - min) / (max - min)) * 100;
    const start = Math.min(zeroPct, pct);
    const end = Math.max(zeroPct, pct);
    el.style.setProperty('--slider-start', `${start.toFixed(1)}%`);
    el.style.setProperty('--slider-end', `${end.toFixed(1)}%`);
  } else {
    el.style.setProperty('--slider-start', '0%');
    el.style.setProperty('--slider-end', `${pct.toFixed(1)}%`);
  }
}

function syncSplitUI() {
  const is3D = state.mode === '3d';
  const showSplit = !is3D && state.showCompare && !state.barePreview;
  els.splitLine.hidden = !showSplit;
  els.afterTag.hidden = !showSplit;
  els.beforeTag.hidden = !showSplit && !state.barePreview;
  els.compareToggleWrap.hidden = is3D;
  els.hairToggleWrap.hidden = !(is3D && state.view3DMode === 'photo');
  els.cameraScanBar.hidden = state.mode !== 'camera';
  els.cancelScanBtn.hidden = !state.scanStep;
  els.sideUploadWrap.hidden = !is3D;
  els.sideUploadWrap.classList.toggle('has-side', Boolean(state.sideCanvas && state.sideDetection));
  els.sideUploadWrap.querySelector('span').textContent = state.sideCanvas ? '✓ 側臉深度' : '+ 側臉深度';
  els.studio3DBar.hidden = !is3D;
  els.canvasFrame.classList.toggle('mode-3d', is3D);
  const pct = Math.round(state.splitRatio * 100);
  els.splitLine.style.left = `${(state.splitRatio * 100).toFixed(2)}%`;
  els.splitHandle.setAttribute('aria-valuenow', String(pct));
}

function getEffectiveSplit() {
  if (state.barePreview) return 1;
  return state.showCompare ? state.splitRatio : 0;
}

function getCacheKey() {
  return JSON.stringify({ v: state.photoVersion, p: state.params, m: state.master });
}

function renderTabs() {
  els.studioTabs.innerHTML = '';
  SCULPT_TABS.forEach((tab, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'studio-tab-btn';
    btn.setAttribute('role', 'tab');
    btn.id = `tab-${tab.id}`;
    btn.dataset.tab = tab.id;
    const isSel = state.activeTab === tab.id;
    btn.setAttribute('aria-selected', String(isSel));
    btn.tabIndex = isSel ? 0 : -1;
    btn.innerHTML = `<span>${tab.label}</span><i class="tab-dirty-dot" hidden aria-hidden="true"></i>`;
    btn.addEventListener('click', () => setActiveTab(tab.id));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SCULPT_TABS.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SCULPT_TABS.length) % SCULPT_TABS.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = SCULPT_TABS.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        const nextTab = SCULPT_TABS[nextIdx];
        setActiveTab(nextTab.id, true);
      }
    });
    els.studioTabs.appendChild(btn);
  });
}

function setActiveTab(tabId, moveFocus = false) {
  state.activeTab = tabId;
  for (const btn of els.studioTabs.querySelectorAll('.studio-tab-btn')) {
    const isSel = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', String(isSel));
    btn.tabIndex = isSel ? 0 : -1;
    if (isSel && moveFocus) btn.focus();
  }
  for (const pane of document.querySelectorAll('.tab-pane')) {
    pane.hidden = pane.id !== `pane-${tabId}`;
  }
}

function getActivePresets() {
  return state.dynamicPresets?.length ? state.dynamicPresets : SCULPT_PRESETS;
}

function findActivePreset(id) {
  const list = getActivePresets();
  return list.find((p) => p.id === id) || list[0];
}

function refreshProportionAnalysis(landmarks, w, h, sideLm = null, sideW = 768, sideH = 1024, sourceLabel = '本機 478 點實測') {
  const report = analyzeFacialProportions(landmarks, w, h, sideLm, sideW, sideH);
  state.proportionReport = report;
  state.dynamicPresets = report ? report.presets : SCULPT_PRESETS;
  if (els.proportionSourceTag) {
    els.proportionSourceTag.textContent = report
      ? (report.hasSideDepth ? '正＋側臉雙角度實測' : sourceLabel)
      : '等待人臉量測';
  }
  if (els.proportionGrid) {
    els.proportionGrid.innerHTML = '';
    if (report) {
      for (const m of report.metrics) {
        const item = document.createElement('div');
        item.className = 'prop-item';
        item.innerHTML = `<div class="prop-label-col"><span class="prop-label">${m.label}</span><span class="prop-val">${m.value}</span></div><span class="prop-chip ${m.ok ? 'is-ok' : 'is-tune'}">${m.status}</span>`;
        els.proportionGrid.appendChild(item);
      }
    }
  }
  // If user currently has a preset selected when switching photos / adding side depth, re-sync its personalized params!
  if (state.activePresetId && report) {
    const updated = findActivePreset(state.activePresetId);
    if (updated) state.params = { ...updated.params };
  }
  renderPresets();
}

function renderPresets() {
  els.presetGrid.innerHTML = '';
  for (const preset of getActivePresets()) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-card';
    btn.dataset.presetId = preset.id;
    btn.setAttribute('aria-pressed', String(state.activePresetId === preset.id));
    btn.innerHTML = `<div class="preset-card-top"><span class="preset-tag">${preset.tag}</span><span class="preset-check" aria-hidden="true">✓</span></div><span class="preset-name">${preset.name}</span><span class="preset-sub">${preset.sub}</span>`;
    btn.addEventListener('click', () => {
      // Tap active preset again to toggle cleanly back to 0% bare original
      if (state.activePresetId === preset.id) {
        state.activePresetId = null;
        state.params = emptyParams();
        state.master = 1.0;
        els.masterSlider.value = '100';
        syncAllUI();
        scheduleRender();
        return;
      }
      state.activePresetId = preset.id;
      state.params = { ...preset.params };
      state.master = 1.0;
      els.masterSlider.value = '100';
      const prefMap = {
        smartBalance: STYLE_PREFS[0],
        contourHarmony: STYLE_PREFS[1],
        nasalFiveEyes: STYLE_PREFS[3],
        fatigueRefresh: STYLE_PREFS[2],
      };
      if (prefMap[preset.id]) state.preference = prefMap[preset.id];
      syncAllUI();
      scheduleRender();
    });
    els.presetGrid.appendChild(btn);
  }
}

function renderSliderGroups() {
  for (const group of ['contour', 'eyes', 'nose', 'lower']) {
    const container = document.getElementById(`sliders-${group}`);
    container.innerHTML = '';
    for (const def of SCULPT_SLIDERS.filter((s) => s.group === group)) {
      const row = document.createElement('div');
      row.className = 'slider-row';
      sliderRows[def.id] = row;

      const line = document.createElement('div');
      line.className = 'slider-label-line';

      const lbl = document.createElement('label');
      lbl.htmlFor = `s-${def.id}`;
      lbl.textContent = def.label;
      lbl.title = '連點兩下可單獨歸零此部位';

      const badgeWrap = document.createElement('div');
      badgeWrap.className = 'slider-badge-wrap';

      const badge = document.createElement('span');
      badge.className = 'slider-val tier-zero';
      sliderBadges[def.id] = badge;

      const resetSingleBtn = document.createElement('button');
      resetSingleBtn.type = 'button';
      resetSingleBtn.className = 'slider-reset-btn';
      resetSingleBtn.textContent = '↺';
      resetSingleBtn.hidden = true;
      resetSingleBtn.setAttribute('aria-label', `歸零${def.label}`);
      resetSingleBtn.title = `歸零${def.label}`;
      sliderResets[def.id] = resetSingleBtn;

      const input = document.createElement('input');
      input.type = 'range';
      input.id = `s-${def.id}`;
      if (def.bipolar) input.classList.add('is-bipolar');
      input.min = String(def.min);
      input.max = String(def.max);
      input.step = '1';
      input.value = String(state.params[def.id] ?? 0);
      sliderInputs[def.id] = input;

      const resetOne = () => {
        if ((state.params[def.id] ?? 0) === 0) return;
        state.activePresetId = null;
        state.params[def.id] = 0;
        syncControlState();
        scheduleRender();
      };
      resetSingleBtn.addEventListener('click', resetOne);
      lbl.addEventListener('dblclick', resetOne);

      input.addEventListener('input', () => {
        state.activePresetId = null;
        // Prevent the "0.0× Master Scale freeze trap": if user dragged Master Scale to 0 to clear a preset
        // and then drags any individual part slider, materialize the 0% baseline and restore Master Scale to 1.0×!
        if (state.master < 0.05) {
          for (const s of SCULPT_SLIDERS) {
            state.params[s.id] = Math.round((state.params[s.id] ?? 0) * state.master);
          }
          state.master = 1.0;
          els.masterSlider.value = '100';
        }
        state.params[def.id] = Number(input.value);
        if (
          state.mode === '3d' &&
          !state.shown3DProfileHint &&
          Math.abs(state.yawDeg) < 15 &&
          (def.id === 'noseBridge' || def.id === 'noseTip' || def.id === 'chinRatio')
        ) {
          state.shown3DProfileHint = true;
          showStatus('💡 點上方「左45°／側90°」或「石膏」看立體高度更明顯', 3800);
        }
        syncControlState();
        scheduleRender();
      });

      const hint = document.createElement('span');
      hint.className = 'slider-hint';
      hint.textContent = def.hint;

      badgeWrap.append(badge, resetSingleBtn);
      line.append(lbl, badgeWrap);
      row.append(line, hint, input);
      container.appendChild(row);
    }
  }
}

function syncControlState() {
  const hasAnyParam = SCULPT_SLIDERS.some((s) => Math.abs(state.params[s.id] ?? 0) > 0);
  const mPct = Math.round(state.master * 100);
  els.masterSlider.disabled = !hasAnyParam;
  if (!hasAnyParam) {
    els.masterVal.textContent = '請先選範本或部位';
    els.masterVal.className = 'slider-val tier-zero';
    els.masterSlider.setAttribute('aria-valuetext', '尚未選取微調部位');
  } else {
    const mTag = mPct === 0 ? '原圖' : mPct < 85 ? '輕微' : mPct <= 105 ? '預設' : '加強';
    const labelText = `${state.master.toFixed(2).replace(/\.00$/, '.0')}× ${mTag}`;
    els.masterVal.textContent = labelText;
    els.masterVal.className = `slider-val ${mPct === 0 ? 'tier-zero' : mPct <= 105 ? 'tier-safe' : 'tier-mod'}`;
    els.masterSlider.setAttribute('aria-valuetext', labelText);
  }
  syncSliderFill(els.masterSlider);

  const dirtyGroups = new Set();
  for (const def of SCULPT_SLIDERS) {
    const val = state.params[def.id] ?? 0;
    const eff = Math.round(val * state.master);
    const abs = Math.abs(eff);
    const input = sliderInputs[def.id];
    const badge = sliderBadges[def.id];
    const resetOneBtn = sliderResets[def.id];
    const row = sliderRows[def.id];
    const scaleNote = Math.abs(state.master - 1) >= 0.05 ? ` · ${state.master.toFixed(1)}×` : '';
    const displayLabel = abs === 0 ? '0%' : `${eff > 0 && def.bipolar ? '+' : ''}${eff}% ${getSeverityLabel(abs)}${scaleNote}`;
    if (input) {
      input.value = String(val);
      input.setAttribute('aria-valuetext', abs === 0 ? '0% 未微調' : displayLabel);
      syncSliderFill(input);
    }
    if (badge) {
      badge.textContent = displayLabel;
      badge.className = `slider-val ${getTierClass(abs)}`;
    }
    if (resetOneBtn) resetOneBtn.hidden = Math.abs(val) === 0;
    if (row) row.classList.toggle('is-active', abs > 0);
    if (abs > 0) dirtyGroups.add(def.group);
  }

  for (const btn of els.studioTabs.querySelectorAll('.studio-tab-btn')) {
    const dot = btn.querySelector('.tab-dirty-dot');
    if (dot) dot.hidden = !dirtyGroups.has(btn.dataset.tab);
  }

  for (const btn of els.presetGrid.querySelectorAll('.preset-card')) {
    btn.setAttribute('aria-pressed', String(state.activePresetId === btn.dataset.presetId));
  }

  const guard = evaluateGuardrails(state.params, state.master);
  if (guard) {
    els.guardrailBanner.textContent = `💡 ${guard.text}`;
    els.guardrailBanner.hidden = false;
    if (!els.stageStatus.hidden && !els.stageStatus.textContent.startsWith('💡')) {
      els.stageStatus.hidden = true;
    }
  } else {
    els.guardrailBanner.hidden = true;
  }

  const activePresetObj = state.activePresetId ? findActivePreset(state.activePresetId) : null;
  if (els.presetBasisBox) {
    els.presetBasisBox.textContent = activePresetObj?.basis
      ? `📌 ${activePresetObj.basis}`
      : '預設為 0% 原圖未套用；上方為本人三庭五眼實測比例，點選方案可查看微調依據（再點一次取消）。';
  }

  const pName = activePresetObj
    ? activePresetObj.name
    : (hasAnyParam ? '自訂微調' : '原圖（未微調）');
  const depthTag = state.sideCanvas && state.sideDetection ? '雙角度真實深度' : '正面推估';
  const modeTag = state.mode === '3d' ? `（3D・${Math.round(state.yawDeg)}°・${depthTag}）` : '';
  els.currentMeta.textContent = state.barePreview ? `目前：原圖參考${modeTag}` : `目前：${pName}${modeTag}`;
  els.bareHoldBtn.setAttribute('aria-pressed', String(state.barePreview));
  syncSplitUI();
  sync3DBarUI();
}

function sync3DBarUI(activeYaw = null, activePitch = null) {
  if (!els.studio3DBar) return;
  const yawRef = activeYaw ?? (state.orbitAnimRaf ? state.targetYawDeg : state.yawDeg);
  const pitchRef = activePitch ?? (state.orbitAnimRaf ? state.targetPitchDeg : state.pitchDeg);
  for (const b of els.studio3DBar.querySelectorAll('[data-3d-mode]')) {
    b.setAttribute('aria-pressed', String(b.dataset['3dMode'] === state.view3DMode));
  }
  for (const b of els.studio3DBar.querySelectorAll('[data-3d-yaw]')) {
    const target = Number(b.dataset['3dYaw']);
    b.setAttribute('aria-pressed', String(Math.abs(yawRef - target) < 8 && Math.abs(pitchRef) < 8));
  }
}

function syncAllUI() {
  syncControlState();
}

function render3DFrame() {
  if (!gnm3d.loaded) return;
  if (state.photoCanvas && state.photoDetection && state.fittedPhotoVersion !== state.photoVersion) {
    gnm3d.fitFromPhoto({
      photoCanvas: state.photoCanvas,
      landmarks: state.photoDetection.landmarks,
      sideCanvas: state.sideCanvas,
      sideLandmarks: state.sideDetection?.landmarks || null,
    });
    state.fittedPhotoVersion = state.photoVersion;
    state.sculpt3DDirty = true;
  }
  if (state.sculpt3DDirty) {
    gnm3d.updateSculpt(state.params, state.master);
    state.sculpt3DDirty = false;
  }
  const w = state.photoCanvas ? state.photoCanvas.width : 768;
  const h = state.photoCanvas ? state.photoCanvas.height : 1024;
  if (els.outputCanvas.width !== w || els.outputCanvas.height !== h) {
    els.outputCanvas.width = w;
    els.outputCanvas.height = h;
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;
  }
  gnm3d.render({
    dstCtx: outCtx,
    width: w,
    height: h,
    yawDeg: state.yawDeg,
    pitchDeg: state.pitchDeg,
    zoom: state.zoom3D,
    viewMode: state.view3DMode,
    showBare: state.barePreview,
    showGuides: state.showGuides,
    showHair: state.showHair,
  });
}

function animateOrbitTo(yawDeg, pitchDeg = 0) {
  state.targetYawDeg = yawDeg;
  state.targetPitchDeg = pitchDeg;
  sync3DBarUI(yawDeg, pitchDeg);
  if (state.orbitAnimRaf) cancelAnimationFrame(state.orbitAnimRaf);
  const step = () => {
    const dy = state.targetYawDeg - state.yawDeg;
    const dp = state.targetPitchDeg - state.pitchDeg;
    if (Math.abs(dy) < 0.35 && Math.abs(dp) < 0.35) {
      state.yawDeg = state.targetYawDeg;
      state.pitchDeg = state.targetPitchDeg;
      state.orbitAnimRaf = null;
      syncControlState();
      render3DFrame();
      return;
    }
    state.yawDeg += dy * 0.22;
    state.pitchDeg += dp * 0.22;
    render3DFrame();
    state.orbitAnimRaf = requestAnimationFrame(step);
  };
  state.orbitAnimRaf = requestAnimationFrame(step);
}

function renderCurrentFrame({ compositeOnly = false } = {}) {
  state.cameraDirty = true;
  if (!compositeOnly) state.sculpt3DDirty = true;
  if (state.mode === '3d') {
    render3DFrame();
    return;
  }
  if (state.mode !== 'photo' || !state.photoCanvas) return;
  const w = state.photoCanvas.width;
  const h = state.photoCanvas.height;
  if (els.outputCanvas.width !== w || els.outputCanvas.height !== h) {
    els.outputCanvas.width = w;
    els.outputCanvas.height = h;
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;
  }
  if (compositeOnly && pipeline.cacheKey === getCacheKey()) {
    pipeline.renderCompositeOnly(outCtx, w, h, getEffectiveSplit(), state.showGuides);
    return;
  }
  pipeline.render({
    targetCtx: outCtx,
    source: state.photoCanvas,
    width: w,
    height: h,
    detection: state.photoDetection,
    params: state.params,
    master: state.master,
    mirror: false,
    splitRatio: getEffectiveSplit(),
    showGuides: state.showGuides,
    reuseCacheKey: getCacheKey(),
  });
}

function scheduleRender({ compositeOnly = false } = {}) {
  if (state.mode === 'camera') {
    state.cameraDirty = true;
    return;
  }
  if (state.pendingRaf !== null) return;
  state.pendingRaf = requestAnimationFrame(() => {
    state.pendingRaf = null;
    renderCurrentFrame({ compositeOnly });
  });
}

function prewarmEngineInBackground() {
  if (tracker.imageLandmarker) {
    markOfflineReady();
    return;
  }
  window.setTimeout(() => {
    if (tracker.imageLandmarker) { markOfflineReady(); return; }
    els.offlineBadgeText.textContent = '載入離線引擎中…';
    tracker.initImage()
      .then(() => markOfflineReady())
      .catch(() => { els.offlineBadgeText.textContent = '素顏不上傳・本機運行'; });
  }, 300);
}

async function setPhotoSource(canvasSource, isDemo = false, requestId = null) {
  const reqId = requestId ?? ++state.photoRequestId;
  const msg = tracker.imageLandmarker
    ? '正在定位五官特徵點（本機運算不上傳）…'
    : '首次下載本機離線 AI 引擎（約 13 MB，僅需一次，完成後開飛航也能用）…';
  setLoading(true, msg);
  try {
    const det = await tracker.detectImage(canvasSource);
    if (reqId !== state.photoRequestId || state.mode === 'camera') return;
    markOfflineReady();
    state.photoCanvas = canvasSource;
    state.photoDetection = det;
    state.sideCanvas = null;
    state.sideDetection = null;
    state.photoVersion += 1;
    state.usingDemo = isDemo;
    pipeline.invalidateCache();
    refreshProportionAnalysis(
      det?.landmarks || null,
      canvasSource.width,
      canvasSource.height,
      null,
      768,
      1024,
      isDemo ? '範例照 478 點實測' : '本人照片 478 點實測'
    );
    showStatus(
      det
        ? (isDemo ? '' : (state.mode === '3d' ? '已將你的照片建為專屬 3D 頭模！拖曳可 360° 旋轉' : '已套用你的照片！點上方「3D 頭模」可 360° 旋轉檢視'))
        : '未偵測到清晰正臉，請換一張正面自然光照片。',
      det ? (isDemo ? 0 : 4200) : 5000
    );
    syncAllUI();
    renderCurrentFrame();
  } catch (err) {
    console.error('Detect failed:', err);
    showStatus('辨識引擎載入失敗，請重新整理後再試。', 5000);
  } finally {
    if (reqId === state.photoRequestId) setLoading(false);
  }
}

async function loadDemoPhoto() {
  const reqId = ++state.photoRequestId;
  setLoading(true, '正在載入本機範例照…');
  try {
    const [img, demoDet] = await Promise.all([
      loadImageUrl(DEMO_IMG),
      fetch(DEMO_LM).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    if (reqId !== state.photoRequestId || state.mode === 'camera') return;
    const normalized = await decodeAndNormalizeImage(img);
    if (demoDet?.landmarks?.length >= 468) {
      state.photoCanvas = normalized;
      state.photoDetection = demoDet;
      state.sideCanvas = null;
      state.sideDetection = null;
      state.photoVersion += 1;
      state.usingDemo = true;
      pipeline.invalidateCache();
      refreshProportionAnalysis(
        demoDet.landmarks,
        normalized.width,
        normalized.height,
        null,
        768,
        1024,
        '範例照 478 點實測'
      );
      showStatus('');
      syncAllUI();
      renderCurrentFrame();
      setLoading(false);
      prewarmEngineInBackground();
      return;
    }
    await setPhotoSource(normalized, true, reqId);
  } catch (err) {
    console.error('Demo load failed:', err);
    setLoading(false);
    showStatus('範例照載入失敗，請直接上傳正面照。');
  }
}

function captureUnmirroredCameraFrame() {
  const { w, h } = computeBoundedSize(els.cameraVideo.videoWidth, els.cameraVideo.videoHeight);
  const snap = document.createElement('canvas');
  snap.width = w;
  snap.height = h;
  snap.getContext('2d').drawImage(els.cameraVideo, 0, 0, w, h);
  return {
    canvas: snap,
    detection: {
      landmarks: state.lastCameraDetection.landmarks.map((p) => ({ x: p.x, y: p.y, z: p.z })),
      blendshapes: state.lastCameraDetection.blendshapes || null,
    },
  };
}

async function finishGuidedScan(frontSnap, sideSnap = null) {
  state.scanStep = null;
  state.scanHoldStart = 0;
  state.scanFrontSnap = null;
  els.capture3DBtn.textContent = '📸 2步掃描建 3D';
  state.photoCanvas = frontSnap.canvas;
  state.photoDetection = frontSnap.detection;
  state.sideCanvas = sideSnap ? sideSnap.canvas : null;
  state.sideDetection = sideSnap ? sideSnap.detection : null;
  state.photoVersion += 1;
  state.usingDemo = false;
  pipeline.invalidateCache();
  refreshProportionAnalysis(
    frontSnap.detection?.landmarks || null,
    frontSnap.canvas.width,
    frontSnap.canvas.height,
    sideSnap?.detection?.landmarks || null,
    sideSnap?.canvas?.width || 768,
    sideSnap?.canvas?.height || 1024,
    '鏡頭掃描 478 點實測'
  );
  await switchMode('3d');
  showStatus(
    sideSnap
      ? '✓ 雙角度掃描完成！已用真實側臉深度建立專屬 3D 頭模'
      : '已建立專屬 3D 頭模！點「+ 補傳側臉照」可升級真實鼻樑與下巴深度',
    4500
  );
}

function handleCameraFrame({ video, frameChanged, timestamp }) {
  const { w, h } = computeBoundedSize(video.videoWidth, video.videoHeight);
  if (els.outputCanvas.width !== w || els.outputCanvas.height !== h) {
    els.outputCanvas.width = w;
    els.outputCanvas.height = h;
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;
    state.cameraDirty = true;
  }
  let mirroredLm = null;
  let yawDeg = 0;
  if (frameChanged) {
    try { state.lastCameraDetection = tracker.detectVideo(video, timestamp); } catch {}
    showStatus(state.lastCameraDetection ? '' : '請將臉部置於中央橢圓框內，保持光線均勻。');
    if (state.lastCameraDetection?.landmarks?.length >= 468) {
      mirroredLm = state.lastCameraDetection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z }));
      if (timestamp - state.lastCameraPropTs > 900) {
        state.lastCameraPropTs = timestamp;
        refreshProportionAnalysis(mirroredLm, w, h, null, w, h, '即時鏡頭 478 點實測');
      }
      yawDeg = pipeline.warper.estimateHeadYaw(mirroredLm, w, h).yawDeg;
      const absYaw = Math.abs(yawDeg);
      if (state.scanStep) {
        els.angleGuidePill.hidden = true;
      } else if (absYaw > 48) {
        els.angleGuidePill.textContent = `角度偏大（${yawDeg > 0 ? '右' : '左'} ${absYaw}°），建議轉回 ±45° 內`;
        els.angleGuidePill.classList.add('warn');
        els.angleGuidePill.hidden = false;
      } else if (absYaw < 8) {
        els.angleGuidePill.textContent = '正臉 0°｜可自由左右轉頭檢視';
        els.angleGuidePill.classList.remove('warn');
        els.angleGuidePill.hidden = false;
      } else {
        els.angleGuidePill.textContent = `${yawDeg > 0 ? '右轉' : '左轉'} ${absYaw}°｜持續追蹤中`;
        els.angleGuidePill.classList.remove('warn');
        els.angleGuidePill.hidden = false;
      }
    } else {
      els.angleGuidePill.hidden = true;
    }
  }
  if (frameChanged || state.cameraDirty) {
    pipeline.render({
      targetCtx: outCtx,
      source: video,
      width: w,
      height: h,
      detection: state.lastCameraDetection,
      params: state.params,
      master: state.master,
      mirror: true,
      splitRatio: getEffectiveSplit(),
      showGuides: state.showGuides,
      reuseCacheKey: null,
    });

    // Only show dark vignette + oval alignment reticle during active guided 2-step scan
    if (state.scanStep) {
      const lmForEval = mirroredLm || (state.lastCameraDetection?.landmarks?.length >= 468
        ? state.lastCameraDetection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z }))
        : null);
      const evalYaw = lmForEval ? pipeline.warper.estimateHeadYaw(lmForEval, w, h).yawDeg : 0;
      const poseStatus = evaluateScanPose(lmForEval, w, h, state.scanStep, evalYaw);

      let holdProgress = 0;
      if (poseStatus.ready) {
        if (!state.scanHoldStart) state.scanHoldStart = performance.now();
        holdProgress = (performance.now() - state.scanHoldStart) / 850;
        if (holdProgress >= 1) {
          const snap = captureUnmirroredCameraFrame();
          if (state.scanStep === 'front') {
            state.scanFrontSnap = snap;
            state.scanStep = 'side';
            state.scanHoldStart = 0;
            els.capture3DBtn.textContent = '📸 立即拍側臉 / 略過';
            syncSplitUI();
          } else {
            const frontSnap = state.scanFrontSnap;
            finishGuidedScan(frontSnap, snap);
            return;
          }
        }
      } else {
        state.scanHoldStart = 0;
      }

      drawScanReticle({
        ctx: outCtx,
        w,
        h,
        step: state.scanStep,
        status: poseStatus,
        holdProgress,
      });
    }
    state.cameraDirty = false;
  }
}

async function switchMode(nextMode) {
  if (state.mode === nextMode) return;
  const prevMode = state.mode;
  state.mode = nextMode;
  els.modePhotoBtn.setAttribute('aria-pressed', String(nextMode === 'photo'));
  els.mode3DBtn.setAttribute('aria-pressed', String(nextMode === '3d'));
  els.modeCameraBtn.setAttribute('aria-pressed', String(nextMode === 'camera'));
  if (prevMode === '3d') {
    showStatus('');
  }
  if (prevMode === 'camera') {
    camera.stop();
    tracker.resetStabilizer();
    state.lastCameraDetection = null;
    state.scanStep = null;
    state.scanHoldStart = 0;
    state.scanFrontSnap = null;
    els.capture3DBtn.textContent = '📸 2步掃描建 3D';
    els.angleGuidePill.hidden = true;
  }
  syncControlState();
  if (nextMode === 'camera') {
    if (!camera.isSupported()) {
      showStatus('此瀏覽器不支援相機存取，請改用 Safari / Chrome。', 4500);
      return switchMode('photo');
    }
    setLoading(true, tracker.videoLandmarker ? '正在開啟本機鏡頭…' : '首次開啟鏡頭並載入本機離線 AI 引擎…');
    try {
      const res = await camera.start(() => state.mode === 'camera');
      if (!res.active) return;
      await tracker.initVideo();
      if (state.mode !== 'camera') { camera.stop(); return; }
      markOfflineReady();
      setLoading(false);
      camera.startLoop(res.sessionId, handleCameraFrame, () => showStatus('相機已中斷，請重新切換鏡頭。', 5000));
    } catch {
      setLoading(false);
      showStatus('無法取得相機權限，請改用「上傳正面照」。', 4500);
      await switchMode('photo');
    }
  } else if (nextMode === '3d') {
    if (!gnm3d.loaded) {
      setLoading(true, '正在載入 Google GNM Head v4 真 3D 頭模（3.3 MB，本機運行）…');
      try {
        await gnm3d.load();
      } catch (err) {
        console.error('GNM 3D load failed:', err);
        setLoading(false);
        showStatus('3D 頭模載入失敗，已切回 2D 照片模式。', 4500);
        return switchMode('photo');
      }
      setLoading(false);
    }
    if (state.mode !== '3d') return;
    if (!state.photoCanvas) await loadDemoPhoto();
    state.sculpt3DDirty = true;
    render3DFrame();
    showStatus('拖曳 360° 旋轉｜點「石膏」看側面輪廓', 3200);
  } else {
    pipeline.invalidateCache();
    if (state.photoCanvas) renderCurrentFrame();
    else await loadDemoPhoto();
  }
}

function getActiveSnapshot() {
  if (state.mode === 'camera' && els.cameraVideo.readyState >= 2 && state.lastCameraDetection) {
    const { w, h } = computeBoundedSize(els.cameraVideo.videoWidth, els.cameraVideo.videoHeight);
    const snap = document.createElement('canvas');
    snap.width = w; snap.height = h;
    snap.getContext('2d').drawImage(els.cameraVideo, 0, 0, w, h);
    return { source: snap, width: w, height: h, detection: state.lastCameraDetection, mirror: true };
  }
  if (state.photoCanvas && state.photoDetection) {
    return { source: state.photoCanvas, width: state.photoCanvas.width, height: state.photoCanvas.height, detection: state.photoDetection, mirror: false };
  }
  return null;
}

function renderPrefChips() {
  els.prefChips.innerHTML = '';
  for (const pref of STYLE_PREFS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pref-chip';
    btn.textContent = pref;
    btn.setAttribute('aria-pressed', String(state.preference === pref));
    btn.addEventListener('click', () => {
      state.preference = pref;
      renderPrefChips();
      refreshConsultCard();
    });
    els.prefChips.appendChild(btn);
  }
}

function refreshConsultCard() {
  const snap = getActiveSnapshot();
  if (!snap) return;
  const bare = document.createElement('canvas');
  const sculpted = document.createElement('canvas');
  bare.width = sculpted.width = snap.width;
  bare.height = sculpted.height = snap.height;
  pipeline.render({
    targetCtx: bare.getContext('2d'), source: snap.source, width: snap.width, height: snap.height,
    detection: snap.detection, params: emptyParams(), master: 0, mirror: snap.mirror, splitRatio: 1, reuseCacheKey: null,
  });
  pipeline.render({
    targetCtx: sculpted.getContext('2d'), source: snap.source, width: snap.width, height: snap.height,
    detection: snap.detection, params: state.params, master: state.master, mirror: snap.mirror, splitRatio: 0, reuseCacheKey: null,
  });
  pipeline.invalidateCache();

  const cardLm = snap.detection?.landmarks?.length >= 468
    ? (snap.mirror ? snap.detection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z })) : snap.detection.landmarks)
    : null;
  const card = exportConsultCard({
    bareCanvas: bare,
    sculptCanvas: sculpted,
    topConcerns: getTopConcerns(state.params, state.master),
    preference: state.preference,
    landmarks: cardLm,
  });
  state.consultDataUrl = card.toDataURL('image/png');
  els.consultPreviewImg.src = state.consultDataUrl;
  state.consultBlobPromise = new Promise((r) => card.toBlob(r, 'image/png'));
}

function openConsultModal() {
  if (!getActiveSnapshot()) { showStatus('請等待人臉偵測完成後再產生溝通卡。', 3500); return; }
  renderPrefChips();
  refreshConsultCard();
  if (!els.consultDialog.open) els.consultDialog.showModal();
}

function openCollageModal() {
  const snap = getActiveSnapshot();
  if (!snap) { showStatus('請等待人臉偵測完成後再產生對比圖。', 3500); return; }
  const fullTile = document.createElement('canvas');
  fullTile.width = snap.width;
  fullTile.height = snap.height;
  const fullTileCtx = fullTile.getContext('2d');
  const collageLm = snap.detection?.landmarks?.length >= 468
    ? (snap.mirror ? snap.detection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z })) : snap.detection.landmarks)
    : null;
  const collage = exportCollageCanvas({
    title: '4 種自然微調方向對比',
    subtitle: '原比例對照・僅供個人審美溝通參考',
    footer: 'PureAnvil 免費臉部微調模擬器・$0 免註冊・素顏零上傳',
    tiles: getActivePresets().map((p) => ({ id: p.id, label: p.name })),
    renderTile: (tCtx, tile, w, h) => {
      const p = findActivePreset(tile.id);
      fullTileCtx.clearRect(0, 0, snap.width, snap.height);
      pipeline.render({
        targetCtx: fullTileCtx, source: snap.source, width: snap.width, height: snap.height,
        detection: snap.detection, params: p.params, master: 1, mirror: snap.mirror, splitRatio: 0, reuseCacheKey: null,
      });
      drawFaceAwareCover(tCtx, fullTile, collageLm, 0, 0, w, h);
    },
  });
  pipeline.invalidateCache();
  state.collageDataUrl = collage.toDataURL('image/png');
  els.collagePreviewImg.src = state.collageDataUrl;
  state.collageBlobPromise = new Promise((r) => collage.toBlob(r, 'image/png'));
  if (!els.collageDialog.open) els.collageDialog.showModal();
}

function downloadDataUrl(url, filename) {
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}

async function shareOrDownload(blobPromise, dataUrl, filename, title) {
  const blob = blobPromise ? await blobPromise : null;
  if (blob && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
  }
  if (dataUrl) downloadDataUrl(dataUrl, filename);
}

async function performReset({ clearPhotos = false } = {}) {
  if (state.orbitAnimRaf) { cancelAnimationFrame(state.orbitAnimRaf); state.orbitAnimRaf = null; }
  state.activePresetId = null;
  state.params = emptyParams();
  state.master = 1.0;
  state.preference = STYLE_PREFS[0];
  state.showCompare = false;
  state.showGuides = false;
  state.barePreview = false;
  state.splitRatio = 0.5;
  state.view3DMode = 'photo';
  state.showHair = true;
  state.yawDeg = 0;
  state.pitchDeg = 0;
  state.zoom3D = 1.0;
  state.targetYawDeg = 0;
  state.targetPitchDeg = 0;
  state.sculpt3DDirty = true;
  state.scanStep = null;
  state.scanHoldStart = 0;
  state.scanFrontSnap = null;

  els.masterSlider.value = '100';
  els.compareSwitch.checked = false;
  els.guidesSwitch.checked = false;
  els.hairSwitch.checked = true;
  els.capture3DBtn.textContent = '📸 2步掃描建 3D';

  if (clearPhotos) {
    state.sideCanvas = null;
    state.sideDetection = null;
    if (state.mode === 'camera') await switchMode('photo');
    await loadDemoPhoto();
    setActiveTab('presets');
    syncAllUI();
    showStatus('✓ 已完整重置回初始狀態', 2600);
    return;
  }

  syncAllUI();
  scheduleRender();
  showStatus('✓ 已歸零所有微調與 3D 視角', 2600);
}

function resetAll() {
  if (!state.usingDemo || state.sideCanvas) {
    if (!els.resetDialog.open) els.resetDialog.showModal();
  } else {
    performReset({ clearPhotos: false });
  }
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations?.({ subtree: true }) || [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 350)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function attachDialogHelpers(dialog) {
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeTopLayer(dialog);
  });
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const isDialogContent =
        r.top <= e.clientY &&
        e.clientY <= r.top + r.height &&
        r.left <= e.clientX &&
        e.clientX <= r.left + r.width;
      if (!isDialogContent) closeTopLayer(dialog);
    });
  }
}

function bindEvents() {
  els.modePhotoBtn.addEventListener('click', () => switchMode('photo'));
  els.mode3DBtn.addEventListener('click', () => switchMode('3d'));
  els.modeCameraBtn.addEventListener('click', () => switchMode('camera'));

  // Guided 2-step camera scan (Step 1 Front Reticle -> Step 2 45° Side Profile Depth -> 3D GNM Head)
  // Always supports both auto-capture on green reticle AND immediate manual shutter click!
  els.capture3DBtn.addEventListener('click', async () => {
    if (state.mode !== 'camera' || els.cameraVideo.readyState < 2) return;
    if (!state.lastCameraDetection) {
      showStatus('請先將臉移入橢圓框內待偵測穩定。', 3000);
      return;
    }
    if (state.scanStep === 'front') {
      // Manual shutter for Step 1 (Front) -> move immediately to Step 2 (Side 45°)
      state.scanFrontSnap = captureUnmirroredCameraFrame();
      state.scanStep = 'side';
      state.scanHoldStart = 0;
      els.capture3DBtn.textContent = '📸 立即拍側臉 / 略過';
      showStatus('✓ 正臉已拍！請慢慢轉頭 45°（自動拍，或再點一次按鈕完成）', 3800);
      return;
    }
    if (state.scanStep === 'side' && state.scanFrontSnap) {
      // If user already turned >= 18°, capture side view; otherwise finish with front-only 3D
      const { w, h } = computeBoundedSize(els.cameraVideo.videoWidth, els.cameraVideo.videoHeight);
      const { yawDeg } = pipeline.warper.estimateHeadYaw(state.lastCameraDetection.landmarks, w, h);
      const sideSnap = Math.abs(yawDeg) >= 18 ? captureUnmirroredCameraFrame() : null;
      await finishGuidedScan(state.scanFrontSnap, sideSnap);
      return;
    }
    // Start 2-step scan
    state.scanStep = 'front';
    state.scanHoldStart = 0;
    state.scanFrontSnap = null;
    els.capture3DBtn.textContent = '📸 立即拍正臉';
    syncSplitUI();
  });

  els.cancelScanBtn.addEventListener('click', () => {
    state.scanStep = null;
    state.scanHoldStart = 0;
    state.scanFrontSnap = null;
    els.capture3DBtn.textContent = '📸 2步掃描建 3D';
    syncSplitUI();
    showStatus('已取消掃描，回到即時鏡頭預覽', 2200);
  });

  // Optional side-profile photo upload in 3D mode (for true nose/forehead/lip/chin Z-depth!)
  els.sidePhotoUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setLoading(true, '正在分析側臉 3D 深度輪廓（本機運算不上傳）…');
    try {
      const normalized = await decodeAndNormalizeImage(file);
      const det = await tracker.detectImage(normalized);
      if (!det) {
        showStatus('側臉照未偵測到五官，請改傳 45°–60° 斜側臉自然光照片。', 5000);
        return;
      }
      state.sideCanvas = normalized;
      state.sideDetection = det;
      state.photoVersion += 1;
      if (state.photoCanvas && state.photoDetection) {
        refreshProportionAnalysis(
          state.photoDetection.landmarks,
          state.photoCanvas.width,
          state.photoCanvas.height,
          det.landmarks,
          normalized.width,
          normalized.height,
          '正＋側臉雙角度實測'
        );
      }
      syncAllUI();
      renderCurrentFrame();
      showStatus('✓ 已融合側臉真實深度與膚質！轉到 45°／90° 檢視立體輪廓', 4500);
    } catch {
      showStatus('無法讀取側臉照，請改試 JPG 或 PNG。', 4500);
    } finally {
      setLoading(false);
    }
  });

  // 3D studio toolbar (shading modes + quick angles)
  for (const b of els.studio3DBar.querySelectorAll('[data-3d-mode]')) {
    b.addEventListener('click', () => {
      state.view3DMode = b.dataset['3dMode'];
      syncSplitUI();
      sync3DBarUI();
      render3DFrame();
    });
  }
  for (const b of els.studio3DBar.querySelectorAll('[data-3d-yaw]')) {
    b.addEventListener('click', () => {
      animateOrbitTo(Number(b.dataset['3dYaw']), 0);
    });
  }

  // Interactive 360° orbit drag & wheel zoom in 3D mode
  let orbiting = false;
  let orbitLastX = 0;
  let orbitLastY = 0;
  els.outputCanvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== '3d' || e.button !== 0) return;
    els.stageStatus.hidden = true;
    orbiting = true;
    orbitLastX = e.clientX;
    orbitLastY = e.clientY;
    if (state.orbitAnimRaf) { cancelAnimationFrame(state.orbitAnimRaf); state.orbitAnimRaf = null; }
    els.outputCanvas.setPointerCapture?.(e.pointerId);
  });
  els.outputCanvas.addEventListener('pointermove', (e) => {
    if (!orbiting || state.mode !== '3d') return;
    const dx = e.clientX - orbitLastX;
    const dy = e.clientY - orbitLastY;
    orbitLastX = e.clientX;
    orbitLastY = e.clientY;
    state.yawDeg = ((state.yawDeg + dx * 0.55 + 180) % 360 + 360) % 360 - 180;
    state.pitchDeg = Math.max(-35, Math.min(35, state.pitchDeg + dy * 0.35));
    syncControlState();
    render3DFrame();
  });
  const endOrbit = () => { orbiting = false; };
  els.outputCanvas.addEventListener('pointerup', endOrbit);
  els.outputCanvas.addEventListener('pointercancel', endOrbit);
  els.outputCanvas.addEventListener('wheel', (e) => {
    if (state.mode !== '3d') return;
    e.preventDefault();
    state.zoom3D = Math.max(0.75, Math.min(1.5, state.zoom3D * (e.deltaY > 0 ? 0.94 : 1.06)));
    render3DFrame();
  }, { passive: false });

  els.photoUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reqId = ++state.photoRequestId;
    if (state.mode === 'camera') await switchMode('photo');
    try {
      const normalized = await decodeAndNormalizeImage(file);
      await setPhotoSource(normalized, false, reqId);
    } catch {
      showStatus('無法讀取這張照片，請改試 JPG 或 PNG 圖檔。', 4500);
    }
  });

  els.resetParamsOnlyBtn.addEventListener('click', () => {
    closeTopLayer(els.resetDialog);
    performReset({ clearPhotos: false });
  });
  els.resetFullFreshBtn.addEventListener('click', () => {
    closeTopLayer(els.resetDialog);
    performReset({ clearPhotos: true });
  });

  els.masterSlider.addEventListener('input', () => {
    state.master = Number(els.masterSlider.value) / 100;
    syncControlState();
    scheduleRender();
  });

  els.compareSwitch.addEventListener('change', () => {
    state.showCompare = els.compareSwitch.checked;
    syncSplitUI();
    scheduleRender({ compositeOnly: true });
  });

  els.hairSwitch.addEventListener('change', () => {
    state.showHair = els.hairSwitch.checked;
    render3DFrame();
  });

  els.guidesSwitch.addEventListener('change', () => {
    state.showGuides = els.guidesSwitch.checked;
    scheduleRender({ compositeOnly: true });
  });

  // Pure hold-to-compare
  const startBare = (e) => {
    if (e.type === 'pointerdown' && e.button !== 0) return;
    state.barePreview = true;
    syncControlState();
    scheduleRender({ compositeOnly: true });
  };
  const endBare = () => {
    if (!state.barePreview) return;
    state.barePreview = false;
    syncControlState();
    scheduleRender({ compositeOnly: true });
  };
  els.bareHoldBtn.addEventListener('pointerdown', startBare);
  els.bareHoldBtn.addEventListener('pointerup', endBare);
  els.bareHoldBtn.addEventListener('pointercancel', endBare);
  els.bareHoldBtn.addEventListener('pointerleave', endBare);

  // Split drag
  let dragging = false;
  const moveSplit = (x) => {
    const r = els.canvasFrame.getBoundingClientRect();
    if (r.width <= 0) return;
    state.splitRatio = Math.min(0.96, Math.max(0.04, (x - r.left) / r.width));
    syncSplitUI();
    scheduleRender({ compositeOnly: true });
  };
  els.splitHandle.addEventListener('pointerdown', (e) => { dragging = true; els.splitHandle.setPointerCapture?.(e.pointerId); moveSplit(e.clientX); });
  els.splitHandle.addEventListener('pointermove', (e) => { if (dragging) moveSplit(e.clientX); });
  els.splitHandle.addEventListener('pointerup', () => { dragging = false; });
  els.splitHandle.addEventListener('pointercancel', () => { dragging = false; });

  els.consultBtn.addEventListener('click', openConsultModal);
  els.mobileConsultBtn.addEventListener('click', openConsultModal);
  els.collageBtn.addEventListener('click', openCollageModal);
  els.mobileCollageBtn.addEventListener('click', openCollageModal);
  els.resetBtn.addEventListener('click', resetAll);
  els.mobileResetBtn.addEventListener('click', resetAll);

  els.downloadConsultBtn.addEventListener('click', () => downloadDataUrl(state.consultDataUrl, 'pureanvil-consult-card.png'));
  els.shareConsultBtn.addEventListener('click', () => shareOrDownload(state.consultBlobPromise, state.consultDataUrl, 'pureanvil-consult-card.png', 'PureAnvil 審美溝通參考卡'));
  els.downloadCollageBtn.addEventListener('click', () => downloadDataUrl(state.collageDataUrl, 'pureanvil-sculpt-4grid.png'));
  els.shareCollageBtn.addEventListener('click', () => shareOrDownload(state.collageBlobPromise, state.collageDataUrl, 'pureanvil-sculpt-4grid.png', '4 格微調方向對比圖'));

  els.privacyInfoBtn.addEventListener('click', () => els.aboutDialog.showModal());
  els.mobilePrivacyBtn?.addEventListener('click', () => els.aboutDialog.showModal());
  els.installGuideBtn.addEventListener('click', () => els.installDialog.showModal());
  els.dismissInAppBtn.addEventListener('click', () => { els.inAppBanner.hidden = true; });
  for (const b of document.querySelectorAll('[data-close]')) {
    b.addEventListener('click', () => closeTopLayer(document.getElementById(b.dataset.close)));
  }
  for (const d of [els.consultDialog, els.collageDialog, els.installDialog, els.aboutDialog, els.resetDialog]) attachDialogHelpers(d);
  if (!('switch' in HTMLInputElement.prototype)) {
    for (const sw of document.querySelectorAll('input[type="checkbox"][switch]')) {
      sw.setAttribute('role', 'switch');
    }
  }
}

if (/Line\/|Instagram|FBAN|FBAV|FB_IAB|YouTube/i.test(navigator.userAgent || '')) {
  els.inAppBanner.hidden = false;
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./sw.js?v=19').catch(() => {});
}

renderTabs();
renderPresets();
renderSliderGroups();
syncAllUI();
bindEvents();
loadDemoPhoto();
