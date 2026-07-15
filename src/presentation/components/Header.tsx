/* eslint-disable i18next/no-literal-string */
'use client';

import { useSidebarStore } from '@/presentation/stores/useSidebarStore';
import { SidebarTrigger, useSidebar } from '@/shared/components/ui/sidebar';
import { cn } from '@/shared/utils';
import { CircleQuestionMark } from 'lucide-react';
import Link from 'next/link';
import { AccountMenu } from './AccountMenu';
import { HubMenu } from './HubMenu';

type Props = {
  titleWidth?: string;
};

export const PanelHeader = ({ titleWidth = 'md:min-w-60' }: Props) => {
  const hovered = useSidebarStore((s) => s.hovered);

  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <div className="flex min-h-14 max-h-14 w-full justify-center border-b border-dashed">
      <div className="flex h-full w-full max-w-[1980px]">
        {!isCollapsed ? (
          <div
            className={cn(
              'flex h-full group px-4 md:min-w-32 items-center md:border-r border-dashed md:pl-4 md:pr-2 justify-between',
              titleWidth,
              'max-w-fit',
            )}
          >
            <Link href={'/'} className="text-primary items-center gap-1.5 hidden md:flex">
              <CircleQuestionMark size={34} />
              <h1
                className="text-[28px] mt-1 font-bold select-none"
                style={{ fontFamily: 'Dm sans' }}
              >
                Template
              </h1>
            </Link>

            <SidebarTrigger
              aria-checked={hovered}
              className="group-hover:flex md:hidden aria-checked:flex"
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center border-r border-dashed max-w-16 w-full group">
            <SidebarTrigger
              aria-checked={hovered}
              className="w-12 h-10 group-hover:flex hidden aria-checked:flex"
            />

            <CircleQuestionMark
              size={24}
              aria-hidden={hovered}
              className="flex group-hover:hidden aria-hidden:hidden text-primary"
            />
          </div>
        )}

        <div className="flex w-full items-center justify-end px-5 gap-3">
          <div className="flex items-center gap-3">
            <HubMenu />
            <AccountMenu />
          </div>
        </div>
      </div>
    </div>
  );
};
