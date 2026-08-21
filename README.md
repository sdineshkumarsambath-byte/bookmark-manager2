# Bookmark Manager GraphQL API

A GraphQL API for organizing and managing bookmarks with folders, search, and cursor-based pagination. Built with Bun, TypeScript, GraphQL Yoga, Prisma, and PostgreSQL.

## Setup

Requirements: [Bun](https://bun.sh), Docker Desktop, and Git.

```sh
git clone <your-repository-url>
cd bookmark-manager2
copy .env.example .env
docker compose up -d
bun install
bun run gendb
bun run migrate -- --name init
bun run dev
```

The API is available at `http://localhost:4000/graphql`. The first migration command creates the Prisma migration through Prisma's migration tooling; do not hand-edit generated migration SQL.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string. The example points to the Compose database.
- `PORT`: HTTP port for the GraphQL server, default `4000`.

## Database

`docker compose up -d` starts PostgreSQL 16 with database `bookmarks`, user `bookmarks`, and password `bookmarks`. Prisma owns the schema through `prisma/schema.prisma` and migrations in `prisma/migrations`. Run `bun run migrate -- --name <migration-name>` after schema changes.

## API

Queries:

- `folders`: all folders, each with nested `bookmarks`.
- `folder(id)`: one folder or `null`.
- `bookmarks(folderId, search, take, cursor)`: a page of bookmarks. `search` is a case-insensitive title substring match.

Mutations:

- `createFolder(name)`
- `createBookmark(title, url, tags, folderId)`
- `updateBookmark(id, title, url, tags)`
- `deleteBookmark(id)`
- `moveBookmark(id, folderId)`

Bookmark pagination uses Prisma's cursor query with a stable `createdAt ASC, id ASC` order. Each request fetches one extra record; `hasNextPage` and `nextCursor` are returned only when another record exists. Pass the returned cursor to the next request.

## Tests

Unit tests use a typed fake store for fast resolver behavior checks:

```sh
bun run test
```

The integration test requires PostgreSQL and the migration to be running:

```sh
bun run test:integration
```

Run all optional quality checks with `bun run sanity`.

## How I'd Extend This

For production, I would add authentication and per-user authorization, request-level caching and DataLoader batching, stronger search using PostgreSQL full-text or a dedicated search index, structured logs and tracing, health/readiness endpoints, API versioning, and connection-pool-aware horizontal scaling. Those concerns are intentionally outside this focused assignment.
