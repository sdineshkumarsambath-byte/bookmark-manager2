import { GraphQLError } from "graphql";
import type { BookmarkStore, Folder, Bookmark, BookmarkPage } from "./types.js";
import { validateTake, validateTitle, validateUrl } from "./validation.js";

export interface ResolverContext {
  store: BookmarkStore;
}

type Resolver<Parent, Args, Result> = (parent: Parent, args: Args, context: ResolverContext) => Result | Promise<Result>;

type FolderArgs = { id: string };
type BookmarkArgs = { folderId?: string; search?: string; take?: number; cursor?: string };
type CreateBookmarkArgs = { title: string; url: string; tags: string[]; folderId: string };
type UpdateBookmarkArgs = { id: string; title?: string; url?: string; tags?: string[] };
type MoveBookmarkArgs = { id: string; folderId: string };

function notFound(message: string): GraphQLError {
  return new GraphQLError(message, { extensions: { code: "NOT_FOUND" } });
}

export const resolvers = {
  Query: {
    folders: (_parent: unknown, _args: Record<string, never>, context: ResolverContext) => context.store.getFolders(),
    folder: (_parent: unknown, args: FolderArgs, context: ResolverContext) => context.store.getFolder(args.id),
    bookmarks: (_parent: unknown, args: BookmarkArgs, context: ResolverContext): Promise<BookmarkPage> =>
      context.store.getBookmarks({
        ...(args.folderId ? { folderId: args.folderId } : {}),
        ...(args.search ? { search: args.search } : {}),
        ...(args.cursor ? { cursor: args.cursor } : {}),
        take: validateTake(args.take ?? 20)
      })
  },
  Folder: {
    createdAt: (folder: Folder) => folder.createdAt.toISOString(),
    bookmarks: (folder: Folder, _args: Record<string, never>, context: ResolverContext) =>
      context.store.getBookmarksForFolder(folder.id)
  },
  Bookmark: {
    createdAt: (bookmark: Bookmark) => bookmark.createdAt.toISOString(),
    folder: async (bookmark: Bookmark, _args: Record<string, never>, context: ResolverContext) => {
      const folder = await context.store.getFolder(bookmark.folderId);
      if (!folder) throw notFound("Folder not found");
      return folder;
    }
  },
  Mutation: {
    createFolder: (_parent: unknown, args: { name: string }, context: ResolverContext) => {
      if (!args.name.trim()) throw new GraphQLError("Folder name must not be empty", { extensions: { code: "BAD_USER_INPUT" } });
      return context.store.createFolder(args.name);
    },
    createBookmark: (_parent: unknown, args: CreateBookmarkArgs, context: ResolverContext) => {
      const title = validateTitle(args.title);
      const url = validateUrl(args.url);
      return context.store.folderExists(args.folderId).then((exists) => {
        if (!exists) throw notFound("Folder not found");
        return context.store.createBookmark({ ...args, title, url });
      });
    },
    updateBookmark: async (_parent: unknown, args: UpdateBookmarkArgs, context: ResolverContext) => {
      const bookmark = await context.store.updateBookmark({
        id: args.id,
        ...(args.title !== undefined ? { title: validateTitle(args.title) } : {}),
        ...(args.url !== undefined ? { url: validateUrl(args.url) } : {}),
        ...(args.tags !== undefined ? { tags: args.tags } : {})
      });
      if (!bookmark) throw notFound("Bookmark not found");
      return bookmark;
    },
    deleteBookmark: async (_parent: unknown, args: { id: string }, context: ResolverContext) => {
      if (!(await context.store.deleteBookmark(args.id))) throw notFound("Bookmark not found");
      return true;
    },
    moveBookmark: async (_parent: unknown, args: MoveBookmarkArgs, context: ResolverContext) => {
      if (!(await context.store.folderExists(args.folderId))) throw notFound("Folder not found");
      const bookmark = await context.store.moveBookmark(args.id, args.folderId);
      if (!bookmark) throw notFound("Bookmark not found");
      return bookmark;
    }
  }
};
