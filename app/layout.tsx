import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EKAGRA SADHANA — Smart Student Productivity Platform',
  description: 'A smart, web-based platform that helps students improve focus, maintain academic discipline, organize their studies, track attendance, manage assignments, and monitor progress.',
  icons: {
    icon: '/logo.webp',
    apple: '/logo.webp'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="icon" type="image/webp" href="/logo.webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
