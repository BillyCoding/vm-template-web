'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { useSessionStore } from '@/modules/auth/presentation/stores/useSessionStore';
import { sessionSaga } from '@/modules/auth/presentation/sagas/session.saga';

import {
  loginSchema,
  type LoginSchema,
} from '@/modules/auth/presentation/validators/login.schema';

import {
  validateSchema,
  type FieldErrors,
} from '@/shared/validation/validateSchema';

type SubmitResult =
  | { ok: true }
  | { ok: false; fieldErrors: FieldErrors<LoginSchema> };

export function useLoginController() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors<LoginSchema>>({});

  const isAuthenticated = useSessionStore((s) => s.isAuthenticated());

  const submit = useCallback(
    async (data: LoginSchema): Promise<SubmitResult> => {
      setFormErrors({});

      const { data: validData, errors } = validateSchema(loginSchema, data);
      if (errors) {
        setFormErrors(errors);
        setLoading(false);
        return { ok: false, fieldErrors: errors };
      }

      try {
        setLoading(true);
        await sessionSaga.login(validData!);
        router.push('/');
        return { ok: true };
      } catch {
        return { ok: false, fieldErrors: {} as FieldErrors<LoginSchema> };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { submit, loading, formErrors, isAuthenticated };
}
