import { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export default function Card({ children, hover, className = '', ...rest }: Props) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-card border border-gray-100 ${hover ? 'transition-all hover:shadow-elevated hover:-translate-y-0.5 cursor-pointer' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
