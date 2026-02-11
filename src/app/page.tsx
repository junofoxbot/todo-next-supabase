'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

import type { Todo } from '@/types/todo';

type TodosResponse = {
  data: Todo[];
};

type TodoResponse = {
  data: Todo;
};

type ApiError = {
  error: string;
};

async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as ApiError;
      if (typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // fallback to generic message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return (await response.json()) as T;
}

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remainingCount = useMemo(() => todos.filter((todo) => !todo.completed).length, [todos]);

  useEffect(() => {
    void loadTodos();
  }, []);

  async function loadTodos() {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchJson<TodosResponse>('/api/todos');
      setTodos(response.data);
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTitle.trim();

    if (!title) {
      setError('Title cannot be empty');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await fetchJson<TodoResponse>('/api/todos', {
        method: 'POST',
        body: JSON.stringify({ title }),
      });

      setTodos((current) => [response.data, ...current]);
      setNewTitle('');
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : 'Failed to create todo');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(todo: Todo) {
    try {
      setError(null);
      const response = await fetchJson<TodoResponse>(`/api/todos/${todo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !todo.completed }),
      });

      setTodos((current) =>
        current.map((entry) => {
          if (entry.id === todo.id) {
            return response.data;
          }
          return entry;
        }),
      );
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : 'Failed to update todo');
    }
  }

  async function handleDelete(id: string) {
    try {
      setError(null);
      await fetchJson<{}>(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : 'Failed to delete todo');
    }
  }

  return (
    <main>
      <h1>Todo List</h1>
      <p>{remainingCount} items remaining</p>

      <section className="card">
        <form className="row" onSubmit={handleCreate}>
          <input
            type="text"
            name="title"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Add a task..."
            maxLength={200}
            aria-label="Todo title"
          />
          <button className="primary" type="submit" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add'}
          </button>
        </form>

        {loading ? <p className="row">Loading todos...</p> : null}

        {!loading ? (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className="todo-item">
                <label className="row" style={{ flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => {
                      void handleToggle(todo);
                    }}
                  />
                  <span className={`todo-title ${todo.completed ? 'done' : ''}`}>{todo.title}</span>
                </label>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    void handleDelete(todo.id);
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {!loading && todos.length === 0 ? <p className="row">No todos yet. Add your first one.</p> : null}

        {error ? <p className="error">{error}</p> : null}
      </section>
    </main>
  );
}
