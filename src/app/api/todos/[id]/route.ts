import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { deleteTodo, TodoServiceError, updateTodo } from '@/lib/todo-service';
import { updateTodoSchema } from '@/lib/todo-validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: Request,
  context: {
    params: {
      id: string;
    };
  },
) {
  try {
    const { id } = context.params;
    const body = await request.json();
    const input = updateTodoSchema.parse(body);

    const todo = await updateTodo(id, {
      title: input.title,
      completed: input.completed,
    });

    return NextResponse.json({ data: todo });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  context: {
    params: {
      id: string;
    };
  },
) {
  try {
    const { id } = context.params;
    await deleteTodo(id);
    return new NextResponse(null, { status: 204 });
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

  console.error('Unhandled todo item API error', error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
