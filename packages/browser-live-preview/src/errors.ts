import type {
  BrowserPreviewHostErrorCodeV1,
  BrowserPreviewHostErrorV1,
  BrowserPreviewHostResultV1,
} from "./contracts.js";

const SAFE_MESSAGES: Record<BrowserPreviewHostErrorCodeV1, string> = {
  invalid_canvas_dimensions: "Canvas dimensions are invalid.",
  invalid_viewport: "Preview viewport dimensions are invalid.",
  unsupported_canvas_environment:
    "The browser Canvas environment is unsupported.",
  canvas_operation_failed: "The browser Canvas operation failed.",
};

export function hostFailureV1<T>(
  code: BrowserPreviewHostErrorCodeV1,
): BrowserPreviewHostResultV1<T> {
  return { ok: false, error: { code, message: SAFE_MESSAGES[code] } };
}

export function hostErrorV1(
  code: BrowserPreviewHostErrorCodeV1,
): BrowserPreviewHostErrorV1 {
  return { code, message: SAFE_MESSAGES[code] };
}

export class BrowserPreviewHostOperationErrorV1 extends Error {
  readonly code: BrowserPreviewHostErrorCodeV1;

  constructor(code: BrowserPreviewHostErrorCodeV1) {
    super(SAFE_MESSAGES[code]);
    this.name = "BrowserPreviewHostOperationErrorV1";
    this.code = code;
  }
}
