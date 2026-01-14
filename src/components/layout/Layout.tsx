import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from './Header';

export function Layout() {
  const { t } = useTranslation();

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="skip-link"
      >
        {t('accessibility.skipToContent')}
      </a>

      <Header />

      <main
        id="main-content"
        className="flex-1 container mx-auto px-4 py-8"
        tabIndex={-1}
      >
        <Outlet />
      </main>

      <footer className="border-t py-6 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:h-16 md:flex-row">
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} {t('app.title')}
          </p>
          <p className="text-center text-sm text-muted-foreground md:text-right">
            {t('app.description')}
          </p>
        </div>
      </footer>
    </div>
  );
}
