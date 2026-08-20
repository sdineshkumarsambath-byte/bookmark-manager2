import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaBookmarkStore } from "../../src/prisma-store.js";

const prisma = new PrismaClient();
const store = new PrismaBookmarkStore(prisma);

describe("PostgreSQL integration", () => {
  let folderId = "";

  beforeAll(async () => {
    await prisma.bookmark.deleteMany();
    await prisma.folder.deleteMany();
    const folder = await store.createFolder("Integration");
    folderId = folder.id;
  });

  afterAll(async () => {
    await prisma.bookmark.deleteMany();
    await prisma.folder.deleteMany();
    await prisma.$disconnect();
  });

  it("persists and paginates bookmarks through PostgreSQL", async () => {
    await store.createBookmark({ title: "One", url: "https://one.example", tags: [], folderId });
    await store.createBookmark({ title: "Two", url: "https://two.example", tags: [], folderId });
    const firstPage = await store.getBookmarks({ folderId, take: 1 });
    expect(firstPage.items).toHaveLength(1);
    expect(firstPage.hasNextPage).toBe(true);
    const secondPage = await store.getBookmarks({
      folderId,
      take: 1,
      ...(firstPage.nextCursor ? { cursor: firstPage.nextCursor } : {})
    });
    expect(secondPage.items).toHaveLength(1);
    expect(secondPage.items[0]?.id).not.toBe(firstPage.items[0]?.id);
  });
});
