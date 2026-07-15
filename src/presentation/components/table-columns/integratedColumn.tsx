import { TableColumn } from '@/core/types/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { CloudAlert, CloudUpload } from 'lucide-react';

export const createIntegratedColumn = (
  t: (key: string, opts?: any) => string,
): TableColumn<any> => ({
  key: 'integrado',
  title: '',
  width: '4%',
  render: (integrated) => (
    <Tooltip>
      <TooltipTrigger className="h-full flex items-center justify-center w-full">
        {integrated ? (
          <CloudUpload className="size-4.5 text-foreground/30" />
        ) : (
          <CloudAlert className="size-4.5 text-destructive" />
        )}
      </TooltipTrigger>
      <TooltipContent>
        <p>
          {t(integrated ? 'common.integration.integrated' : 'common.integration.not-integrated')}
        </p>
      </TooltipContent>
    </Tooltip>
  ),
});
