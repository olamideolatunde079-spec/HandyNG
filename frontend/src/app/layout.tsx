import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';

// Prevent Font Awesome from adding its own CSS in the browser
// (since we're importing the CSS file above for SSR)
config.autoAddCss = false;

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://handyng.local'),
  title: { default: 'HandyNG', template: '%s | HandyNG' },
  description:
    'Connecting You to Trusted Hands — Local services and artisan marketplace in Jalingo, Taraba State and across Nigeria.',
  keywords: ['artisan', 'Taraba', 'Jalingo', 'Nigeria', 'local services', 'handyman', 'plumber', 'electrician'],
  icons: {
    icon: '/assets/aistudio/HandyNGlogo_5741e3ef.png',
    apple: '/assets/aistudio/HandyNGlogo_5741e3ef.png',
  },
  openGraph: {
    title: 'HandyNG',
    description:
      'Connecting You to Trusted Hands — Local services and artisan marketplace in Jalingo, Taraba State and across Nigeria.',
    type: 'website',
    images: [
      {
        url: '/assets/aistudio/HandyNGlogo_5741e3ef.png',
        alt: 'HandyNG Logo',
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased text-ink bg-canvas">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
