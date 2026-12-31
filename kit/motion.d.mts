export type MotionResponse = "standard" | "icon" | "quiet" | "flat" | "switch" | "none";
export interface MotionOptions {
  /** Return undefined to use the element's data-sds-effect or the built-in response. */
  response?: (control: HTMLButtonElement | HTMLInputElement) => MotionResponse | undefined;
}
/** Bind feedback to one host surface. Call the returned cleanup on unmount. */
export declare function mountMotion(root: HTMLElement, options?: MotionOptions): () => void;
