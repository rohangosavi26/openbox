import React from 'react'
import { ArrowUpDown, File, FileArchive, FileImage, FileText, FileVideo, Link2, Lock, Users } from 'lucide-react'
import { formatBytes, formatDate } from '../../utils/drive'

const getFileIcon = (file) => {
  const extension = (file.extension || file.name?.split('.').pop())?.toLowerCase()
  const icons = {
    pdf: [FileText, 'text-rose-600 bg-rose-50'],
    doc: [FileText, 'text-blue-600 bg-blue-50'],
    docx: [FileText, 'text-blue-600 bg-blue-50'],
    png: [FileImage, 'text-orange-600 bg-orange-50'],
    jpg: [FileImage, 'text-orange-600 bg-orange-50'],
    jpeg: [FileImage, 'text-orange-600 bg-orange-50'],
    mp4: [FileVideo, 'text-indigo-600 bg-indigo-50'],
    zip: [FileArchive, 'text-amber-600 bg-amber-50'],
  }
  return icons[extension] || [File, 'text-slate-500 bg-slate-100']
}

const SharingIndicator = ({ file }) => {
  const Icon = file.share_token || file.sharing?.type === 'link'
    ? Link2
    : file.sharing?.type === 'shared'
      ? Users
      : Lock
  const label = file.share_token || file.sharing?.type === 'link'
    ? 'Shared'
    : file.sharing?.type === 'shared'
      ? 'Shared'
      : 'Private'

  return (
    <span className='inline-flex items-center gap-1 text-xs text-slate-500' title={label}>
      <Icon className='size-3.5 shrink-0' />
      <span>{label}</span>
    </span>
  )
}

const FileNameButton = ({ file, onClick, icon: Icon, iconStyle }) => (
  <button
    type='button'
    onClick={onClick}
    className='flex min-w-0 flex-1 items-center gap-3 text-left'
    aria-label={`Preview ${file.name}`}
  >
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
      <Icon className='size-5' />
    </span>
    <span className='min-w-0 flex-1'>
      <span className='block break-words text-sm font-medium leading-5 text-slate-800 hover:text-brand-700'>
        {file.name}
      </span>
      <span className='mt-0.5 block truncate text-xs text-slate-500'>
        {file.folder_name || file.location || 'My files'}
      </span>
    </span>
  </button>
)

const RecentFiles = ({ files = [], loading = false, onFileClick }) => (
  <div className='w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
    <div className='divide-y divide-slate-100 lg:hidden'>
      {loading ? (
        <p className='p-6 text-center text-sm text-slate-500'>Loading files...</p>
      ) : files.length ? (
        files.map((file) => {
          const [Icon, iconStyle] = getFileIcon(file)
          return (
            <article key={file.id} className='p-3 sm:p-4'>
              <div className='flex min-w-0 items-center gap-3'>
                <FileNameButton
                  file={file}
                  icon={Icon}
                  iconStyle={iconStyle}
                  onClick={() => onFileClick?.(file)}
                />
                <div className='flex shrink-0 flex-col items-end gap-1.5'>
                  <span className='text-xs font-medium text-slate-600'>{formatBytes(file.size)}</span>
                  <SharingIndicator file={file} />
                </div>
              </div>
              <p className='mt-2 pl-[52px] text-xs text-slate-500'>
                Modified {formatDate(file.updated_at || file.created_at || file.lastModified)}
              </p>
            </article>
          )
        })
      ) : (
        <p className='p-8 text-center text-sm text-slate-500'>No recent files found.</p>
      )}
    </div>

    <div className='hidden overflow-x-auto lg:block'>
      <table className='w-full min-w-[700px] table-auto text-left'>
        <thead>
          <tr className='border-b border-slate-100 text-xs text-slate-500'>
            <th className='px-4 py-3 font-medium'>
              <span className='inline-flex items-center gap-1.5'>Name <ArrowUpDown className='size-3.5' /></span>
            </th>
            <th className='px-4 py-3 font-medium'>Last modified</th>
            <th className='px-4 py-3 font-medium'>File size</th>
            <th className='px-4 py-3 font-medium'>Sharing</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan='4' className='py-12 text-center text-sm text-slate-500'>Loading files...</td></tr>
          ) : files.length ? (
            files.map((file) => {
              const [Icon, iconStyle] = getFileIcon(file)
              return (
                <tr key={file.id} className='border-b border-slate-100 last:border-0 hover:bg-slate-50'>
                  <td className='max-w-[28rem] px-4 py-3'>
                    <FileNameButton
                      file={file}
                      icon={Icon}
                      iconStyle={iconStyle}
                      onClick={() => onFileClick?.(file)}
                    />
                  </td>
                  <td className='whitespace-nowrap px-4 py-3 text-xs text-slate-600'>
                    {formatDate(file.updated_at || file.created_at || file.lastModified)}
                  </td>
                  <td className='whitespace-nowrap px-4 py-3 text-xs text-slate-600'>{formatBytes(file.size)}</td>
                  <td className='whitespace-nowrap px-4 py-3'><SharingIndicator file={file} /></td>
                </tr>
              )
            })
          ) : (
            <tr><td colSpan='4' className='py-12 text-center text-sm text-slate-500'>No recent files found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)

export default RecentFiles
