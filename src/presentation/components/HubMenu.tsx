/* eslint-disable i18next/no-literal-string */
/* eslint-disable @next/next/no-img-element */
'use client';

import { Grip } from 'lucide-react';

import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { useZoneStore } from '@/presentation/stores/useZoneStores';
import { Button } from '@/shared/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { Zone } from '@/core/types/zones';

export const HubMenu = () => {
  const {
    settings: { isZone },
  } = useSettingsStore();

  const { zones } = useZoneStore();

  const allowedZones: Zone[] = zones.filter((z) => z.allowed);

  const handleBackToHub = () => (window.location.href = `/`);

  return isZone ? (
    <Popover>
      <PopoverTrigger>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="h-9 w-9 hover:bg-accent rounded-md flex items-center justify-center">
              <Grip size={18} className="text-foreground/70" />
            </div>
          </TooltipTrigger>
          <TooltipContent>Aplicativos</TooltipContent>
        </Tooltip>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" className="w-fit">
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <h5 className="text-sm font-medium">Aplicativos</h5>

            <Button onClick={handleBackToHub} variant={'link'} className="text-xs p-0 h-fit">
              Ver todos
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {allowedZones.map((zone, idx) => (
              <ZoneItem key={idx} zone={zone} />
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ) : (
    <></>
  );
};

const ZoneItem = ({ zone }: { zone: Zone }) => {
  return (
    <a href={`/${zone.context}`}>
      <div className="w-full hover:bg-accent rounded-sm flex flex-col items-center gap-2 py-2 px-1 cursor-pointer">
        <div
          aria-disabled={!zone?.manifest?.icon}
          className="w-12 h-12 rounded-md bg-foreground/8 aria-disabled:bg-foreground/5 overflow-hidden flex items-center justify-center relative"
        >
          {!!zone?.manifest?.icon && (
            <img
              src={zone.manifest?.icon}
              alt={zone.manifest?.name}
              draggable={false}
              className="aria-disabled:grayscale aria-disabled:opacity-30 object-contain"
            />
          )}
        </div>
        <h4 className="text-xs text-center text-nowrap">{zone.manifest?.name}</h4>
      </div>
    </a>
  );
};
