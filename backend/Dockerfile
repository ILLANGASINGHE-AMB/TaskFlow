FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY src ./src

ENV NODE_ENV=production
ENV NODE_OPTIONS=--max-old-space-size=256

EXPOSE 3000

USER node

CMD ["npm", "start"]
