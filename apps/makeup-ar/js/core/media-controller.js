/**
 * Shared photo normalization (EXIF + safe downscaling) and camera lifecycle helper.
 * Prevents iOS Safari 12–48MP OOM, camera stream leaks on rapid switching, and rAF waste.
 */

export const MAX_PHOTO_DIM = 1440;
export const MAX_VIDEO_DIM = 720;

function loadImageFromBlob(blob) {
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
    img.src = url;
  });
}

export function loadImageUrl(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Normalize uploaded File/Blob or HTMLImageElement into a bounded Canvas.
 */
export async function decodeAndNormalizeImage(source, maxDim = MAX_PHOTO_DIM) {
  let w;
  let h;
  let drawable = source;
  let shouldClose = false;

  if (source instanceof File || source instanceof Blob) {
    if (typeof createImageBitmap === 'function') {
      try {
        drawable = await createImageBitmap(source, { imageOrientation: 'from-image' });
        shouldClose = true;
        w = drawable.width;
        h = drawable.height;
      } catch {
        drawable = await loadImageFromBlob(source);
        w = drawable.naturalWidth || drawable.width;
        h = drawable.naturalHeight || drawable.height;
      }
    } else {
      drawable = await loadImageFromBlob(source);
      w = drawable.naturalWidth || drawable.width;
      h = drawable.naturalHeight || drawable.height;
    }
  } else {
    w = source.naturalWidth || source.width;
    h = source.naturalHeight || source.height;
  }

  const scale = Math.max(w, h) > maxDim ? maxDim / Math.max(w, h) : 1;
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));

  const c = document.createElement('canvas');
  c.width = tw;
  c.height = th;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(drawable, 0, 0, tw, th);

  if (shouldClose && typeof drawable.close === 'function') drawable.close();
  return c;
}

export function computeBoundedSize(vw, vh, maxDim = MAX_VIDEO_DIM) {
  const scale = Math.max(vw, vh) > maxDim ? maxDim / Math.max(vw, vh) : 1;
  return {
    w: Math.max(1, Math.round(vw * scale)),
    h: Math.max(1, Math.round(vh * scale)),
  };
}

/**
 * Race-safe camera session wrapper with monotonic timestamps and visibility pause/resume.
 */
export class CameraController {
  /**
   * @param {HTMLVideoElement} videoEl
   */
  constructor(videoEl) {
    this.videoEl = videoEl;
    this.stream = null;
    this.sessionId = 0;
    this.rafId = null;
    this.lastVideoTime = -1;
    this.lastDetectTs = 0;
  }

  isSupported() {
    return Boolean(navigator.mediaDevices?.getUserMedia);
  }

  /**
   * Start camera stream with abort-safe session token.
   * Returns { sessionId, active } (active=false means caller was superseded).
   */
  async start(beforeReadyCheck) {
    const sid = ++this.sessionId;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } },
      audio: false,
    });
    if (sid !== this.sessionId || (beforeReadyCheck && !beforeReadyCheck())) {
      for (const t of stream.getTracks()) t.stop();
      return { sessionId: sid, active: false };
    }
    this.stream = stream;
    this.videoEl.srcObject = stream;
    await this.videoEl.play();
    if (sid !== this.sessionId || (beforeReadyCheck && !beforeReadyCheck())) {
      this.stop();
      return { sessionId: sid, active: false };
    }
    this.lastVideoTime = -1;
    return { sessionId: sid, active: true };
  }

  nextTimestamp() {
    const now = Math.max(Math.round(performance.now()), this.lastDetectTs + 1);
    this.lastDetectTs = now;
    return now;
  }

  startLoop(sessionId, onFrame, onEnded) {
    const loop = () => {
      if (sessionId !== this.sessionId) return;
      if (document.hidden) {
        this.rafId = null;
        return;
      }
      const v = this.videoEl;
      if (v.readyState >= 2 && v.videoWidth > 0) {
        const track = this.stream?.getVideoTracks()?.[0];
        if (track && track.readyState === 'ended') {
          this.stop();
          onEnded?.();
          return;
        }
        const frameChanged = v.currentTime !== this.lastVideoTime;
        if (frameChanged) this.lastVideoTime = v.currentTime;
        onFrame({ video: v, frameChanged, timestamp: frameChanged ? this.nextTimestamp() : this.lastDetectTs });
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  pauseLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resumeLoop(onFrame, onEnded) {
    if (this.stream && this.rafId === null && !document.hidden) {
      this.startLoop(this.sessionId, onFrame, onEnded);
    }
  }

  stop() {
    this.sessionId += 1;
    this.pauseLoop();
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.lastVideoTime = -1;
  }
}
