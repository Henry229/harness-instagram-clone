import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LikeButton } from "./LikeButton";

interface PostCardProps {
  post: {
    id: string;
    imageUrl: string;
    caption: string | null;
    createdAt: Date | string | null;
    author: {
      id: string;
      name: string | null;
      email: string;
      image: string | null;
    };
    likesCount: number;
    isLiked: boolean;
  };
}

export function PostCard({ post }: PostCardProps) {
  const authorName = post.author.name || post.author.email.split("@")[0];
  const authorInitial = authorName.charAt(0).toUpperCase();

  // Handle both Date objects and string timestamps
  let timeAgo = "just now";
  if (post.createdAt) {
    try {
      const date = post.createdAt instanceof Date
        ? post.createdAt
        : new Date(post.createdAt);
      if (!isNaN(date.getTime())) {
        timeAgo = formatDistanceToNow(date, { addSuffix: true });
      }
    } catch {
      timeAgo = "just now";
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Avatar className="h-8 w-8">
          <AvatarImage src={post.author.image || undefined} alt={authorName} />
          <AvatarFallback>{authorInitial}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{authorName}</span>
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
        </div>
      </CardHeader>

      <div className="relative aspect-square w-full">
        <Image
          src={post.imageUrl}
          alt={post.caption || "Post image"}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <CardFooter className="flex flex-col items-start gap-2 p-4">
        <LikeButton
          postId={post.id}
          initialLiked={post.isLiked}
          initialCount={post.likesCount}
        />
        {post.caption && (
          <CardContent className="p-0">
            <p className="text-sm">
              <span className="font-medium">{authorName}</span>{" "}
              {post.caption}
            </p>
          </CardContent>
        )}
      </CardFooter>
    </Card>
  );
}
