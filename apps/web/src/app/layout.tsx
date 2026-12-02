import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'homly — Find your place in the world',
  description: 'Thoughtful stays, made personal.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
