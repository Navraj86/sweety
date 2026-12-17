FROM node:24-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY client/package.json client/

# Build the client
FROM base AS client
RUN npm ci --workspace client
COPY client client
RUN npm run build

# Run the API, which also serves the built client
FROM base
ENV NODE_ENV=production
RUN npm ci --workspace server --omit=dev
COPY server server
COPY --from=client /app/client/dist client/dist
USER node
CMD ["sh", "-c", "node server/db/migrate.js && node server/src/index.js"]
