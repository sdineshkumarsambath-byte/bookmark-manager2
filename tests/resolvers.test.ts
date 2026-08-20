import { describe, expect, it } from "vitest";
import type { Bookmark, BookmarkFilters, BookmarkPage, BookmarkStore, CreateBookmarkInput, Folder, UpdateBookmarkInput } from "../src/types.js";
import { resolvers, type ResolverContext } from "../src/resolvers.js";

const folder: Folder = { id: "folder-1", name: "Work", createdAt: new Date("2026-01-01") };
const bookmark: Bookmark = {
  id: "bookmark-1",
  title: "Example",
  url: "https://example.com",
  tags: ["reference"],
  folderId: folder.id,
  createdAt: new Date("2026-01-02")
};

class FakeStore implements BookmarkStore {
  public created: CreateBookmarkInput | undefined;
  public page: BookmarkPage = { items: [bookmark], nextCursor: null, hasNextPage: false };

  getFolders = async (): Promise<Folder[]> => [folder];
  getFolder = async (id: string): Promise<Folder | null> => id === folder.id ? folder : null;
  getBookmarksForFolder = async (): Promise<Bookmark[]> => [bookmark];
  getBookmarks = async (_filters: BookmarkFilters): Promise<BookmarkPage> => this.page;
  createFolder = async (): Promise<Folder> => folder;
  createBookmark = async (input: CreateBookmarkInput): Promise<Bookmark> => { this.created = input; return bookmark; };
  updateBookmark = async (_input: UpdateBookmarkInput): Promise<Bookmark | null> => bookmark;
  deleteBookmark = async (id: string): Promise<boolean> => id === bookmark.id;
  moveBookmark = async (): Promise<Bookmark | null> => bookmark;
  folderExists = async (id: string): Promise<boolean> => id === folder.id;
}

describe("bookmark resolvers", () => {
  it("creates a bookmark after validating and normalizing its title", async () => {
    const store = new FakeStore();
    const context: ResolverContext = { store };
    await resolvers.Mutation.createBookmark({}, {
      title: "  Read this  ", url: "https://example.com", tags: ["read"], folderId: folder.id
    }, context);
    expect(store.created?.title).toBe("Read this");
    expect(store.created?.url).toBe("https://example.com");
  });

  it("rejects whitespace-only titles with a GraphQL input error", async () => {
    const context: ResolverContext = { store: new FakeStore() };
    expect(() => resolvers.Mutation.createBookmark({}, {
      title: "   ", url: "https://example.com", tags: [], folderId: folder.id
    }, context)).toThrowError("Bookmark title must not be empty");
  });

  it("rejects a bookmark in a missing folder", async () => {
    const context: ResolverContext = { store: new FakeStore() };
    await expect(resolvers.Mutation.createBookmark({}, {
      title: "Valid", url: "https://example.com", tags: [], folderId: "missing"
    }, context)).rejects.toMatchObject({ extensions: { code: "NOT_FOUND" } });
  });

  it("passes cursor pagination options to the store", async () => {
    const store = new FakeStore();
    store.getBookmarks = async (filters) => {
      expect(filters).toMatchObject({ take: 2, cursor: "bookmark-0", search: "Example" });
      return store.page;
    };
    await resolvers.Query.bookmarks({}, { take: 2, cursor: "bookmark-0", search: "Example" }, { store });
  });
});
