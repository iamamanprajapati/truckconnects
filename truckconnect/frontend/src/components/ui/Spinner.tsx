interface Props {
  size?: number;
  className?: string;
}

export default function Spinner({ size = 24, className = '' }: Props) {
  return (
    <span
      className={`spinner inline-block ${className}`}
      style={{ width: size, height: size, color: 'currentColor' }}
    />
  );
}

export function FullPageSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Spinner size={48} className="text-primary" />
    </div>
  );
}
