import { Link } from "@tanstack/react-router";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import * as stylex from "@stylexjs/stylex";
import { baseUiStyles } from "@/components/ui/base-ui.stylex";
import { todoListStyles } from "./todo-list.stylex";
import { useTodoList } from "./use-todo-list";

export function TodoList() @{
  const {
    todos,
    isPending,
    isError,
    error,
    draft,
    setDraft,
    handleSubmit,
    addMutation,
    toggleMutation,
  } = useTodoList();

  <>
    <div {...stylex.props(todoListStyles.root)}>
      <header {...stylex.props(todoListStyles.header)}>
        <Link to="/" {...stylex.props(todoListStyles.backLink)}>
          ← Home
        </Link>
        <h1 {...stylex.props(todoListStyles.title)}>Todos</h1>
        <p {...stylex.props(todoListStyles.subtitle)}>
          TanStack Query with optimistic add and toggle (~300ms API delay)
        </p>
      </header>

      <form {...stylex.props(todoListStyles.form)} onSubmit={handleSubmit}>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New todo title"
          {...stylex.props(todoListStyles.input)}
        />
        <Button
          type="submit"
          disabled={!draft.trim() || addMutation.isPending}
          {...stylex.props(baseUiStyles.button)}
        >
          Add
        </Button>
      </form>

      {isPending && <p {...stylex.props(todoListStyles.status)}>Loading…</p>}
      {isError && <p {...stylex.props(todoListStyles.error)}>{String(error)}</p>}

      <ul {...stylex.props(todoListStyles.list)}>
        {todos.map((todo) => {
          const isOptimistic = todo.id.startsWith("temp-");
          const isToggling =
            toggleMutation.isPending && toggleMutation.variables === todo.id;

          return <li
            key={todo.id}
            {...stylex.props(
              todoListStyles.item,
              (isOptimistic || isToggling) && todoListStyles.itemPending,
            )}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              disabled={isOptimistic || toggleMutation.isPending}
              aria-label={`Mark "${todo.title}" complete`}
              onChange={() => toggleMutation.mutate(todo.id)}
              {...stylex.props(todoListStyles.checkbox)}
            />
            <span
              {...stylex.props(
                todoListStyles.itemLabel,
                todo.completed && todoListStyles.itemLabelCompleted,
              )}
            >
              {todo.title}
            </span>
          </li>;
        })}
      </ul>

      {(addMutation.isError || toggleMutation.isError) && <p
        {...stylex.props(todoListStyles.error)}
      >
        {String(addMutation.error ?? toggleMutation.error)}
      </p>}
    </div>
  </>
}
