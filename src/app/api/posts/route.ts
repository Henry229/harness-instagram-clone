import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, posts } from "@/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const createPostSchema = z.object({
  imageUrl: z.string().min(1, "Image URL is required"),
  caption: z.string().max(500, "Caption is too long").optional(),
});

export async function POST(request: Request) {
  try {
    console.log("[API /api/posts] Starting post creation...");
    const session = await auth();
    console.log("[API /api/posts] Session:", JSON.stringify(session, null, 2));

    if (!session?.user?.id) {
      console.log("[API /api/posts] No session found!");
      return NextResponse.json(
        { error: "You must be logged in to create a post" },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log("[API /api/posts] Request body:", body);

    const validatedFields = createPostSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { error: validatedFields.error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    let { imageUrl, caption } = validatedFields.data;

    // Extract original path if it's a Next.js image optimization URL
    // e.g., http://localhost:3003/_next/image?url=%2Fuploads%2Fxxx.png&w=3840&q=75
    if (imageUrl.includes('/_next/image')) {
      try {
        const url = new URL(imageUrl);
        const originalUrl = url.searchParams.get('url');
        if (originalUrl) {
          imageUrl = decodeURIComponent(originalUrl);
          console.log("[API /api/posts] Extracted original URL:", imageUrl);
        }
      } catch (e) {
        console.log("[API /api/posts] Could not parse image URL, using as-is");
      }
    }

    await db.insert(posts).values({
      userId: session.user.id,
      imageUrl,
      caption: caption || null,
    });

    console.log("[API /api/posts] Post created successfully!");

    revalidatePath("/feed");
    revalidatePath("/my-posts");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API /api/posts] Error:", error);
    return NextResponse.json(
      { error: "Failed to create post. Please try again." },
      { status: 500 }
    );
  }
}
