import type { Metadata } from 'next';
import './globals.css';
import './theme.css';
import RootClient from './RootClient';

export const metadata: Metadata = {
  title: 'Inventory AI',
  description: 'Your inventory management system',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <RootClient>{children}</RootClient>
      </body>
    </html>
  );
}
