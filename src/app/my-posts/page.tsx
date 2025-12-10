import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db, posts, users } from "@/db";
import { desc, eq, sql } from "drizzle-orm";
import { PostCard } from "@/components/PostCard";
import { PostGridSkeleton } from "@/components/PostCardSkeleton";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

async function getMyPosts(userId: string) {
  const myPosts = await db
    .select({
      id: posts.id,
      imageUrl: posts.imageUrl,
      caption: posts.caption,
      createdAt: posts.createdAt,
      authorId: users.id,
      authorName: users.name,
      authorEmail: users.email,
      authorImage: users.image,
      likesCount: sql<number>`(SELECT COUNT(*) FROM likes WHERE likes.post_id = ${posts.id})`,
      isLiked: sql<boolean>`EXISTS(SELECT 1 FROM likes WHERE likes.post_id = ${posts.id} AND likes.user_id = ${userId})`,
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt));

  return myPosts.map((post) => ({
    id: post.id,
    imageUrl: post.imageUrl,
    caption: post.caption,
    createdAt: post.createdAt,
    author: {
      id: post.authorId,
      name: post.authorName,
      email: post.authorEmail,
      image: post.authorImage,
    },
    likesCount: Number(post.likesCount),
    isLiked: Boolean(post.isLiked),
  }));
}

async function MyPostsContent({ userId }: { userId: string }) {
  const myPosts = await getMyPosts(userId);

  if (myPosts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">No posts yet</h2>
        <p className="mb-4 text-muted-foreground">
          You haven&apos;t uploaded any photos yet.
        </p>
        <Button asChild>
          <Link href="/upload">Upload Your First Photo</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {myPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

export default async function MyPostsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="feed-content mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold">My Posts</h1>

      <Suspense fallback={<PostGridSkeleton />}>
        <MyPostsContent userId={session.user.id} />
      </Suspense>

      <Navbar />
    </div>
  );
}
