import { LucideIcon } from 'lucide-react';

export type MenuItem = {
  titleKey: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
  hidden?: boolean;
};

export type MenuSection = {
  titleKey: string;
  items: MenuItem[];
  defaultOpen?: boolean;
};

export type AppMenu = MenuSection[];
