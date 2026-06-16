export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

let todos: Todo[] = [
  {
    id: "1",
    title: "Learn TanStack Query",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Try optimistic updates",
    completed: true,
    createdAt: new Date().toISOString(),
  },
];

let nextId = 3;

export function listTodos(): Todo[] {
  return todos.map((todo) => ({ ...todo }));
}

export function addTodo(title: string): Todo {
  const todo: Todo = {
    id: String(nextId++),
    title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos = [...todos, todo];
  return todo;
}

export function toggleTodo(id: string): Todo | undefined {
  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) return undefined;

  const current = todos[index];
  if (!current) return undefined;

  const updated: Todo = { ...current, completed: !current.completed };
  todos = todos.toSpliced(index, 1, updated);
  return updated;
}

export const todoDelayMs = 300;

export function todoDelay() {
  return new Promise<void>((resolve) => setTimeout(resolve, todoDelayMs));
}
