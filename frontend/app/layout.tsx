import type { Metadata, Viewport } from 'next';

import { PwaRegister } from '@/components/pwa-register';
import { getAppName } from '@/lib/env';

import './globals.css';

const appName = getAppName();

export const metadata: Metadata = {
  title: appName,
  description: 'ระบบวางแผนวันปฏิบัติงาน เช็คชื่อ และรายงานผลการปฏิบัติงาน อุทยานแห่งชาติเอราวัณ',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: appName,
  },
};

export const viewport: Viewport = {
  themeColor: '#304631',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
