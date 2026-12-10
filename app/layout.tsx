import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'K-Drama Character Matcher',
  description: '7 questions. One character. Live on the big screen.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="isolate min-h-dvh">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center"
          style={{
            backgroundImage: "linear-gradient(180deg, rgba(11, 11, 15, 0.72), rgba(11, 11, 15, 0.88)), url('/kdrama-wallpaper.webp')",
          }}
        />
        {children}
      </body>
    </html>
  );
}
