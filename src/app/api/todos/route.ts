import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { createTodo, listTodos, TodoServiceError } from '@/lib/todo-service';
import { createTodoSchema } from '@/lib/todo-validation';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const todos = await listTodos();
    return NextResponse.json({ data: todos });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = createTodoSchema.parse(body);
    const todo = await createTodo(input.title);
    return NextResponse.json({ data: todo }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'Invalid request body',
        details: error.flatten(),
      },
      { status: 400 },
    );
  }

  if (error instanceof TodoServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  console.error('Unhandled todos API error', error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
