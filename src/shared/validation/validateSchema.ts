import type { ZodSchema, ZodError } from 'zod';

export type FieldErrors<T extends Record<string, any>> = Partial<
  Record<keyof T, string>
>;

export function validateSchema<T extends Record<string, any>>(
  schema: ZodSchema<T>,
  data: unknown
): { data?: T; errors?: FieldErrors<T> } {
  const parsed = schema.safeParse(data);
  if (parsed.success) return { data: parsed.data };
  return { errors: mapZodErrors<T>(parsed.error) };
}

function mapZodErrors<T extends Record<string, any>>(
  error: ZodError
): FieldErrors<T> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.');
    out[path] = issue.message;
  }
  return out as FieldErrors<T>;
}
