import { PrismaClient } from "@prisma/client";
import type {
  BookmarkFilters,
  BookmarkPage,
  BookmarkStore,
  CreateBookmarkInput,
  Folder,
  Bookmark,
  UpdateBookmarkInput
} from "./types.js";

export class PrismaBookmarkStore implements BookmarkStore {
  public constructor(private readonly prisma: PrismaClient) {}

  getFolders(): Promise<Folder[]> {
    return this.prisma.folder.findMany({ orderBy: { createdAt: "asc" } });
  }

  getFolder(id: string): Promise<Folder | null> {
    return this.prisma.folder.findUnique({ where: { id } });
  }

  getBookmarksForFolder(folderId: string): Promise<Bookmark[]> {
    return this.prisma.bookmark.findMany({ where: { folderId }, orderBy: { createdAt: "asc" } });
  }

  async getBookmarks(filters: BookmarkFilters): Promise<BookmarkPage> {
    const rows = await this.prisma.bookmark.findMany({
      where: {
        ...(filters.folderId ? { folderId: filters.folderId } : {}),
        ...(filters.search ? { title: { contains: filters.search, mode: "insensitive" } } : {})
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: filters.take + 1,
      ...(filters.cursor ? { skip: 1, cursor: { id: filters.cursor } } : {})
    });
    const hasNextPage = rows.length > filters.take;
    const items = hasNextPage ? rows.slice(0, filters.take) : rows;
    return {
      items,
      hasNextPage,
      nextCursor: hasNextPage ? items.at(-1)?.id ?? null : null
    };
  }

  createFolder(name: string): Promise<Folder> {
    return this.prisma.folder.create({ data: { name: name.trim() } });
  }

  createBookmark(input: CreateBookmarkInput): Promise<Bookmark> {
    return this.prisma.bookmark.create({ data: input });
  }

  updateBookmark(input: UpdateBookmarkInput): Promise<Bookmark | null> {
    const { id, ...data } = input;
    return this.prisma.bookmark.update({ where: { id }, data }).catch(() => null);
  }

  async deleteBookmark(id: string): Promise<boolean> {
    try {
      await this.prisma.bookmark.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  moveBookmark(id: string, folderId: string): Promise<Bookmark | null> {
    return this.prisma.bookmark.update({ where: { id }, data: { folderId } }).catch(() => null);
  }

  async folderExists(id: string): Promise<boolean> {
    return (await this.prisma.folder.count({ where: { id } })) > 0;
  }
}
