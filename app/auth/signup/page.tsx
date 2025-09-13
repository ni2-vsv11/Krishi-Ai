"use client"

import Link from "next/link"
import { SignUp } from "@clerk/nextjs"

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <img src="/indian-agriculture-pattern.png" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-lg md:text-xl font-heading text-foreground">Join Krishi AI</h2>
          <p className="text-muted-foreground text-sm md:text-base">Create your farming account today</p>
        </div>
        <SignUp
          appearance={{ elements: { card: "bg-card border border-border" } }}
          routing="hash"
          afterSignUpUrl="/dashboard"
          signInUrl="/auth/login"
        />
        <div className="text-center mt-4 md:mt-6">
          <p className="text-muted-foreground text-sm md:text-base">
            Already have an account? <Link href="/auth/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
