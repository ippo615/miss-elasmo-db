/**
 * Range Input Component
 * Two number inputs for min/max range filtering
 */

import { useTranslation } from 'react-i18next';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

interface RangeInputProps {
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  onMinChange: (value: number | undefined) => void;
  onMaxChange: (value: number | undefined) => void;
  minPlaceholder?: string;
  maxPlaceholder?: string;
}

export function RangeInput({
  label,
  unit,
  min,
  max,
  onMinChange,
  onMaxChange,
  minPlaceholder,
  maxPlaceholder,
}: RangeInputProps) {
  const { t } = useTranslation();

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      onMinChange(undefined);
    } else {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        onMinChange(num);
      }
    }
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      onMaxChange(undefined);
    } else {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        onMaxChange(num);
      }
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">
        {label}
        {unit && <span className="text-muted-foreground ml-1">({unit})</span>}
      </Label>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            type="number"
            placeholder={minPlaceholder || t('search.range.min')}
            value={min ?? ''}
            onChange={handleMinChange}
            className="w-full"
            aria-label={`${label} minimum`}
          />
        </div>
        <span className="text-muted-foreground">-</span>
        <div className="flex-1">
          <Input
            type="number"
            placeholder={maxPlaceholder || t('search.range.max')}
            value={max ?? ''}
            onChange={handleMaxChange}
            className="w-full"
            aria-label={`${label} maximum`}
          />
        </div>
      </div>
    </div>
  );
}
