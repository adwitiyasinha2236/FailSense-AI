import { clerkMiddleware } from "@clerk/nextjs/server";

export default process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  ? clerkMiddleware()
  : function publicWorkspace() {};

export const config = { matcher: ["/", "/api/:path*"] };
