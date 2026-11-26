import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeScript } from '@/components/theme-script';

/**
 * Mêmes trois familles que le portfolio : Inter pour le corps, Fraunces pour
 * le display, JetBrains Mono pour les labels et tous les chiffres (score,
 * progression, XP, série), où elle est particulièrement à sa place.
 */
const sans = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['opsz', 'SOFT', 'WONK'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Révisions',
    template: '%s | Révisions',
  },
  description: 'Sessions de révision courtes et interactives, sur tous les sujets.',
  // Application personnelle : rien à indexer.
  robots: { index: false, follow: false },
  icons: { apple: '/icons/apple-touch-icon.png' },
  // iOS 17 suit le manifeste, les versions antérieures ces balises-là.
  appleWebApp: { capable: true, title: 'Révisions', statusBarStyle: 'default' },
};

/**
 * Annonce au navigateur que les deux thèmes existent, pour que son propre
 * habillage (ascenseurs, contrôles de formulaire) suive la page.
 */
export const viewport: Viewport = {
  colorScheme: 'light dark',
  /**
   * Couleur de l'habillage du navigateur, et de la barre d'état une fois
   * l'application installée. Deux valeurs plutôt qu'une : en plein écran, une
   * barre claire au-dessus d'une interface sombre se voit tout de suite.
   */
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f3f7' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0a12' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-accent-strong focus:px-3 focus:py-2 focus:text-accent-fg"
        >
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
