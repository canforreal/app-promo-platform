# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

WORKDIR /workspace/repo
COPY . .

RUN --network=none find . -type d -exec chmod 0755 {} + && find . -type f -exec chmod 0644 {} + && node scripts/image-validation/runtime-control.mjs verify-context
RUN --network=default corepack enable && corepack prepare pnpm@11.19.0 --activate && test "$(pnpm --version)" = "11.19.0" && pnpm install --frozen-lockfile
RUN --network=none test "$(pnpm --version)" = "11.19.0" && node -e "const p=require('./node_modules/playwright/package.json');if(p.version!=='1.63.0')process.exit(1)"
RUN --network=none pnpm --filter @app-promo/template-schema build
RUN --network=none pnpm --filter @app-promo/template-engine build
RUN --network=none pnpm --filter @app-promo/scene-renderer build
RUN --network=none pnpm --filter @app-promo/browser-live-preview build
RUN --network=none APP_PROMO_IMAGE_VALIDATION_BUILD=1 pnpm --dir apps/web exec next build
RUN --network=none node scripts/image-validation/runtime-control.mjs prepare-runtime

WORKDIR /workspace/repo
ENTRYPOINT ["node", "/workspace/repo/scripts/image-validation/runtime.mjs"]
