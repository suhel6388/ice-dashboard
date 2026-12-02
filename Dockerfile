FROM node:22-alpine

WORKDIR /app

# Native dependencies required by sharp / @react-pdf/renderer / pg
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma.config.ts ./prisma.config.ts
RUN npx prisma generate

COPY . .

# Ensure Unix line endings for entrypoint
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
