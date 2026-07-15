/* eslint-disable i18next/no-literal-string */
'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FieldError } from '@/shared/components/field-error';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { SLUG, VERSION } from '@/core/infra/config/app.config';
import { useLoginController } from '@/modules/auth/presentation/controllers/useLoginController';
import { cn } from '@/shared/utils';
import { httpServices } from '@/core/infra/http/services';
import { ActuatorInfo } from '@/core/types/actuator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';
import Image from 'next/image';
import { Button } from '@/shared/components/ui/button';

export default function LoginForm() {
  const { t } = useTranslation();

  const { submit, loading, formErrors, isAuthenticated } = useLoginController();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => submit({ username, password });

  const authService = httpServices.find((s) => s.name === 'vm-auth-api');

  const [status, setStatus] = useState<'OK' | 'ERR' | 'LOAD'>('LOAD');
  const [info, setInfo] = useState<ActuatorInfo | undefined>();

  const loadActuatorInfo = async () => {
    if (!authService) return;
    setStatus('LOAD');
    try {
      const response = await authService?.client.get<ActuatorInfo>('/actuator/info');

      setInfo(response.data);
      setStatus('OK');
    } catch (error) {
      setStatus('ERR');
    }
  };

  useEffect(() => {
    loadActuatorInfo();
  }, []);

  return (
    <main className="flex h-dvh w-full flex-col justify-between items-center md:flex-row bg-primary md:bg-slate-50">
      {/* Coluna esquerda */}
      <div className="flex relative p-2 h-fit w-full items-start justify-start md:h-dvh md:w-4/7">
        <div className="flex relative w-full h-full rounded-sm overflow-hidden">
          <Image
            fill
            src={`/${SLUG}/bg_login.jpg`}
            alt="login"
            className="object-cover bg-left"
            draggable={false}
          />
          <div className="absolute w-full h-full bg-linear-to-t from-black/60 to-black/10" />
          <Image
            width={120}
            height={40}
            src={`/${SLUG}/logo-visualmix-white.svg`}
            alt="Visual Mix"
            className="object-cover absolute top-5 left-5"
            draggable={false}
          />

          <div className="absolute w-full bottom-16 px-16 flex flex-col text-white">
            <h6 className="font-semibold text-3xl">Simplifique a gestão do seu negócio</h6>
            <p className="text-lg max-w-96 font-light">A tecnologia que trabalha por você.</p>
          </div>
        </div>
      </div>

      {/* Coluna direita */}
      <div className="flex h-fit w-full relative flex-col items-center justify-center rounded-t-3xl bg-background p-6 md:h-full md:w-3/7 md:rounded-none">
        <form className="my-8 flex w-80 flex-col gap-6" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col items-left w-full gap-1">
            <h3 className="text-3xl font-semibold">{t('auth.login.title')}</h3>
            <p className="text-xs text-foreground/80">{t('auth.login.subtitle')}</p>
          </div>

          <div className="space-y-4">
            {/* Usuário */}
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="username">{t('auth.login.username.label')}</Label>
              <Input
                id="username"
                type="text"
                maxLength={40}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('auth.login.username.placeholder')}
                autoComplete="username"
              />
              <FieldError message={formErrors.username && t(formErrors.username)} />
            </div>

            {/* Senha */}
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="password">{t('auth.login.password.label')}</Label>
              <Input
                id="password"
                type="password"
                maxLength={40}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <FieldError message={formErrors.password && t(formErrors.password)} />
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="text-white">
            {isAuthenticated || loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              t('auth.login.submit')
            )}
          </Button>
        </form>
        <div className="flex absolute bottom-3 items-center cursor-default justify-end w-full px-4 text-foreground/80">
          <Tooltip>
            <TooltipTrigger>
              <div className="flex items-center gap-1.5">
                <div
                  className={cn(
                    'min-w-1.5 min-h-1.5 rounded-full',
                    status === 'ERR'
                      ? 'bg-red-600'
                      : status === 'OK'
                        ? 'bg-green-600'
                        : 'bg-amber-600',
                  )}
                />
                <p className="text-xs">{t('common.server')}</p>
              </div>
            </TooltipTrigger>
            <TooltipContent className="flex gap-10 items-center" side="top">
              <h6 className="font-medium text-xs">{authService?.name}</h6>
              <p className="text-xs text-foreground/70">{info?.build.version}</p>
            </TooltipContent>
          </Tooltip>
          <span className="text-xs text-foreground/50 mx-2">|</span>
          <p className="text-xs">
            {t('common.version')} {VERSION}
          </p>
        </div>
      </div>
    </main>
  );
}
