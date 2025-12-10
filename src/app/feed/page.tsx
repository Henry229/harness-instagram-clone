import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db, posts, likes, users } from "@/db";
import { desc, eq, sql, and } from "drizzle-orm";
import { PostCard } from "@/components/PostCard";
import { PostGridSkeleton } from "@/components/PostCardSkeleton";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

const POSTS_PER_PAGE = 10;

interface FeedPageProps {
  searchParams: Promise<{ page?: string }>;
}

async function getFeedPosts(userId: string, page: number) {
  const offset = (page - 1) * POSTS_PER_PAGE;

  // Get posts with author info and like counts
  const feedPosts = await db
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
    .orderBy(desc(posts.createdAt))
    .limit(POSTS_PER_PAGE)
    .offset(offset);

  // Get total count for pagination
  const totalResult = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(posts);
  const total = totalResult[0]?.count || 0;

  return {
    posts: feedPosts.map((post) => ({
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
    })),
    totalPages: Math.ceil(total / POSTS_PER_PAGE),
    currentPage: page,
  };
}

async function FeedContent({ userId, page }: { userId: string; page: number }) {
  const { posts: feedPosts, totalPages, currentPage } = await getFeedPosts(userId, page);

  if (feedPosts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">No posts yet</h2>
        <p className="mb-4 text-muted-foreground">
          Be the first to share a photo!
        </p>
        <Button asChild>
          <Link href="/upload">Upload Photo</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {feedPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {currentPage > 1 && (
            <Button variant="outline" asChild>
              <Link href={`/feed?page=${currentPage - 1}`}>Previous</Link>
            </Button>
          )}
          <span className="px-4 text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <Button variant="outline" asChild>
              <Link href={`/feed?page=${currentPage + 1}`}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </>
  );
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || "1", 10));

  return (
    <div className="feed-content mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold">Feed</h1>

      <Suspense fallback={<PostGridSkeleton />}>
        <FeedContent userId={session.user.id} page={page} />
      </Suspense>

      <Navbar />
    </div>
  );
}
