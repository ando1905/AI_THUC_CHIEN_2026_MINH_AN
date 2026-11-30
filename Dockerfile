FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.json ./
COPY docs ./docs
COPY public ./public
COPY src ./src
EXPOSE 3000
ENV PORT=3000
CMD ["node", "--experimental-strip-types", "src/server/index.ts"]
