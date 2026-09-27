"use client";

import { useEffect } from "react";

import { installImageValidationBrowserBridgeV1 } from "./browser-bridge";

export function ImageOutputValidationBridgeHost() {
  useEffect(() => installImageValidationBrowserBridgeV1(document), []);
  return <main aria-label="Image output validation" />;
}
