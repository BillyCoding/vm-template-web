'use client';

import { Loader, LogOut, User2 } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';

import { SLUG, VERSION } from '@/core/infra/config/app.config';
import { sessionSaga } from '@/modules/auth/presentation/sagas/session.saga';
import { useUserStore } from '@/modules/auth/presentation/stores/useUserStore';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LangSwitch from './LangSwitch';
import { ServicesStatus } from './ServicesStatus';
import ThemeSwitch from './ThemeSwitch';

export const AccountMenu = () => {
  const { t } = useTranslation();
  const user = useUserStore((s) => s.user);

  const [loading, setLoading] = useState(false);

  const onLogout = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setLoading(true);
    sessionSaga.logout().finally(() => {
      setLoading(false);
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="flex cursor-pointer h-9 w-9 items-center gap-3 rounded-md bg-popover text-zinc-600 dark:text-zinc-300 justify-center text-xs font-semibold border border-input">
          <User2 size={18} />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mr-5 w-64">
        <div className="flex items-center justify-between">
          <DropdownMenuLabel>{t('common.user')}</DropdownMenuLabel>
          <p className="text-foreground/50 text-xs mx-2">{user?.name}</p>
        </div>

        <div
          onClick={onLogout}
          className="cursor-pointer flex items-center px-2.5 py-2 rounded-md justify-between text-sm text-red-600 hover:bg-red-50 dark:focus:bg-red-950 dark:hover:bg-red-950 focus:text-red-500 focus:bg-red-100"
        >
          <p>{t('auth.logout.title')}</p>
          {loading ? (
            <Loader size={14} className="animate-spin" />
          ) : (
            <LogOut size={14} />
          )}
        </div>
        <DropdownMenuSeparator />

        <div className="flex items-center justify-between px-2.5 pt-2">
          <p className="text-foreground/80 text-sm font-medium">
            {t('common.dark-mode')}
          </p>
          <ThemeSwitch />
        </div>

        <div className="flex items-center justify-between px-2.5 py-2">
          <p className="text-foreground/80 text-sm font-medium">
            {t('common.language')}
          </p>
          <LangSwitch />
        </div>
        <ServicesStatus />
        <div className=" bg-slate-100 dark:bg-zinc-800 -mx-1 -mb-1 mt-1 py-2 border-t text-slate-400 dark:text-zinc-400">
          <div className="flex items-center justify-between px-2.5 py-1">
            <p className=" text-xs font-normal">{t('common.developed-by')}</p>
            <Link href={'https://visualmixtecnologia.com.br/'} target="_blank">
              <Image
                src={`/${SLUG}/logo-visualmix.svg`}
                width={80}
                height={10}
                alt="VisualMix - Tecnologia para o varejo"
                className="h-auto w-auto dark:hidden"
              />
              <Image
                src={`/${SLUG}/logo-visualmix-white.svg`}
                width={80}
                height={10}
                alt="VisualMix - Tecnologia para o varejo"
                className="h-auto w-auto dark:block hidden"
              />
            </Link>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1">
            <p className=" text-xs font-normal">{t('common.version')}</p>
            <p className="text-xs font-medium">{VERSION}</p>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
