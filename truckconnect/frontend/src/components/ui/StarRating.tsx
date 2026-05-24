import { Star } from 'lucide-react';

interface Props {
  rating: number;
  size?: number;
  showNumber?: boolean;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({
  rating,
  size = 16,
  showNumber = false,
  interactive = false,
  onChange,
}: Props) {
  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= rating;
          return (
            <button
              key={star}
              type="button"
              onClick={() => interactive && onChange?.(star)}
              disabled={!interactive}
              className={`${interactive ? 'cursor-pointer hover:scale-110 transition' : 'cursor-default'} ${filled ? 'text-warning' : 'text-gray-300'}`}
            >
              <Star
                size={size}
                className={filled ? 'fill-warning stroke-warning' : 'fill-transparent'}
                strokeWidth={2}
              />
            </button>
          );
        })}
      </div>
      {showNumber && (
        <span className="text-sm font-medium text-gray-700 ml-1">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
