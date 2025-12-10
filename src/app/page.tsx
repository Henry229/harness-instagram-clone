import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Camera, Heart, Upload } from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  // Redirect authenticated users to feed
  if (session?.user) {
    redirect("/feed");
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-12">
      <div className="mx-auto max-w-md text-center">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-primary/10 p-4">
              <Camera className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            PhotoSnap
          </h1>
          <p className="text-lg text-muted-foreground">
            Share your moments with the world. Upload photos, discover amazing content, and connect with others.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="mb-8 grid grid-cols-2 gap-4">
          <div className="rounded-lg border bg-card p-4 text-center">
            <Upload className="mx-auto mb-2 h-6 w-6 text-primary" />
            <p className="text-sm font-medium">Easy Uploads</p>
            <p className="text-xs text-muted-foreground">Share photos instantly</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <Heart className="mx-auto mb-2 h-6 w-6 text-red-500" />
            <p className="text-sm font-medium">Like & Engage</p>
            <p className="text-xs text-muted-foreground">Show your appreciation</p>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button size="lg" asChild className="w-full sm:w-auto">
            <Link href="/signup">Get Started</Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-xs text-muted-foreground">
          Join thousands of users sharing their favorite moments
        </p>
      </div>
    </div>
  );
}
