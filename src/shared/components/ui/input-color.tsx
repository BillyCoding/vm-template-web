'use client';

import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  value: string;
  setValue: (value: string) => void;
} & React.ComponentProps<'input'>;

export function InputColor({ value, setValue, className, ...props }: Props) {
  const { t } = useTranslation();

  const [draft, setDraft] = useState(value);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChangeDebounced = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const hex = e.target.value.toUpperCase();

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setValue(hex);
      }, 100);
    },
    [setValue]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const validateHex = (hex: string) => /^#([0-9A-Fa-f]{6})$/.test(hex);

  const normalizeHex = (val: string): string => {
    let hex = val
      .trim()
      .replace(/^#?/, '')
      .replace(/[^0-9a-f]/gi, '');

    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }

    if (hex.length < 6) {
      hex = (hex + '000000').slice(0, 6);
    }

    if (hex.length > 6) {
      hex = hex.slice(0, 6);
    }

    return /^([0-9a-f]{6})$/i.test(hex) ? `#${hex.toUpperCase()}` : '#FFFFFF';
  };

  const commitChange = () => {
    const newValue = normalizeHex(draft);
    setValue(newValue);
    setDraft(newValue);
  };

  return (
    <div className={cn('relative flex items-center', className)}>
      <Input
        value={draft.replace(/^#/, '')}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={commitChange}
        className={cn('ps-9')}
        {...props}
      />
      <div className={cn('left-2.5 absolute h-4 w-4 cursor-pointer')}>
        <div className="relative">
          <input
            type="color"
            value={validateHex(value) ? value : '#FFFFFF'}
            onChange={handleChangeDebounced}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <div
            className="h-4 w-4 rounded-[3px] border"
            style={{ backgroundColor: value }}
          />
        </div>
      </div>
    </div>
  );
}
