import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FinView',
  description: 'Portfolio dashboard — updated daily at market close',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Patrick+Hand&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}
