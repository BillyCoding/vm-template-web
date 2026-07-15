import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatToBRL(value: number | undefined): string {
  if (!value || isNaN(value)) return 'R$ 0,00';

  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export const getDayName = (number: number) => {
  const date = new Date(2026, 0, 3 + number);
  return format(date, 'eeee', { locale: ptBR });
};

// Auxiliar genérico para formatação e validação de inputs numéricos decimais com limite máximo configurável
function formatDecimalInput(value: string, maxVal: number): string | undefined {
  if (!value) return '';

  const processed = value.replace(/\./g, ',');

  // Se já contém vírgula, valida o formato e o valor máximo diretamente
  if (processed.includes(',')) {
    const regex = /^\d*(,\d{0,2})?$/;
    if (!regex.test(processed)) {
      return undefined;
    }
    const numVal = parseFloat(processed.replace(',', '.'));
    if (!isNaN(numVal) && numVal > maxVal) {
      return undefined;
    }
    return processed;
  }

  // Se não contém vírgula, processa apenas dígitos
  const digits = processed.replace(/\D/g, '');
  if (!digits) return '';

  const valAsInt = parseInt(digits, 10);
  if (valAsInt <= maxVal) {
    return digits;
  }

  // Se o valor inteiro ultrapassar o máximo, tenta inserir a vírgula antes de 1 ou 2 dígitos decimais
  const val1 = valAsInt / 10;
  if (val1 <= maxVal) {
    return digits.slice(0, -1) + ',' + digits.slice(-1);
  }

  const val2 = valAsInt / 100;
  if (val2 <= maxVal) {
    return digits.slice(0, -2) + ',' + digits.slice(-2);
  }

  return undefined;
}

// Formata input monetário permitindo apenas números com formatação automática de vírgula e limite máximo configurável (padrão 10.000)
export function formatMonetaryInput(value: string, maxVal: number = 10000): string | undefined {
  return formatDecimalInput(value, maxVal);
}

// Formata input percentual permitindo apenas números com formatação automática de vírgula e limite máximo configurável (padrão 100)
export function formatPercentInput(value: string, maxVal: number = 100): string | undefined {
  return formatDecimalInput(value, maxVal);
}
