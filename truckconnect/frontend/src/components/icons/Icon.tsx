import type { LucideIcon } from 'lucide-react';

const SIZE_MAP = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
} as const;

export type IconSize = keyof typeof SIZE_MAP | number;

export interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  className?: string;
  strokeWidth?: number;
}

export function Icon({
  icon: LucideIconComponent,
  size = 'md',
  className = '',
  strokeWidth = 2,
}: IconProps) {
  const px = typeof size === 'number' ? size : SIZE_MAP[size];
  return (
    <LucideIconComponent
      size={px}
      className={`shrink-0 ${className}`}
      strokeWidth={strokeWidth}
      aria-hidden
    />
  );
}
