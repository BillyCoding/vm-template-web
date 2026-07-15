import { ChangeEvent } from 'react';

type Props = {
  event: ChangeEvent<HTMLInputElement>;
  callback: (numbers: string) => void;
};

export const setNumberValue = ({ event, callback }: Props) => {
  const onlyNumbers = event.target.value.replace(/\D/g, '').replace(/^0+/, '');

  return callback(onlyNumbers);
};

export const setDecimalValue = ({ event, callback }: Props) => {
  const value = event.target.value;

  if (!value) callback('');

  const formatted = value
    .replace(/[^0-9,]/g, '')
    .replace(/^0+(?=\d)/, '')
    .replace(
      /^(\d{1,3})(?:,.*)?$/,
      (m, p1) =>
        (Number(p1) > 100 ? '100' : p1) +
        (m.includes(',') ? ',' + m.split(',')[1] : '')
    );

  callback(formatted);
};
