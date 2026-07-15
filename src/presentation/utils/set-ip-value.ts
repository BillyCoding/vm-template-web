import { ChangeEvent } from 'react';

type Props = {
  event: ChangeEvent<HTMLInputElement>;
  callback: (numbers: string) => void;
};

export const setIpValue = ({ event, callback }: Props) => {
  const inputVal = event.target.value;
  const inputType = (event.nativeEvent as InputEvent).inputType;
  const isDeleting = inputType && inputType.startsWith('delete');

  // Permite apenas números e pontos
  const cleanVal = inputVal.replace(/[^0-9.]/g, '');

  // Conta a quantidade de pontos. IPs não podem ter mais de 3 pontos.
  const dotCount = (cleanVal.match(/\./g) || []).length;
  if (dotCount > 3) {
    return; // Ignora entrada se tiver mais que 3 pontos
  }

  // Divide o IP nos blocos atuais
  const blocks = cleanVal.split('.');

  // Valida cada bloco individualmente
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];

    // Impede dois pontos seguidos (ex: "..")
    if (block === '' && i < blocks.length - 1) {
      return;
    }

    // Um bloco de IP não pode ter mais de 3 dígitos
    if (block.length > 3) {
      return;
    }

    // Se o bloco tiver conteúdo, valida o limite numérico (0 a 255)
    if (block !== '') {
      const num = parseInt(block, 10);
      if (isNaN(num) || num < 0 || num > 255) {
        return;
      }
    }
  }

  // Formata adicionando pontos automaticamente após 3 dígitos digitados em um bloco
  // que não seja o último (quarto bloco) e SE o usuário não estiver apagando (backspace)
  const formattedBlocks = blocks.map((block, i) => {
    if (!isDeleting && block.length === 3 && i < 3 && i === blocks.length - 1) {
      return block + '.';
    }
    return block;
  });

  const finalVal = formattedBlocks.join('.');

  // Se passou por todas as validações, atualiza o valor
  return callback(finalVal);
};
