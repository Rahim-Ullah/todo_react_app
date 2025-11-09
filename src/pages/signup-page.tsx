// import React from 'react'

import { SignupForm } from "@/components/signup-form";
import TopNav from "@/components/navbar"

const SignupPage = () => {
  return (
    <div className="min-h-svh w-full">
      <TopNav />
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <SignupForm />
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
