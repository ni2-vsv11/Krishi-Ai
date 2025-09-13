import { clerkMiddleware } from "@clerk/nextjs/server"

export default clerkMiddleware({
  publicRoutes: ["/", "/auth/login(.*)", "/auth/signup(.*)", "/api/health", "/api/weather"],
  ignoredRoutes: ["/api/webhooks(.*)"]
})

export const config = {
  matcher: ["/((?!.+\\.[\\.\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}


