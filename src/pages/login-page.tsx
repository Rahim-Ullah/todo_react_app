// import React from 'react'

import { LoginForm } from "@/components/login-form"
import { useLocation } from "react-router"
import TopNav from "@/components/navbar"

const LoginPage = () => {
  const loc = useLocation()
  // location.state may contain { from, error }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const state = (loc.state as any) || {}

  return (
    <div className="min-h-svh w-full">
      <TopNav />
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          {state?.error && (
            <div className="mb-4 rounded-md bg-accent px-4 py-2 text-accent-foreground">
              {state.error}
            </div>
          )}
          <LoginForm />
        </div>
      </div>
    </div>
  )
}

export default LoginPage