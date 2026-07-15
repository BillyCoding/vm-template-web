import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { cn } from '@/shared/utils';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  data: {
    id: string;
    tag: string;
    titulo: string;
    corPrimaria?: string;
    botaoPrimario?: string;
    corSecundaria?: string;
    botaoSecundario?: string;
  } | null;
  icon?: React.ComponentType<{ className?: string }>;
  emptyMessage?: string;
};

export const DataDetailPopover = ({
  data,
  icon: Icon,
  emptyMessage = 'common.not-selected',
}: Props) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  if (!data)
    return (
      <div
        className="flex items-center gap-1 text-xs px-2 w-fit py-1 rounded-sm opacity-50 cursor-default"
        draggable={false}
      >
        {Icon && <Icon className="size-3.5" />} <span draggable={false}>{t(emptyMessage)}</span>
      </div>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          'cursor-pointer bg-accent flex items-center gap-1 text-xs px-2 w-fit py-1 rounded-sm',
          Icon && 'pl-1.5',
          open && 'bg-primary text-white',
        )}
      >
        {Icon && <Icon className="size-3.5" />} {data?.tag}
      </PopoverTrigger>
      <PopoverContent className="px-3 w-fit">
        <PopoverHeader>
          <PopoverTitle>{data?.titulo}</PopoverTitle>
          <PopoverDescription className="text-xs font-mono">{data?.id}</PopoverDescription>
        </PopoverHeader>
        {data?.corPrimaria && (
          <div className="flex items-center gap-1">
            {[
              data?.corPrimaria || '#FFF',
              data?.botaoPrimario || '#FFF',
              data?.corSecundaria || '#FFF',
              data?.botaoSecundario || '#FFF',
            ].map((color, index) => (
              <div
                key={index}
                style={{ backgroundColor: color }}
                className="w-5 h-5 rounded-full border"
              />
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
