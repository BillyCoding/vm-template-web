'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/components/ui/sidebar';

import { appMenu } from '@/core/infra/config/sidebar.config';
import type { AppMenu, MenuItem, MenuSection } from '@/core/types/sidebar';
import { useSidebarStore } from '@/presentation/stores/useSidebarStore';
import { cn } from '@/shared/utils';
import Image from 'next/image';

type PanelSidebarProps = {
  menu?: AppMenu;
  basePathToStrip?: string;
  variant?: 'inset' | 'floating';
  defaultOpenKeys?: string[];
};

export function PanelSidebar({
  menu = appMenu,
  basePathToStrip = '',
  variant = 'inset',
  defaultOpenKeys = [],
}: PanelSidebarProps) {
  const { t } = useTranslation();
  const pathname = usePathname();

  const setHovered = useSidebarStore((s) => s.setHovered);

  const normalizedPath = basePathToStrip ? pathname.replace(basePathToStrip, '') : pathname;

  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  const firstKey = React.useMemo(
    () => defaultOpenKeys[0] ?? menu[0]?.titleKey ?? '',
    [defaultOpenKeys, menu],
  );
  const [openKey, setOpenKey] = React.useState<string | undefined>(firstKey || undefined);

  React.useEffect(() => {
    if (isCollapsed && !openKey) {
      setOpenKey(firstKey);
    }
  }, [isCollapsed]);

  return (
    <Sidebar
      variant={variant}
      collapsible="icon"
      className={cn(
        'border-r border-dashed h-full max-h-[100dvh-56px] mt-14',
        isCollapsed ? 'max-w-16' : 'max-w-60',
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <SidebarContent className="overflow-y-auto p-3 pt-0.5 md:px-0">
        <Image
          width={140}
          height={36}
          alt="Visual Pilot"
          src={'/logo-primary.svg'}
          className="block md:hidden m-1 mt-3"
        />
        <div className="w-full">
          <SidebarGroup>
            <SidebarGroupContent className="gap-3 flex flex-col">
              {menu.map((section, sectionIdx) => (
                <SectionList
                  key={sectionIdx}
                  section={section}
                  t={t}
                  normalizedPath={normalizedPath}
                  hideText={isCollapsed}
                />
              ))}
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

function SectionList({
  section,
  t,
  normalizedPath,
  hideText,
}: {
  section: MenuSection;
  t: (key: string) => string;
  normalizedPath: string;
  hideText?: boolean;
}) {
  return (
    <div className="flex flex-col">
      {!hideText && section.titleKey && (
        <SidebarGroupLabel className="text-xs ml-1 font-medium text-zinc-400 dark:text-zinc-400">
          {t(section.titleKey)}
        </SidebarGroupLabel>
      )}
      <SidebarMenu>
        {section.items
          .filter((s) => !s.hidden)
          .map((item, i) => (
            <SidebarEntry
              key={i}
              item={item}
              t={t}
              normalizedPath={normalizedPath}
              hideText={hideText}
            />
          ))}
      </SidebarMenu>
    </div>
  );
}

function SidebarEntry({
  item,
  t,
  normalizedPath,
  hideText,
}: {
  item: MenuItem;
  t: (key: string) => string;
  normalizedPath: string;
  hideText?: boolean;
}) {
  const isActive = normalizedPath === item.href;
  const Icon = item.icon;
  const disabled = !!item.disabled;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        className={cn(
          'data-[active=true]:bg-accent data-[active=true]:text-foreground aria-disabled:opacity-35 aria-disabled:cursor-default',
          hideText ? 'min-w-12! px-0 justify-center' : 'w-full px-3 justify-start',
        )}
        aria-selected={isActive}
        aria-disabled={disabled}
        tooltip={t(item.titleKey)}
      >
        <Link
          href={disabled ? '/' : item.href}
          aria-disabled={disabled}
          className={cn(
            'inline-flex items-center gap-2',
            hideText ? 'w-full justify-center' : 'w-full justify-start',
          )}
          aria-label={t(item.titleKey)}
        >
          <Icon className="size-4" />
          {!hideText && <span className="text-xs">{t(item.titleKey)}</span>}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
