'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { cn } from '@/shared/utils';
import { Calendar } from '@/shared/components/ui/calendar';
import { ptBR } from 'date-fns/locale';
import { Matcher } from 'react-day-picker';

type Props = {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  disabled?: boolean;
  dateDisabled?: Matcher | Matcher[] | undefined;
};

export function DatePicker({ date, disabled, dateDisabled, setDate }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          disabled={disabled}
          className={cn(
            'w-full justify-start text-left font-normal',
            !date && 'text-muted-foreground',
          )}
        >
          <CalendarIcon />
          {date ? format(date, 'PPP', { locale: ptBR }) : <span>Selecione uma data</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={(v) => setDate(v)}
          initialFocus
          locale={ptBR}
          disabled={dateDisabled}
        />
      </PopoverContent>
    </Popover>
  );
}
