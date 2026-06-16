import { createFileRoute } from "@tanstack/react-router";
import { TodoList } from "@/components/features/todo-list/TodoList.tsrx";
import { todosQueryOptions } from "@/lib/todos";

export const Route = createFileRoute("/todos")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(todosQueryOptions()),
  component: TodoList,
});
