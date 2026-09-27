import { notFound } from "next/navigation";

import { ImageOutputValidationBridgeHost } from "./ImageOutputValidationBridgeHost";
import { isImageOutputValidationRouteEnabled } from "./route-policy";

export default function ImageOutputValidationPage() {
  if (
    !isImageOutputValidationRouteEnabled(
      process.env.APP_PROMO_IMAGE_VALIDATION_BUILD,
    )
  )
    notFound();
  return <ImageOutputValidationBridgeHost />;
}
