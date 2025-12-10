"use server";

import { auth } from "@/lib/auth";
import { db, posts } from "@/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const createPostSchema = z.object({
  imageUrl: z.string().url("Invalid image URL"),
  caption: z.string().max(500, "Caption is too long").optional(),
});

export type PostActionState = {
  error?: string;
  success?: boolean;
};

export async function createPost(
  _prevState: PostActionState,
  formData: FormData
): Promise<PostActionState> {
  try {
    console.log("[createPost] Starting...");
    const session = await auth();
    console.log("[createPost] Session:", JSON.stringify(session, null, 2));

    if (!session?.user?.id) {
      console.log("[createPost] No session, returning error");
      return { error: "You must be logged in to create a post" };
    }
    console.log("[createPost] User ID:", session.user.id);

    const validatedFields = createPostSchema.safeParse({
      imageUrl: formData.get("imageUrl"),
      caption: formData.get("caption") || undefined,
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors[0]?.message || "Invalid input",
      };
    }

    const { imageUrl, caption } = validatedFields.data;

    await db.insert(posts).values({
      userId: session.user.id,
      imageUrl,
      caption: caption || null,
    });

    revalidatePath("/feed");
    revalidatePath("/my-posts");

  } catch (error) {
    console.error("Create post error:", error);
    return { error: "Failed to create post. Please try again." };
  }

  redirect("/feed");
}

export async function createPostDirect(imageUrl: string, caption?: string) {
  console.log("[createPostDirect] Starting post creation...");
  const session = await auth();
  console.log("[createPostDirect] Session:", JSON.stringify(session, null, 2));

  if (!session?.user?.id) {
    console.error("[createPostDirect] No user session found!");
    throw new Error("Unauthorized");
  }

  console.log("[createPostDirect] Creating post for user:", session.user.id);

  await db.insert(posts).values({
    userId: session.user.id,
    imageUrl,
    caption: caption || null,
  });

  console.log("[createPostDirect] Post created successfully!");
  revalidatePath("/feed");
  revalidatePath("/my-posts");
}
