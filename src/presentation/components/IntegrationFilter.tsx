import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Cloud, CloudAlert, CloudUpload } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = {
  value: 0 | 1 | undefined;
  setValue: (params: { integrado: 0 | 1 | undefined }) => void;
};

export const IntegrationFilter = ({ value, setValue }: Props) => {
  const { t } = useTranslation();

  const currentValue = value === undefined ? 'ALL' : value ? 'ACTIVE' : 'INACTIVE';

  return (
    <div className="grid max-w-sm items-center gap-1">
      <Label>{t('common.integration.label')}</Label>
      <Select
        value={currentValue}
        onValueChange={(v) =>
          setValue({ integrado: v === 'ALL' ? undefined : v === 'ACTIVE' ? 1 : 0 })
        }
      >
        <SelectTrigger className="w-42 max-h-8 text-sm">
          <SelectValue placeholder={t('common.integration.all-status')} />
        </SelectTrigger>
        <SelectContent className="w-fit">
          <SelectItem key={0} value={'ALL'}>
            <Cloud />
            {t('common.integration.all-status')}
          </SelectItem>
          <SelectItem key={1} value={'ACTIVE'}>
            <CloudUpload />
            {t('common.integration.integrated')}
          </SelectItem>
          <SelectItem key={2} value={'INACTIVE'}>
            <CloudAlert className="text-destructive!" />
            {t('common.integration.not-integrated')}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
