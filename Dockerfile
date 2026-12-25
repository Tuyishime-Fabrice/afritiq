FROM node:24-slim AS build
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package*.json ./
RUN npm ci
COPY . .
# The address is part of every page (search engines, sharing) and decides which name the forms accept, so it is set when building.
ARG SITE_URL=https://afritiq.com
ARG PUBLIC_ANALYTICS
ARG PUBLIC_ANALYTICS_ID
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
# Ask AFRITIQ keeps the amount spent today here. Mount a volume at /app/.data to keep it when the container is replaced.
RUN mkdir .data && chown node:node .data
USER node
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD ["node", "-e", "fetch('http://127.0.0.1:4321/').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/server/entry.mjs"]
