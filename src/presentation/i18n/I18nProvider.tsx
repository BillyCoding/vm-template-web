'use client';

import './settings';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function I18nProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useTranslation();
  useEffect(() => {}, []);
  return <>{children}</>;
}
