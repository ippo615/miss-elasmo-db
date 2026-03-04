import { Link, Outlet } from 'react-router-dom';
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
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link
              to="/about"
              className="hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
            >
              {t('nav.about')}
            </Link>
            <span aria-hidden="true">&middot;</span>
            <span>{t('app.description')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
