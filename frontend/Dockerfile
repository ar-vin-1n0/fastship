FROM node:24-bookworm-slim AS build
WORKDIR /srv/fastship
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG VITE_API_URL=http://localhost:8000
ARG VITE_MAILBOX_URL
RUN npm run typecheck && npm run build && npm prune --omit=dev --ignore-scripts

FROM node:24-bookworm-slim
WORKDIR /srv/fastship
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build /srv/fastship/package.json ./
COPY --from=build /srv/fastship/node_modules ./node_modules
COPY --from=build /srv/fastship/build ./build
USER node
EXPOSE 3000
CMD ["npm", "start"]
