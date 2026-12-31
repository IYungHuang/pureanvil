/**
 * Lightweight JSDoc interface contracts (zero build step, zero runtime overhead).
 * Serves as the pragmatic contract shared across #1 Makeup AR and future #2/#3/#4 tools.
 */

/**
 * @typedef {{ x: number, y: number, z?: number }} NormalizedLandmark
 */

/**
 * @typedef {{
 *   landmarks: NormalizedLandmark[],
 *   blendshapes: { categories?: Array<{ categoryName: string, score: number }> } | null,
 * }} DetectionResult
 */

/**
 * @typedef {{
 *   intensity: number,
 *   base: number,
 *   coverage: number,
 *   concealer: number,
 *   brow: number,
 *   blush: number,
 *   eye: number,
 *   lip: number,
 *   lens: number,
 *   enableBase: boolean,
 *   enableBrow: boolean,
 *   enableBlush: boolean,
 *   enableEye: boolean,
 *   enableLip: boolean,
 *   enableLens: boolean,
 * }} MakeupControls
 */

/**
 * Shared per-frame rendering context passed to every VisualPass.
 * @typedef {{
 *   ctx: CanvasRenderingContext2D,
 *   srcCanvas: HTMLCanvasElement,
 *   layerCanvas: HTMLCanvasElement,
 *   layerCtx: CanvasRenderingContext2D,
 *   smallCanvas: HTMLCanvasElement,
 *   smallCtx: CanvasRenderingContext2D,
 *   smallBlurCanvas: HTMLCanvasElement,
 *   smallBlurCtx: CanvasRenderingContext2D,
 *   w: number,
 *   h: number,
 *   lm: NormalizedLandmark[],
 *   blendshapes: DetectionResult['blendshapes'],
 *   faceWidth: number,
 *   blurUnit: number,
 *   preset: any,
 *   controls: MakeupControls,
 *   master: number,
 *   strengths: {
 *     base: number,
 *     coverage: number,
 *     concealer: number,
 *     brow: number,
 *     blush: number,
 *     eye: number,
 *     lip: number,
 *     lens: number,
 *     openSubjRight: number,
 *     openSubjLeft: number,
 *   },
 *   setFilter: (c: CanvasRenderingContext2D, px: number) => void,
 *   applyDownsampledBlur: (src: HTMLCanvasElement, dst: HTMLCanvasElement, passes?: number) => void,
 * }} RenderContext
 */

/**
 * @typedef {{
 *   shadeId: string,
 *   undertoneLabel: string,
 *   depthLabel: string,
 *   avgHex: string,
 *   summary: string,
 *   recommendedShadeName: string,
 * }} SkinAnalysisResult
 */

/**
 * @typedef {{
 *   width?: number,
 *   height?: number,
 *   title: string,
 *   subtitle: string,
 *   footer: string,
 *   tiles: Array<{ id: string, label: string, swatches?: string[], badgeText?: string }>,
 *   renderTile: (ctx: CanvasRenderingContext2D, tile: { id: string }, w: number, h: number) => void,
 * }} CollageConfig
 */

export {};
