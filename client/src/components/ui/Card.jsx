import { ArrowRight } from 'lucide-react'
import React from 'react'

const Card = ({ title, icon: Icon, data, size, sizeLabel, className = '', iconClassName = '' }) => {
  return (
    <div className={`w-full min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 ${className}`}>
      <div className='flex min-w-0 items-center gap-2'>
        <div className={`p-1.5 rounded-md ${iconClassName}`}>
            {Icon ? <Icon className="size-4 shrink-0" /> : null}
        </div>
        <span className='truncate text-xs font-medium text-slate-500 sm:text-sm'>{title}</span>
      </div>
      <div className='flex min-w-0 items-baseline gap-1'>
        <span className='truncate text-lg font-semibold sm:text-2xl'>{data}</span>
        <span className='shrink-0 text-xs text-slate-500'>files</span>
      </div>
      <div className='flex min-w-0 items-center justify-between gap-2'>
        <span className='truncate text-xs text-slate-500 sm:text-sm'>{sizeLabel || `${size} GB`}</span>
        <ArrowRight className='size-4 shrink-0 text-slate-400' />
      </div>
    </div>
  )
}

export default Card
