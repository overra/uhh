import { createFileRoute } from "@tanstack/react-router";
import { addTodo, listTodos, todoDelay } from "../../lib/todo-store";

export const Route = createFileRoute("/api/todos")({
  server: {
    handlers: {
      GET: async () => {
        await todoDelay();
        return Response.json(listTodos());
      },
      POST: async ({ request }) => {
        await todoDelay();
        const body = (await request.json()) as { title?: unknown };
        const title = typeof body.title === "string" ? body.title.trim() : "";
        if (!title) {
          return Response.json({ error: "title is required" }, { status: 400 });
        }
        return Response.json(addTodo(title), { status: 201 });
      },
    },
  },
});
