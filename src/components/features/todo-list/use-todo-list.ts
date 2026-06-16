import { useState, type FormEvent } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createTodo,
  todosQueryKey,
  todosQueryOptions,
  toggleTodo,
} from "@/lib/todos";
import type { Todo } from "@/lib/todo-store";

export function useTodoList() {
  const queryClient = useQueryClient();
  const query = useQuery(todosQueryOptions());
  const [draft, setDraft] = useState("");

  const addMutation = useMutation({
    mutationFn: createTodo,
    onMutate: async (title: string) => {
      await queryClient.cancelQueries({ queryKey: todosQueryKey });
      const previous = queryClient.getQueryData<Todo[]>(todosQueryKey);
      const optimistic: Todo = {
        id: `temp-${crypto.randomUUID()}`,
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<Todo[]>(todosQueryKey, (current = []) => [
        ...current,
        optimistic,
      ]);
      return { previous, optimisticId: optimistic.id };
    },
    onSuccess: (created, _title, context) => {
      queryClient.setQueryData<Todo[]>(todosQueryKey, (current = []) =>
        current.map((todo) =>
          todo.id === context?.optimisticId ? created : todo,
        ),
      );
    },
    onError: (_err, _title, context) => {
      if (context?.previous) {
        queryClient.setQueryData(todosQueryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: todosQueryKey });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: toggleTodo,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: todosQueryKey });
      const previous = queryClient.getQueryData<Todo[]>(todosQueryKey);
      queryClient.setQueryData<Todo[]>(todosQueryKey, (current = []) =>
        current.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo,
        ),
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(todosQueryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: todosQueryKey });
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title || addMutation.isPending) return;
    setDraft("");
    addMutation.mutate(title);
  };

  return {
    todos: query.data ?? [],
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    draft,
    setDraft,
    handleSubmit,
    addMutation,
    toggleMutation,
  };
}
