import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Link, useNavigate } from "react-router"
import { useState } from "react"
import { registerUser } from "@/lib/auth"

type FormState = { name: string; email: string; password: string; confirm: string }

export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
  const nav = useNavigate()
  const [state, setState] = useState<FormState>({ name: "", email: "", password: "", confirm: "" })
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!state.name || !state.email || !state.password) {
      setError("Please fill all fields")
      return
    }
    if (state.password.length < 6) {
      setError("Password too short")
      return
    }
    if (state.password !== state.confirm) {
      setError("Passwords do not match")
      return
    }

    try {
      registerUser({ name: state.name, email: state.email, password: state.password })
      // auto-logged in by registerUser
      nav("/todos")
    } catch (err: unknown) {
      let msg = "Failed to register"
      if (err && typeof err === "object" && "message" in err) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        msg = (err as any).message
      } else if (typeof err === "string") {
        msg = err
      }
      setError(msg)
    }
  }

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>
          Enter your information below to create your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input id="name" type="text" placeholder="John Doe" required value={state.name} onChange={(e)=>setState(s=>({...s,name:e.target.value}))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={state.email}
                onChange={(e)=>setState(s=>({...s,email:e.target.value}))}
              />
              <FieldDescription>
                We&apos;ll use this to contact you. We will not share your email
                with anyone else.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" type="password" required value={state.password} onChange={(e)=>setState(s=>({...s,password:e.target.value}))} />
              <FieldDescription>
                Must be at least 8 characters long.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">
                Confirm Password
              </FieldLabel>
              <Input id="confirm-password" type="password" required value={state.confirm} onChange={(e)=>setState(s=>({...s,confirm:e.target.value}))} />
              <FieldDescription>Please confirm your password.</FieldDescription>
            </Field>
            <FieldGroup>
              <Field>
                <Button type="submit">Create Account</Button>
                <Button variant="outline" type="button">
                  Sign up with Google
                </Button>
                <FieldDescription className="px-6 text-center">
                  Already have an account? <Link to="/login">Sign in</Link>
                </FieldDescription>
                {error && <div className="text-destructive mt-2">{error}</div>}
              </Field>
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
