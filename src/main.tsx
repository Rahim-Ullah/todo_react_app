import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router";
import LoginPage from './pages/login-page.tsx';
// import { Sign } from 'crypto';
import SignupPage from './pages/signup-page.tsx';
import TodoPage from './pages/todo-page.tsx';
import { isAuthenticated } from "@/lib/auth"
import NotFound from './pages/not-found'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, error: "You must sign in to view that page" }}
        replace
      />
    )
  }
  return <>{children}</>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/signup' element={<SignupPage />} />
      <Route path='/todos' element={<RequireAuth><TodoPage /></RequireAuth>} />
      <Route path='*' element={<NotFound />} />
    </Routes>
    </BrowserRouter>
  </StrictMode>,
)
