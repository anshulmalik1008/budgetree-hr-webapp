import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { Providers } from '@/components/providers';
import { NO_FLASH } from '@/lib/theme';

export const metadata: Metadata = {
  title: 'Engage by Budgetree - People, Attendance & Payroll',
  description: 'Engage admin: staff, attendance, payroll, payouts, rewards and compliance in one place.',
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0B0E0D" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cut" />
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH }} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
