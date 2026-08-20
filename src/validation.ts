import { GraphQLError } from "graphql";
import { z } from "zod";

const titleSchema = z.string().trim().min(1, "Bookmark title must not be empty");
const urlSchema = z.string().url("Bookmark URL must be a valid URL");

export function validateTitle(title: string): string {
  const result = titleSchema.safeParse(title);
  if (!result.success) {
    throw new GraphQLError(result.error.issues[0]?.message ?? "Invalid bookmark title", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  return result.data;
}

export function validateUrl(url: string): string {
  const result = urlSchema.safeParse(url);
  if (!result.success) {
    throw new GraphQLError(result.error.issues[0]?.message ?? "Invalid bookmark URL", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  return result.data;
}

export function validateTake(take: number): number {
  if (!Number.isInteger(take) || take < 1 || take > 100) {
    throw new GraphQLError("take must be an integer between 1 and 100", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  return take;
}
