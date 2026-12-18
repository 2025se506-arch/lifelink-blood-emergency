import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

function addFieldError<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>,
  issue: z.core.$ZodIssue,
) {
  if (issue.path.length === 0) return;

  const path = issue.path.join(".") as keyof FieldErrors<TFieldValues>;
  errors[path] = {
    type: issue.code,
    message: issue.message,
  } as FieldErrors<TFieldValues>[typeof path];
}

/**
 * The installed resolver package targets Zod 3 and checks `error.errors`.
 * Zod 4 exposes validation issues as `error.issues`, so keep this adapter
 * local and turn invalid form input into normal React Hook Form errors.
 */
export function zodV4Resolver<TFieldValues extends FieldValues>(
  schema: z.ZodType<TFieldValues>,
): Resolver<TFieldValues> {
  return async (values) => {
    const result = schema.safeParse(values);

    if (result.success) {
      return { values: result.data, errors: {} };
    }

    const errors: FieldErrors<TFieldValues> = {};
    for (const issue of result.error.issues) {
      addFieldError(errors, issue);
    }

    return { values: {}, errors };
  };
}