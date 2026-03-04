import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Globe, Sun, Moon, Monitor, LogOut, Search, BookOpen, UserCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../contexts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { cn } from '../../lib/utils';
import { supportedLanguages, type LanguageCode } from '../../i18n';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, cycleTheme } = useTheme();
  const { user, signOut } = useAuth();

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  const navItems: NavItem[] = [
    { label: t('nav.search'), href: '/samples', icon: <Search className="h-4 w-4" aria-hidden="true" /> },
    { label: t('nav.browse'), href: '/species', icon: <BookOpen className="h-4 w-4" aria-hidden="true" /> },
    { label: t('nav.myProfile'), href: '/profile', icon: <UserCircle className="h-4 w-4" aria-hidden="true" /> },
  ];

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang as LanguageCode);
  };

  const isActivePath = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
        >
          <span className="text-xl font-bold text-ocean-700" aria-hidden="true">
            🦈
          </span>
          <span className="hidden font-bold sm:inline-block">
            {t('app.title')}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex md:items-center md:space-x-6"
          aria-label="Main navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm px-1',
                isActivePath(item.href)
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
              aria-current={isActivePath(item.href) ? 'page' : undefined}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={cycleTheme}
            aria-label={t('accessibility.darkMode')}
            title={theme === 'light' ? 'Light mode' : theme === 'dark' ? 'Dark mode' : 'System'}
          >
            <ThemeIcon className="h-5 w-5" aria-hidden="true" />
          </Button>

          {/* Language Selector */}
          <div className="hidden sm:block">
            <Select
              value={i18n.language}
              onValueChange={handleLanguageChange}
            >
              <SelectTrigger
                className="w-[130px]"
                aria-label={t('accessibility.languageSelector')}
              >
                <Globe className="mr-2 h-4 w-4" aria-hidden="true" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supportedLanguages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.nativeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Auth Button */}
          {user ? (
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
              {t('nav.signOut', 'Sign Out')}
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/login">{t('nav.signIn')}</Link>
            </Button>
          )}

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={
              mobileMenuOpen
                ? t('accessibility.menuClose')
                : t('accessibility.menuOpen')
            }
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu"
          className="border-t md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="container mx-auto space-y-1 px-4 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium transition-colors',
                  isActivePath(item.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActivePath(item.href) ? 'page' : undefined}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}

            {/* Mobile Theme Toggle */}
            <button
              onClick={cycleTheme}
              className="flex w-full items-center rounded-md px-3 py-2 text-base font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              aria-label={t('accessibility.darkMode')}
            >
              <ThemeIcon className="mr-2 h-4 w-4" aria-hidden="true" />
              {theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System'}
            </button>

            {/* Mobile Language Selector */}
            <div className="px-3 py-2">
              <Select
                value={i18n.language}
                onValueChange={handleLanguageChange}
              >
                <SelectTrigger aria-label={t('accessibility.languageSelector')}>
                  <Globe className="mr-2 h-4 w-4" aria-hidden="true" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedLanguages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.nativeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
