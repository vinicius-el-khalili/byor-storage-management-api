FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN apk add --no-cache git
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3000