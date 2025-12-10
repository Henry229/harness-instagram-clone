"use server";

import { auth } from "@/lib/auth";
import { db, likes } from "@/db";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function toggleLike(postId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("You must be logged in to like a post");
  }

  const existingLike = await db.query.likes.findFirst({
    where: and(
      eq(likes.postId, postId),
      eq(likes.userId, session.user.id)
    ),
  });

  if (existingLike) {
    // Unlike - remove the like
    await db.delete(likes).where(eq(likes.id, existingLike.id));
  } else {
    // Like - add a new like
    await db.insert(likes).values({
      postId,
      userId: session.user.id,
    });
  }

  revalidatePath("/feed");
  revalidatePath("/my-posts");

  return { liked: !existingLike };
}

export async function checkIfLiked(postId: string): Promise<boolean> {
  const session = await auth();

  if (!session?.user?.id) {
    return false;
  }

  const existingLike = await db.query.likes.findFirst({
    where: and(
      eq(likes.postId, postId),
      eq(likes.userId, session.user.id)
    ),
  });

  return !!existingLike;
}
