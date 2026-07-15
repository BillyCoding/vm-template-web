import { AppMenu } from '@/core/types/sidebar';
import { Home } from 'lucide-react';

export const appMenu: AppMenu = [
  {
    titleKey: '',
    items: [
      {
        titleKey: 'sidebar.home',
        href: '/',
        icon: Home,
        disabled: false,
      },
    ],
  },
];
