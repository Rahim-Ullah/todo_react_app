import { useEffect, useState, useCallback } from "react"
import { getCurrentUser } from "@/lib/auth"

export type TodoItem = { id: string; text: string; completed: boolean }

function keyForUser(user: { email: string } | null) {
  return user?.email ? `todos:${user.email}` : "todos"
}

export function useTodos() {
  const [user, setUser] = useState(() => getCurrentUser())
  const [todos, setTodos] = useState<TodoItem[]>([])

  const load = useCallback(() => {
    const key = keyForUser(user)
    try {
      const raw = localStorage.getItem(key)
      const list = raw ? JSON.parse(raw) as TodoItem[] : []
      setTodos(list)
    } catch (e) {
      console.warn("failed to load todos", e)
      setTodos([])
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    function onAuth() {
      setUser(getCurrentUser())
    }
    function onStorage(e?: StorageEvent) {
      // if the storage change affects current key, reload
      const key = keyForUser(getCurrentUser())
      if (!e || e.key === null || e.key === key || e.key?.startsWith('todos')) {
        load()
      }
    }
    window.addEventListener('auth-change', onAuth as EventListener)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('auth-change', onAuth as EventListener)
      window.removeEventListener('storage', onStorage)
    }
  }, [load])

  const save = useCallback((next: TodoItem[]) => {
    const key = keyForUser(getCurrentUser())
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch (e) {
      console.warn('failed to save todos', e)
    }
    // notify other tabs/components
    try {
      window.dispatchEvent(new CustomEvent('todos-change'))
    } catch (e) {
      console.warn('failed to dispatch todos-change', e)
    }
  }, [])

  const add = useCallback((text: string) => {
    const item: TodoItem = { id: crypto.randomUUID(), text, completed: false }
    setTodos((s) => {
      const next = [item, ...s]
      save(next)
      return next
    })
  }, [save])

  const toggle = useCallback((id: string) => {
    setTodos((s) => {
      const next = s.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      save(next)
      return next
    })
  }, [save])

  const remove = useCallback((id: string) => {
    setTodos((s) => {
      const next = s.filter((t) => t.id !== id)
      save(next)
      return next
    })
  }, [save])

  const edit = useCallback((id: string, text: string) => {
    setTodos((s) => {
      const next = s.map((t) => (t.id === id ? { ...t, text } : t))
      save(next)
      return next
    })
  }, [save])

  return { todos, add, toggle, remove, edit, user }
}
