import { ExternalToast, toast } from 'sonner';

type Props = {
  message: string;
  type?: 'INFO' | 'ERROR';
};

export const showToast = ({ message, type = 'INFO' }: Props) => {
  const config: ExternalToast = {
    action: {
      label: 'Fechar',
      onClick: () => {},
    },
    richColors: true,
    duration: 3500,
  };

  switch (type) {
    case 'ERROR':
      toast.error(String(message), config);
      break;
    default:
      toast.info(String(message), config);
      break;
  }
};
