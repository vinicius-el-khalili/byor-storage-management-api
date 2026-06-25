# Dev Container (docker-compose.dev.yml)
FROM node:20-alpine AS development
WORKDIR /app
RUN apk add --no-cache git
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3000

# Default run (docker-compose.yml): build and serve
FROM node:20-alpine AS runner
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 3000
ENTRYPOINT ["sh", "docker-entrypoint.sh"]
