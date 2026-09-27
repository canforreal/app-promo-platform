import { notFound } from "next/navigation";

import { LivePreviewFixture } from "./LivePreviewFixture";
import { isLivePreviewDevRouteEnabled } from "./route-policy";

export default function LivePreviewDevelopmentPage() {
  if (!isLivePreviewDevRouteEnabled(process.env.NODE_ENV)) notFound();

  return <LivePreviewFixture />;
}
