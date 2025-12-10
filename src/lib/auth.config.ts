import type { NextAuthConfig } from "next-auth";

// Auth config that doesn't import database (for middleware/edge runtime)
export const authConfig: NextAuthConfig = {
  providers: [], // Providers will be added in auth.ts
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const protectedRoutes = ["/feed", "/upload", "/my-posts"];
      const authRoutes = ["/login", "/signup"];

      const isProtectedRoute = protectedRoutes.some((route) =>
        nextUrl.pathname.startsWith(route)
      );
      const isAuthRoute = authRoutes.some((route) =>
        nextUrl.pathname.startsWith(route)
      );

      // Redirect to login if accessing protected route without auth
      if (isProtectedRoute && !isLoggedIn) {
        return false; // Will redirect to signIn page
      }

      // Redirect to feed if accessing auth routes while logged in
      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/feed", nextUrl));
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
};
