import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  color?: string;
}

export default function Badge({ children, className = '', color }: Props) {
  const colorClass = color || 'bg-gray-100 text-gray-700';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
}
