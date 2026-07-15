'use client';

import { HttpService, httpServices } from '@/core/infra/http/services';
import { ActuatorInfo } from '@/core/types/actuator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/components/ui/accordion';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/utils';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const ServicesStatus = () => {
  const { t } = useTranslation();

  const services = httpServices;

  return (
    <Accordion type="single" collapsible className="w-full pb-2">
      <AccordionItem value="services">
        <AccordionTrigger className="py-0 px-2.5 text-foreground/80 text-sm font-medium">
          {t('common.services')}
        </AccordionTrigger>
        <AccordionContent className="flex flex-col pt-1 pb-0 px-1">
          {services.map((item, index) => (
            <ServiceStatusItem key={index} item={item} />
          ))}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

const ServiceStatusItem = ({ item }: { item: HttpService }) => {
  const { t } = useTranslation();

  const [status, setStatus] = useState<'OK' | 'ERR' | 'LOAD'>('LOAD');
  const [info, setInfo] = useState<ActuatorInfo | undefined>();

  const loadActuatorInfo = async () => {
    setStatus('LOAD');
    try {
      const response = await item.client.get<ActuatorInfo>('/actuator/info');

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
    <Tooltip>
      <TooltipTrigger>
        <div className="flex items-center justify-between hover:bg-foreground/5 py-1 px-1.5 rounded-sm cursor-default">
          <div className="flex items-center gap-1.5">
            <div
              className={cn(
                'min-w-1.5 min-h-1.5 rounded-full',
                status === 'ERR'
                  ? 'bg-foreground/30'
                  : status === 'OK'
                  ? 'bg-green-600'
                  : 'bg-amber-600'
              )}
            />
            <p className="text-xs text-foreground">{item.name}</p>
          </div>
          {status === 'LOAD' ? (
            <Skeleton className="w-10 h-4 rounded-sm" />
          ) : (
            <p className="text-xs text-foreground/70">
              {info?.build?.version ?? ''}
            </p>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent className="flex flex-col gap-1 items-center" side="left">
        <div className="flex gap-2 items-center">
          <div
            className={cn(
              'min-w-2 min-h-2 rounded-full',
              status === 'ERR'
                ? 'bg-foreground/30'
                : status === 'OK'
                ? 'bg-green-600'
                : 'bg-amber-600'
            )}
          />{' '}
          <h6 className="font-medium text-sm">{item.name}</h6>
        </div>

        <p className="text-xs">
          {t(
            status === 'ERR'
              ? 'common.service-error'
              : status === 'OK'
              ? 'common.service-ok'
              : 'common.service-loading'
          )}
        </p>
      </TooltipContent>
    </Tooltip>
  );
};
