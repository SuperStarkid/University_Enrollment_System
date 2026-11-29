FROM node:24-bookworm-slim

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./backend/
RUN npm ci --prefix backend --omit=dev

COPY backend/server.js ./backend/
COPY backend/src ./backend/src
COPY database ./database

USER node

CMD ["node", "backend/server.js"]
