import { isImageOutputValidationRouteEnabled } from "../route-policy";

const BODY = '{"ready":true,"version":1}\n';

export function GET() {
  if (
    !isImageOutputValidationRouteEnabled(
      process.env.APP_PROMO_IMAGE_VALIDATION_BUILD,
    )
  ) {
    return new Response("Not Found", { status: 404 });
  }
  return new Response(BODY, {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
