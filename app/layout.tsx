import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Catalogue SANITEC',
  description:
    "Application B2B pour visualiser et configurer le catalogue d'équipements sanitaires SANITEC.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="text-lg font-semibold">SANITEC B2B</div>
            <nav className="text-sm text-slate-600">Catalogue sanitaire</nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
