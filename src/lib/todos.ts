import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { listTodos, todoDelay, type Todo } from "./todo-store";

export const todosQueryKey = ["todos"] as const;

const getTodos = createServerFn({ method: "GET" }).handler(async () => {
  await todoDelay();
  return listTodos();
});

export async function fetchTodos(): Promise<Todo[]> {
  return getTodos();
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    throw new Error("Failed to create todo");
  }
  return res.json();
}

export async function toggleTodo(id: string): Promise<Todo> {
  const res = await fetch(`/api/todos/${id}`, { method: "PATCH" });
  if (!res.ok) {
    throw new Error("Failed to toggle todo");
  }
  return res.json();
}

export const todosQueryOptions = () =>
  queryOptions({
    queryKey: todosQueryKey,
    queryFn: fetchTodos,
  });
