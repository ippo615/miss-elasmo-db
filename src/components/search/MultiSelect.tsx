/**
 * Multi-Select Component
 * Dropdown with checkboxes for selecting multiple values
 */

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, X } from 'lucide-react';
import { Checkbox } from '../ui/Checkbox';
import { Label } from '../ui/Label';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  className?: string;
}

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder,
  className,
}: MultiSelectProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const handleSelectAll = () => {
    onChange(options.map((o) => o.value));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const displayText =
    selected.length === 0
      ? placeholder || t('search.selectOptions')
      : t('search.selected', { count: selected.length });

  return (
    <div className={cn('space-y-2', className)} ref={containerRef}>
      <Label className="text-sm font-medium">{label}</Label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            selected.length > 0 && 'border-primary'
          )}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span
            className={cn(
              selected.length === 0 && 'text-muted-foreground'
            )}
          >
            {displayText}
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 opacity-50 transition-transform',
              isOpen && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-2 shadow-md">
            {/* Action buttons */}
            <div className="flex gap-2 mb-2 pb-2 border-b">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
                className="flex-1 h-7 text-xs"
              >
                {t('search.selectAll')}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="flex-1 h-7 text-xs"
              >
                {t('search.clearSelection')}
              </Button>
            </div>

            {/* Options */}
            <div
              className="max-h-48 overflow-y-auto space-y-1"
              role="listbox"
              aria-multiselectable="true"
            >
              {options.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex items-center gap-2 px-2 py-1.5 rounded-sm cursor-pointer hover:bg-accent',
                    selected.includes(option.value) && 'bg-accent/50'
                  )}
                  role="option"
                  aria-selected={selected.includes(option.value)}
                >
                  <Checkbox
                    checked={selected.includes(option.value)}
                    onCheckedChange={() => handleToggle(option.value)}
                  />
                  <span className="text-sm">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Selected tags */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selected.map((value) => {
            const option = options.find((o) => o.value === value);
            return (
              <span
                key={value}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-secondary"
              >
                {option?.label || value}
                <button
                  type="button"
                  onClick={() => handleToggle(value)}
                  className="hover:text-destructive"
                  aria-label={`Remove ${option?.label || value}`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
