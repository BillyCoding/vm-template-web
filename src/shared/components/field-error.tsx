type Props = {
  message?: string | undefined;
};

export const FieldError = ({ message }: Props) => {
  return <span className='text-xs font-medium text-red-500'>{message}</span>;
};
