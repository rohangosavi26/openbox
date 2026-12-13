import { Download, Dot, Ellipsis, Pencil, Trash2 } from 'lucide-react'
import React from 'react'
import { Dropdown, DropdownItem } from './Dropdown'

const FolderCard = ({
  name,
  icon: Icon,
  data,
  day,
  className,
  fillColor,
  onClick,
  onDownload,
  onRename,
  onDelete,
}) => {
  const hasActions = [onDownload, onRename, onDelete].some(Boolean)

  return (
    <article className='w-full min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:bg-slate-50 sm:p-4'>
      <div className='flex items-center justify-between gap-2'>
        <button
          type='button'
          onClick={onClick}
          aria-label={`Open folder ${name || 'Folder'}`}
          className='rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500'
        >
          <Icon className={`size-7 shrink-0 sm:size-8 ${className}`} fill={fillColor} />
        </button>
        {hasActions && (
          <Dropdown align='right' className='!w-48' trigger={
            <button
              type='button'
              aria-label={`Actions for ${name || 'folder'}`}
              className='rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800'
            >
              <Ellipsis className='size-4' />
            </button>
          }>
            {onDownload && <DropdownItem icon={Download} onClick={onDownload}>Download as ZIP</DropdownItem>}
            {onRename && <DropdownItem icon={Pencil} onClick={onRename}>Rename</DropdownItem>}
            {onDelete && <DropdownItem icon={Trash2} onClick={onDelete} danger>Delete permanently</DropdownItem>}
          </Dropdown>
        )}
      </div>
      <button type='button' onClick={onClick} className='block w-full min-w-0 space-y-2 text-left'>
        <span className='block truncate text-sm font-semibold text-slate-800 sm:text-base'>{name || 'Folder'}</span>
        <span className='flex min-w-0 items-center gap-1 text-slate-500'>
          <span className='shrink-0 text-xs'>{data} files</span>
          <Dot className='size-4 shrink-0' />
          <span className='min-w-0 truncate text-xs'>{day}</span>
        </span>
      </button>
    </article>
  )
}

export default FolderCard
