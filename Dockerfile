FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/partner-ops ./apps/partner-ops
COPY packages ./packages
COPY services ./services
COPY apps/classic-web ./apps/classic-web
COPY server.js ./server.js

RUN npm ci --omit=dev

ENV HOST=0.0.0.0
ENV NODE_ENV=production

EXPOSE 3000
CMD ["node", "server.js"]
