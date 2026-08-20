import type { Bookmark as PrismaBookmark, Folder as PrismaFolder } from "@prisma/client";

export type Folder = PrismaFolder;
export type Bookmark = PrismaBookmark;

export interface BookmarkFilters {
  folderId?: string;
  search?: string;
  take: number;
  cursor?: string;
}

export interface BookmarkPage {
  items: Bookmark[];
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface CreateBookmarkInput {
  title: string;
  url: string;
  tags: string[];
  folderId: string;
}

export interface UpdateBookmarkInput {
  id: string;
  title?: string;
  url?: string;
  tags?: string[];
}

export interface BookmarkStore {
  getFolders(): Promise<Folder[]>;
  getFolder(id: string): Promise<Folder | null>;
  getBookmarksForFolder(folderId: string): Promise<Bookmark[]>;
  getBookmarks(filters: BookmarkFilters): Promise<BookmarkPage>;
  createFolder(name: string): Promise<Folder>;
  createBookmark(input: CreateBookmarkInput): Promise<Bookmark>;
  updateBookmark(input: UpdateBookmarkInput): Promise<Bookmark | null>;
  deleteBookmark(id: string): Promise<boolean>;
  moveBookmark(id: string, folderId: string): Promise<Bookmark | null>;
  folderExists(id: string): Promise<boolean>;
}
