import { Dot, Ellipsis } from 'lucide-react'
import React from 'react'

const FolderCard = ({name, icon: Icon, data, day, className, fillColor, onClick}) => {
  const Container = onClick ? 'button' : 'div'

  return (
    <Container
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`w-full min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-colors sm:p-4 ${onClick ? "hover:bg-slate-50" : ""}`}
    >
      <div className='flex items-center justify-between gap-2'>
        <Icon className={`size-7 shrink-0 sm:size-8 ${className}`} fill={`${fillColor}`} />
        <Ellipsis className='size-4 shrink-0 text-slate-500' />
      </div>
      <div className='min-w-0 space-y-2'>
        <span className='block truncate text-sm font-semibold text-slate-800 sm:text-base'>{name || 'Folder'}</span>
        <div className='flex min-w-0 items-center gap-1 text-slate-500'>
          <span className='shrink-0 text-xs'>{data} files</span>
          <Dot className='size-4 shrink-0' />
          <span className='min-w-0 truncate text-xs'>{day}</span>
        </div>
      </div>
    </Container>
  )
}

export default FolderCard
