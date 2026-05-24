import { Truck } from '../../types';
import { truckTypeLabel } from '../../utils/formatters';
import VerifiedBadge from '../ui/VerifiedBadge';

interface Props {
  truck: Truck;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function TruckCard({ truck, onEdit, onDelete }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-bold text-lg">{truck.truckNumber}</div>
          <div className="text-sm text-gray-600">{truckTypeLabel(truck.truckType)} • {truck.bodyType}</div>
        </div>
        {truck.isVerified && <VerifiedBadge label="Verified" />}
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-xs text-gray-500">Capacity</div>
          <div className="font-semibold">{truck.capacityTons} tons</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Body</div>
          <div className="font-semibold">{truck.bodyType}</div>
        </div>
      </div>
      {(onEdit || onDelete) && (
        <div className="flex gap-2 mt-4">
          {onEdit && <button onClick={onEdit} className="btn-outline flex-1 h-9 text-sm">Edit</button>}
          {onDelete && <button onClick={onDelete} className="btn-ghost flex-1 h-9 text-sm text-danger">Delete</button>}
        </div>
      )}
    </div>
  );
}
