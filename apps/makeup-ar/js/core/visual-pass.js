/**
 * Minimal pragmatic base class for ordered visual rendering layers.
 * Subclasses implement `apply(rc)` and optionally override `isEnabled(rc)`.
 * Future #2 Face Reshape can plug a `MeshWarpPass extends VisualPass` directly into VisualPipeline.
 */
export class VisualPass {
  /**
   * @param {string} name
   */
  constructor(name) {
    if (new.target === VisualPass) {
      throw new Error('VisualPass is abstract; extend it with a concrete pass.');
    }
    this.name = name;
  }

  /**
   * Return false to skip work for this frame cleanly.
   * @param {import('./types.js').RenderContext} _rc
   * @returns {boolean}
   */
  isEnabled(_rc) {
    return true;
  }

  /**
   * @param {import('./types.js').RenderContext} _rc
   */
  apply(_rc) {
    throw new Error(`VisualPass "${this.name}" must implement apply(rc).`);
  }
}
