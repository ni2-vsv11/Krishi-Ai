"use client"

import Link from "next/link"
import { SignIn } from "@clerk/nextjs"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <img src="/indian-agriculture-pattern.png" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-lg md:text-xl font-heading text-foreground">Welcome Back</h2>
          <p className="text-muted-foreground text-sm md:text-base">Sign in to your farming account</p>
        </div>
        <SignIn
          appearance={{ elements: { card: "bg-card border border-border" } }}
          routing="hash"
          afterSignInUrl="/dashboard"
          signUpUrl="/auth/signup"
        />
        <div className="text-center mt-4 md:mt-6">
          <p className="text-muted-foreground text-sm md:text-base">
            New to Krishi AI? <Link href="/auth/signup" className="text-primary hover:underline font-medium">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
