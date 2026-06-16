import { createFileRoute } from "@tanstack/react-router";
import { todoDelay, toggleTodo } from "../../lib/todo-store";

export const Route = createFileRoute("/api/todos/$id")({
  server: {
    handlers: {
      PATCH: async ({ params }) => {
        await todoDelay();
        const updated = toggleTodo(params.id);
        if (!updated) {
          return Response.json({ error: "todo not found" }, { status: 404 });
        }
        return Response.json(updated);
      },
    },
  },
});
