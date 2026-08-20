import { createSchema, createYoga } from "@graphql-yoga/node";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { PrismaClient } from "@prisma/client";
import { PrismaBookmarkStore } from "./prisma-store.js";
import { resolvers, type ResolverContext } from "./resolvers.js";

const typeDefs = await readFile(new URL("../schema.graphql", import.meta.url), "utf8");
const prisma = new PrismaClient();
const context: ResolverContext = { store: new PrismaBookmarkStore(prisma) };
const schema = createSchema({ typeDefs, resolvers });
const yoga = createYoga({ schema, context: () => context });
const port = Number(process.env.PORT ?? 4000);

const requestListener = yoga as unknown as Parameters<typeof createServer>[0];
createServer(requestListener).listen(port, () => {
  console.log(`GraphQL API running at http://localhost:${port}/graphql`);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
