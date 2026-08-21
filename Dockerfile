FROM node:22-alpine
WORKDIR /app
RUN npm install -g bun
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build
ENV PORT=4000 DATABASE_URL=postgresql://bookmarks:bookmarks@postgres:5432/bookmarks?schema=public
EXPOSE 4000
CMD ["bun", "run", "dev"]
