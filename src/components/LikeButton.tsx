"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleLike } from "@/actions/likes";
import { cn } from "@/lib/utils";

interface LikeButtonProps {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
}

export function LikeButton({ postId, initialLiked, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    // Optimistic update
    const newLiked = !liked;
    setLiked(newLiked);
    setCount((prev) => (newLiked ? prev + 1 : prev - 1));

    startTransition(async () => {
      try {
        await toggleLike(postId);
      } catch (error) {
        // Rollback on error
        setLiked(liked);
        setCount(count);
        console.error("Failed to toggle like:", error);
      }
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="gap-1.5 px-2"
      onClick={handleToggle}
      disabled={isPending}
    >
      <Heart
        className={cn(
          "h-5 w-5 transition-all",
          liked ? "fill-red-500 text-red-500" : "text-muted-foreground",
          isPending && "opacity-50"
        )}
      />
      <span className={cn("text-sm", liked && "text-red-500")}>
        {count}
      </span>
    </Button>
  );
}
