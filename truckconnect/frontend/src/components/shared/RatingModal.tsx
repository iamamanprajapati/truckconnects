import { useState } from 'react';
import Modal from '../ui/Modal';
import StarRating from '../ui/StarRating';
import Button from '../ui/Button';
import { useT } from '../../utils/i18n';
import { RatingFaceIcon } from '../icons';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => Promise<void> | void;
}

export default function RatingModal({ open, onClose, onSubmit }: Props) {
  const t = useT();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await onSubmit(rating, comment);
      onClose();
      setComment('');
      setRating(5);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('rateExperience')}>
      <div className="text-center mb-6">
        <div className="flex justify-center mb-2">
          <RatingFaceIcon rating={rating} size="3xl" />
        </div>
        <StarRating rating={rating} size={48} interactive onChange={setRating} />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={t('leaveComment')}
        rows={4}
        className="input min-h-[100px] py-3"
        style={{ height: 'auto' }}
      />
      <Button onClick={submit} loading={loading} fullWidth className="mt-4">
        {t('submitReview')}
      </Button>
    </Modal>
  );
}
