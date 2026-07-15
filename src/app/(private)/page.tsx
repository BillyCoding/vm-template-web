'use client';

import { CircleQuestionMark } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function EmptyPainelPage() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center flex-col w-full h-full gap-5">
      <div className="p-10 flex items-center justify-center rounded-full bg-zinc-200/70 dark:bg-zinc-800">
        <CircleQuestionMark className="size-28 text-background" />
      </div>
      <div className="flex flex-col gap-1 items-center max-w-md">
        <h5 className="text-zinc-300 dark:text-zinc-500 font-medium">{t('welcome.title')}</h5>
        <p className="text-zinc-300 text-center dark:text-zinc-600">{t('welcome.description')}</p>
      </div>
    </div>
  );
}
