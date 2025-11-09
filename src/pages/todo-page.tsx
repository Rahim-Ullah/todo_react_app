import { useEffect, useRef, useState } from "react"
import { useTodos } from "@/lib/useTodos"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

 

import TopNav from "@/components/navbar"

export default function TodoPage() {
  const { todos, add, toggle, remove, edit, user } = useTodos()
  const [text, setText] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const editRef = useRef<HTMLInputElement | null>(null)
  const [filter, setFilter] = useState<"all" | "active" | "done">("all")

  function addTodo() {
    const value = text.trim()
    if (!value) return
    add(value)
    setText("")
  }

  function toggleDone(id: string) {
    toggle(id)
  }

  const visible = todos.filter((t) => (filter === "all" ? true : filter === "done" ? t.completed : !t.completed))
  const completedCount = todos.filter((t) => t.completed).length

  function removeTodo(id: string) {
    remove(id)
  }

  function startEdit(id: string) {
    setEditingId(id)
    // focus happens after render
  }

  function commitEdit(id: string, value: string) {
    const v = value.trim()
    if (!v) {
      // if empty after edit, remove
      remove(id)
    } else {
      edit(id, v)
    }
    setEditingId(null)
  }

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus()
      editRef.current.select()
    }
  }, [editingId])

  // useTodos already listens for auth/storage events and keeps todos in sync

  return (
    <div className="min-h-svh w-full">
      <TopNav />
      <div className="flex items-start justify-center p-6 md:p-10">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Todos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold">Welcome{user?.name ? `, ${user.name}` : ""}</div>
                <div className="text-sm text-muted-foreground">You have {todos.length} todos ({completedCount} done)</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className={"px-3 py-1 rounded-md " + (filter === "all" ? "bg-primary text-primary-foreground" : "bg-transparent border")}
                  onClick={() => setFilter("all")}
                >
                  All
                </button>
                <button
                  className={"px-3 py-1 rounded-md " + (filter === "active" ? "bg-primary text-primary-foreground" : "bg-transparent border")}
                  onClick={() => setFilter("active")}
                >
                  Active
                </button>
                <button
                  className={"px-3 py-1 rounded-md " + (filter === "done" ? "bg-primary text-primary-foreground" : "bg-transparent border")}
                  onClick={() => setFilter("done")}
                >
                  Done
                </button>
              </div>
            </div>
            <div className="mb-4 flex gap-3">
              <Input
                placeholder="Add a task and press Enter or click Add"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTodo()
                }}
              />
              <Button onClick={addTodo} aria-label="Add todo">
                <Plus />
                Add
              </Button>
            </div>

            <ul className="flex w-full flex-col gap-3">
              {todos.length === 0 && (
                <li className="text-sm text-muted-foreground">No todos yet. Add your first task.</li>
              )}

              {visible.map((todo) => {
                const isEditing = editingId === todo.id
                return (
                  <li
                    key={todo.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 bg-card hover:shadow-md transition",
                      todo.completed ? "opacity-60" : "opacity-100"
                    )}
                    onDoubleClick={() => startEdit(todo.id)}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleDone(todo.id)}
                        className="h-4 w-4"
                        aria-label={`Mark ${todo.text} as done`}
                      />

                      {!isEditing && (
                        <div
                          className={cn(
                            "wrap-break-word w-full",
                            todo.completed ? "line-through text-muted-foreground" : ""
                          )}
                        >
                          {todo.text}
                        </div>
                      )}

                      {isEditing && (
                        <Input
                          ref={editRef}
                          defaultValue={todo.text}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitEdit(todo.id, (e.target as HTMLInputElement).value)
                            if (e.key === "Escape") setEditingId(null)
                          }}
                          onBlur={(e) => commitEdit(todo.id, (e.target as HTMLInputElement).value)}
                        />
                      )}
                    </div>

                    <div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeTodo(todo.id)}
                        aria-label={`Delete ${todo.text}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  )
}
