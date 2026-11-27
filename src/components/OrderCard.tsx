import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Coffee, CupSoda } from 'lucide-react';
import type { DrinkOrder } from '../types/orderFix';

interface OrderCardProps {
  order: DrinkOrder;
  compact?: boolean;
}

export function OrderCard({ order, compact = false }: OrderCardProps) {
  const [imgError, setImgError] = useState(false);
  const isOrdered = order.kind === 'ordered';

  const statusText = isOrdered ? '내가 주문한 음료' : '실제로 받은 음료';
  const StatusIcon = isOrdered ? CheckCircle2 : AlertTriangle;

  if (compact) {
    return (
      <div
        className={`rounded-xl border p-3 flex items-center gap-3 ${
          isOrdered
            ? 'bg-emerald-50/60 border-emerald-200/80'
            : 'bg-amber-50/60 border-amber-200/80'
        }`}
      >
        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-zinc-100 border border-zinc-200/60 flex items-center justify-center">
          {!imgError ? (
            <img
              src={order.imageUrl}
              alt={order.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : isOrdered ? (
            <CupSoda className="w-6 h-6 text-emerald-700" aria-hidden="true" />
          ) : (
            <Coffee className="w-6 h-6 text-amber-700" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold ${
              isOrdered ? 'text-emerald-800' : 'text-amber-800'
            }`}
          >
            <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{statusText}</span>
          </div>
          <p className="font-display text-sm font-bold text-zinc-900 mt-0.5 truncate">
            {order.nameEn}
          </p>
          <p className="text-xs text-zinc-600">
            {order.nameKo} · {order.sizeKo} · {order.tempKo}
          </p>
        </div>
      </div>
    );
  }

  return (
    <article
      className={`rounded-2xl border bg-white p-5 flex flex-col justify-between transition-colors ${
        isOrdered ? 'border-emerald-200' : 'border-amber-200'
      }`}
    >
      <div>
        <div
          className={`flex items-center gap-2 text-xs font-semibold mb-3 ${
            isOrdered ? 'text-emerald-800' : 'text-amber-800'
          }`}
        >
          <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusText}</span>
        </div>

        <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F3F4F0] border border-zinc-100 mb-4 flex items-center justify-center">
          {!imgError ? (
            <img
              src={order.imageUrl}
              alt={order.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
              {isOrdered ? (
                <CupSoda className="w-12 h-12 text-emerald-700" aria-hidden="true" />
              ) : (
                <Coffee className="w-12 h-12 text-amber-700" aria-hidden="true" />
              )}
              <span className="text-sm font-medium text-zinc-700">{order.nameEn}</span>
            </div>
          )}
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
          {order.nameEn}
        </h3>
        <p className="text-sm font-medium text-zinc-600 mt-1">{order.nameKo}</p>
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center gap-2 text-xs font-medium text-zinc-500">
        <span>사이즈: {order.sizeKo} ({order.sizeEn})</span>
        <span aria-hidden="true">·</span>
        <span>온도: {order.tempKo} ({order.tempEn})</span>
      </div>
    </article>
  );
}
