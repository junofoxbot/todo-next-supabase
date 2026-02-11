import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase/server';
import type { Todo } from '@/types/todo';

export class TodoServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly causeDetail?: unknown,
  ) {
    super(message);
    this.name = 'TodoServiceError';
  }
}

function mapSupabaseError(error: PostgrestError): TodoServiceError {
  if (error.code === 'PGRST116') {
    return new TodoServiceError('Todo not found', 404, error);
  }

  return new TodoServiceError('Database request failed', 500, error);
}

export async function listTodos(): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw mapSupabaseError(error);
  }

  return data;
}

export async function createTodo(title: string): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .insert({ title })
    .select('*')
    .single();

  if (error) {
    throw mapSupabaseError(error);
  }

  return data;
}

export async function updateTodo(
  id: string,
  updates: {
    title?: string;
    completed?: boolean;
  },
): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw mapSupabaseError(error);
  }

  return data;
}

export async function deleteTodo(id: string): Promise<void> {
  const { error } = await supabase.from('todos').delete().eq('id', id);

  if (error) {
    throw mapSupabaseError(error);
  }
}
