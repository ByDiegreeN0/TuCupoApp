# Development server only. The app for the stores is not built here.
FROM node:22-bookworm-slim

WORKDIR /app
RUN chown node:node /app
USER node

# Dependencies first: they are only reinstalled when these files change.
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

COPY --chown=node:node . .

EXPOSE 8081
CMD ["npx", "expo", "start", "--lan", "--port", "8081"]
