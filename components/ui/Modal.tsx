'use client'

import { ReactNode, useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80" onClick={onClose}>
      <div
        className={cn("modal w-full max-w-2xl max-h-[92vh] overflow-auto p-6 md:p-8 relative", className)}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-[#a3a3a3] hover:text-white p-1"
          aria-label="بستن"
        >
          <X size={20} />
        </button>

        {title && (
          <h2 className="text-2xl font-semibold tracking-tight mb-6 pr-8">{title}</h2>
        )}

        {children}
      </div>
    </div>
  )
}
