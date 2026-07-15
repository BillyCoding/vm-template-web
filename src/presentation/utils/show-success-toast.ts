import { toast } from 'sonner';
import i18n from '@/presentation/i18n/settings';

export const showSuccessToast = (message: string) => {
  const msg = i18n.t(message);
  toast.success(msg, {
    style: {
      backgroundColor: '#dcfce7',
      color: '#16a34a',
      borderColor: '#bbf7d0',
    },
  });
};
