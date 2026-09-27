export function isLivePreviewDevRouteEnabled(
  nodeEnvironment: string | undefined,
): boolean {
  return nodeEnvironment === "development";
}
