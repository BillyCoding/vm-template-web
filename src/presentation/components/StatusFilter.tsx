import { findPermission, PERMISSIONS } from '@/presentation/utils/find-permission';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useTranslation } from 'react-i18next';

type Props = {
  additionalOptions?: { value: string; label: string }[];
  filters: any;
  setFilters: (params: any) => void;
  customStatusValue?: string;
  onCustomValueChange?: (value: string) => void;
};

export const StatusFilter = ({
  filters,
  setFilters,
  additionalOptions,
  customStatusValue,
  onCustomValueChange,
}: Props) => {
  const { t } = useTranslation();

  const currentStatus =
    customStatusValue !== undefined
      ? customStatusValue
      : filters.deleted
        ? 'DELETED'
        : filters.ativo === undefined
          ? 'ALL'
          : filters.ativo
            ? 'ACTIVE'
            : 'INACTIVE';

  const handleValueChange = (v: string) => {
    if (onCustomValueChange) {
      return onCustomValueChange(v);
    }

    v === 'DELETED'
      ? setFilters({ ativo: undefined, deleted: true })
      : setFilters({ ativo: v === 'ALL' ? undefined : v === 'ACTIVE', deleted: false });
  };

  return (
    <div className="grid max-w-sm items-center gap-1">
      <Label>{t('common.status')}</Label>
      <Select value={currentStatus} onValueChange={handleValueChange}>
        <SelectTrigger className="w-40 max-h-8 text-sm">
          <SelectValue placeholder="Todos os status" />
        </SelectTrigger>
        <SelectContent className="w-80">
          <SelectItem key="ALL" value={'ALL'}>
            {t('common.all-status')}
          </SelectItem>
          <SelectItem key="ACTIVE" value={'ACTIVE'}>
            {t('common.active')}
          </SelectItem>
          <SelectItem key="INACTIVE" value={'INACTIVE'}>
            {t('common.inactive')}
          </SelectItem>
          {additionalOptions?.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
          {findPermission(PERMISSIONS.DELETE_PERMANENT) && (
            <SelectItem key="DELETED" value={'DELETED'} className="text-destructive">
              {t('common.deleted')}
            </SelectItem>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};
