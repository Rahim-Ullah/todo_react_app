type User = {
  name: string
  email: string
  password: string
}

const USERS_KEY = "users"
const CURRENT_KEY = "currentUser"

function readUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    console.warn("failed to read users", e)
    return []
  }
}

function writeUsers(users: User[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch (e) {
    console.warn("failed to write users", e)
  }
}

export function registerUser(u: User) {
  const users = readUsers()
  if (users.some((x) => x.email === u.email)) {
    throw new Error("User already exists")
  }
  users.push(u)
  writeUsers(users)
  // auto-login after register
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ email: u.email, name: u.name }))
  // notify other parts of the app in this tab
  try {
    window.dispatchEvent(new CustomEvent('auth-change'))
  } catch (e) {
    console.warn('auth-change dispatch failed', e)
  }
  // migrate any guest todos into the new user's todos
  try {
    migrateGuestTodosToUser(u.email)
  } catch (e) {
    console.warn('migration failed', e)
  }
  return { email: u.email, name: u.name }
}

export function loginUser(email: string, password: string) {
  const users = readUsers()
  const found = users.find((u) => u.email === email && u.password === password)
  if (!found) {
    throw new Error("Invalid credentials")
  }
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ email: found.email, name: found.name }))
  try {
    window.dispatchEvent(new CustomEvent('auth-change'))
  } catch (e) {
    console.warn('auth-change dispatch failed', e)
  }
  try {
    migrateGuestTodosToUser(found.email)
  } catch (e) {
    console.warn('migration failed', e)
  }
  return { email: found.email, name: found.name }
}

function migrateGuestTodosToUser(email: string) {
  const guestKey = "todos"
  const userKey = `todos:${email}`
  const rawGuest = localStorage.getItem(guestKey)
  if (!rawGuest) return
  try {
    const guestTodos = JSON.parse(rawGuest)
    const rawUser = localStorage.getItem(userKey)
    const userTodos = rawUser ? JSON.parse(rawUser) : []
    // prepend guest todos to user's list, keeping user's existing todos
    const merged = [...guestTodos, ...userTodos]
    localStorage.setItem(userKey, JSON.stringify(merged))
    localStorage.removeItem(guestKey)
  } catch (e) {
    console.warn('failed to migrate guest todos', e)
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem(CURRENT_KEY)
    try {
      window.dispatchEvent(new CustomEvent('auth-change'))
    } catch (e) {
      console.warn('auth-change dispatch failed', e)
    }
  } catch (e) {
    console.warn("failed to logout", e)
  }
}

export function getCurrentUser(): { email: string; name: string } | null {
  try {
    const raw = localStorage.getItem(CURRENT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    console.warn("failed to read current user", e)
    return null
  }
}

export function isAuthenticated() {
  return !!getCurrentUser()
}
