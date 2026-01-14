/**
 * Filter Toggle Component
 * Switch between include and exclude modes
 */

import { useTranslation } from 'react-i18next';
import { Plus, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { FilterMode } from '../../types/search';

interface FilterToggleProps {
  mode: FilterMode;
  onChange: (mode: FilterMode) => void;
  className?: string;
}

export function FilterToggle({ mode, onChange, className }: FilterToggleProps) {
  const { t } = useTranslation();

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <button
        type="button"
        onClick={() => onChange('include')}
        className={cn(
          'flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-l-md border transition-colors',
          mode === 'include'
            ? 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300'
            : 'bg-background border-input text-muted-foreground hover:bg-accent'
        )}
        aria-pressed={mode === 'include'}
      >
        <Plus className="h-3 w-3" aria-hidden="true" />
        {t('search.include')}
      </button>
      <button
        type="button"
        onClick={() => onChange('exclude')}
        className={cn(
          'flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-r-md border-t border-r border-b transition-colors',
          mode === 'exclude'
            ? 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-700 dark:text-red-300'
            : 'bg-background border-input text-muted-foreground hover:bg-accent'
        )}
        aria-pressed={mode === 'exclude'}
      >
        <Minus className="h-3 w-3" aria-hidden="true" />
        {t('search.exclude')}
      </button>
    </div>
  );
}
