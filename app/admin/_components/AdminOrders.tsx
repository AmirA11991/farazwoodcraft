'use client'

import { useState, useTransition } from 'react'
import { updateOrderStatus } from '@/lib/actions'
import { formatPrice, formatPersianDate, generateOrderRef } from '@/lib/utils'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/Modal'

type Order = {
  id: string
  createdAt: Date
  customerName: string
  phone: string
  address: string | null
  type: string
  details: any
  estimatedPrice: number | null
  notes: string | null
  status: string
  adminNotes: string | null
}

const statuses = ['NEW', 'REVIEWING', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED'] as const

export default function AdminOrders({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders)
  const [selected, setSelected] = useState<Order | null>(null)
  const [filter, setFilter] = useState<string>('ALL')
  const [isPending, startTransition] = useTransition()

  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.status === filter)

  async function changeStatus(id: string, newStatus: string, currentAdminNotes?: string | null) {
    const adminNotes = prompt('یادداشت داخلی (اختیاری):', currentAdminNotes || '') || undefined

    startTransition(async () => {
      const res = await updateOrderStatus(id, newStatus as any, adminNotes)
      if (res.success) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus, adminNotes: adminNotes || o.adminNotes } : o))
        if (selected?.id === id) setSelected({ ...selected, status: newStatus, adminNotes: adminNotes || selected.adminNotes })
        toast.success('وضعیت به‌روزرسانی شد')
      } else {
        toast.error(res.error || 'خطا')
      }
    })
  }

  return (
    <>
      <div className="flex gap-2 mb-4 text-sm">
        {['ALL', ...statuses].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`filter-btn ${filter === s ? 'active' : ''}`}>
            {s === 'ALL' ? 'همه' : s}
          </button>
        ))}
      </div>

      <div className="card rounded-2xl overflow-hidden">
        <table className="table text-sm">
          <thead>
            <tr>
              <th>کد</th>
              <th>مشتری</th>
              <th>تماس</th>
              <th>نوع</th>
              <th>قیمت</th>
              <th>تاریخ</th>
              <th>وضعیت</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="text-center py-8 text-[#737373]">سفارشی وجود ندارد.</td></tr>
            )}
            {filtered.map(order => (
              <tr key={order.id} className="hover:bg-[#121212]">
                <td className="font-mono text-xs text-[#737373]">{generateOrderRef(order.id)}</td>
                <td className="font-medium">{order.customerName}</td>
                <td><a href={`tel:${order.phone}`} className="text-[#c5a26f] hover:underline">{order.phone}</a></td>
                <td><span className="text-xs px-2 py-px bg-[#1f1f1f] rounded">{order.type === 'cabinet' ? 'کابینت' : 'خدمت'}</span></td>
                <td className="tabular-nums">{order.estimatedPrice ? formatPrice(order.estimatedPrice) : '-'}</td>
                <td className="text-xs text-[#737373]">{formatPersianDate(order.createdAt)}</td>
                <td>
                  <select 
                    value={order.status} 
                    onChange={(e) => changeStatus(order.id, e.target.value, order.adminNotes)}
                    className="bg-transparent border border-[#333] rounded px-2 py-0.5 text-xs"
                    disabled={isPending}
                  >
                    {statuses.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </td>
                <td>
                  <button onClick={() => setSelected(order)} className="text-xs text-[#a3a3a3] hover:text-white">جزئیات</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `سفارش ${generateOrderRef(selected.id)}` : ''}>
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              <div><span className="text-[#737373]">مشتری:</span> {selected.customerName}</div>
              <div><span className="text-[#737373]">تماس:</span> <a href={`tel:${selected.phone}`} className="text-[#c5a26f]">{selected.phone}</a></div>
              <div><span className="text-[#737373]">نوع:</span> {selected.type}</div>
              <div><span className="text-[#737373]">قیمت تخمینی:</span> {selected.estimatedPrice ? formatPrice(selected.estimatedPrice) : '—'}</div>
              {selected.address && <div className="col-span-2"><span className="text-[#737373]">آدرس:</span> {selected.address}</div>}
            </div>

            <div>
              <div className="text-[#737373] mb-1.5 text-xs">جزئیات سفارش</div>
              <pre className="bg-black p-4 rounded-xl overflow-auto text-xs leading-relaxed border border-[#222]">{JSON.stringify(selected.details, null, 2)}</pre>
            </div>

            {selected.notes && (
              <div>
                <div className="text-[#737373] mb-1">یادداشت مشتری</div>
                <div className="bg-black p-4 rounded-xl border border-[#222]">{selected.notes}</div>
              </div>
            )}

            <div>
              <div className="text-[#737373] mb-1">یادداشت داخلی</div>
              <textarea 
                defaultValue={selected.adminNotes || ''} 
                className="textarea w-full text-sm" 
                onBlur={(e) => {
                  if (e.target.value !== (selected.adminNotes || '')) {
                    changeStatus(selected.id, selected.status, e.target.value)
                  }
                }}
              />
            </div>

            <div className="pt-2">
              <label className="text-xs text-[#737373] block mb-1.5">تغییر سریع وضعیت</label>
              <div className="flex flex-wrap gap-2">
                {statuses.map(st => (
                  <button 
                    key={st} 
                    onClick={() => changeStatus(selected.id, st, selected.adminNotes)} 
                    className={`px-4 py-1 rounded-full text-xs border ${selected.status === st ? 'bg-white text-black border-white' : 'border-[#333] hover:bg-[#1a1a1a]'}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
