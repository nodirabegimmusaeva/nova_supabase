import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'K-Drama Character Matcher',
  description: '7 questions. One character. Live on the big screen.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
