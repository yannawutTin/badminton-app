import { Court, COURT_TYPES } from '@/lib/badminton'

interface Props {
  court: Court
  onRemove: (id: string) => void
}

export default function CourtCard({ court, onRemove }: Props) {
  const ct = COURT_TYPES[court.type]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-gray-900 truncate">{court.name}</span>
          <span className={`shrink-0 px-2 py-0.5 rounded text-xs font-semibold ${ct.bg} ${ct.text}`}>
            {ct.label}
          </span>
        </div>
        <p className="text-sm text-gray-500">฿{court.pricePerHour.toLocaleString()} / ชั่วโมง</p>
      </div>
      <button
        onClick={() => onRemove(court.id)}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors text-xl leading-none"
        title="ลบสนาม"
      >
        ×
      </button>
    </div>
  )
}
