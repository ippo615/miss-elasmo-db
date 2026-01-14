/**
 * Filter Section Component
 * Collapsible section wrapper for filter groups
 */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/Collapsible';
import { cn } from '../../lib/utils';
import { FilterToggle } from './FilterToggle';
import type { FilterMode } from '../../types/search';

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  activeCount?: number;
  mode?: FilterMode;
  onModeChange?: (mode: FilterMode) => void;
  showModeToggle?: boolean;
}

export function FilterSection({
  title,
  children,
  defaultOpen = true,
  activeCount = 0,
  mode,
  onModeChange,
  showModeToggle = false,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-lg border bg-card">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between p-4 text-left hover:bg-accent/50 transition-colors rounded-t-lg"
            aria-expanded={isOpen}
          >
            <div className="flex items-center gap-2">
              <span className="font-medium">{title}</span>
              {activeCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-primary text-primary-foreground">
                  {activeCount}
                </span>
              )}
            </div>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-muted-foreground transition-transform',
                isOpen && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 pt-0 space-y-4">
            {showModeToggle && mode && onModeChange && (
              <div className="flex justify-end">
                <FilterToggle mode={mode} onChange={onModeChange} />
              </div>
            )}
            {children}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
