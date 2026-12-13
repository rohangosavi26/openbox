import React, { useCallback, useEffect, useState } from 'react'
import { ArrowDownAZ, ArrowDownWideNarrow, ArrowUpAZ, ArrowUpWideNarrow, CalendarArrowDown, CalendarArrowUp, ChevronDown, FolderClosed, FolderPlusIcon } from 'lucide-react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../config/api'
import FolderCard from '../components/ui/FolderCard'
import { Dropdown, DropdownItem } from '../components/ui/Dropdown'
import NewFolderModal from '../components/ui/NewFolderModal'
import UploadButton from '../components/ui/UploadButton'
import FileList from '../components/ui/FileList'
import FilePreviewModal from '../components/ui/FilePreviewModal'
import RenameItemModal from '../components/ui/RenameItemModal'
import { copyShareLink, downloadFile as downloadStoredFile, formatDate } from '../utils/drive'

const sorts = [
  { value: 'name-asc', label: 'Name: A to Z', icon: ArrowDownAZ },
  { value: 'name-desc', label: 'Name: Z to A', icon: ArrowUpAZ },
  { value: 'modified-newest', label: 'Newest first', icon: CalendarArrowDown },
  { value: 'modified-oldest', label: 'Oldest first', icon: CalendarArrowUp },
  { value: 'size-largest', label: 'Largest first', icon: ArrowDownWideNarrow },
  { value: 'size-smallest', label: 'Smallest first', icon: ArrowUpWideNarrow },
]

const filters = ['Everything', 'Documents', 'Images', 'Videos', 'Archive', 'Other']

const matchesFilter = (file, filter) => {
  if (filter === 'Everything') return true

  const mimeType = file.mime_type || ''
  const extension = file.name?.split('.').pop()?.toLowerCase()
  if (filter === 'Images') return mimeType.startsWith('image/')
  if (filter === 'Videos') return mimeType.startsWith('video/')
  if (filter === 'Archive') return ['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)
  if (filter === 'Documents') {
    return mimeType.startsWith('text/') || (mimeType.startsWith('application/') && !['zip', 'rar', '7z'].includes(extension))
  }
  if (filter === 'Other') {
    return !mimeType.startsWith('image/') && !mimeType.startsWith('video/') &&
      !mimeType.startsWith('audio/') && !mimeType.startsWith('text/') &&
      !mimeType.startsWith('application/')
  }
  return true
}

const MyFiles = () => {
  const navigate = useNavigate()
  const { locationKey, markPageReady } = useOutletContext()
  const [searchParams] = useSearchParams()
  const folderId = searchParams.get('folder')
  const query = searchParams.get('q')?.trim() || ''
  const [activeFilter, setActiveFilter] = useState('Everything')
  const [selectedSort, setSelectedSort] = useState(sorts[0])
  const [folders, setFolders] = useState([])
  const [files, setFiles] = useState([])
  const [currentFolder, setCurrentFolder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false)
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [renameTarget, setRenameTarget] = useState(null)
  const [isRenaming, setIsRenaming] = useState(false)

  const loadFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      if (query) {
        const { data } = await api.get('/api/drive/search', { params: { q: query } })
        setFolders(data.folders)
        setFiles(data.files)
        setCurrentFolder(null)
        return
      }

      const params = folderId ? { parentId: folderId } : {}
      const fileParams = folderId ? { folderId } : {}
      const requests = [
        api.get('/api/drive/folders', { params }),
        api.get('/api/drive/files', { params: fileParams }),
      ]
      if (folderId) requests.push(api.get(`/api/drive/folders/${folderId}`))

      const results = await Promise.all(requests)
      setFolders(results[0].data.folders)
      setFiles(results[1].data.files)
      setCurrentFolder(folderId ? results[2].data.folder : null)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to load your files.')
    } finally {
      setIsLoading(false)
      markPageReady(locationKey)
    }
  }, [folderId, locationKey, markPageReady, query])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  const handleCreateFolder = async (name) => {
    setIsCreatingFolder(true)
    try {
      await api.post('/api/drive/folders', { name, parentId: folderId || null })
      toast.success('Folder created.')
      setIsFolderModalOpen(false)
      await loadFiles()
      return true
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to create the folder.')
      return false
    } finally {
      setIsCreatingFolder(false)
    }
  }

  const handleDownload = async (file) => {
    try {
      await downloadStoredFile(`/api/drive/files/${file.id}/download`, file.original_name || file.name)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to download the file.')
    }
  }

  const handleDownloadFolder = async (folder) => {
    try {
      await downloadStoredFile(`/api/drive/folders/${folder.id}/download`, `${folder.name}.zip`)
      toast.success('Folder downloaded as ZIP.')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to download the folder.')
    }
  }

  const handleRename = async (name) => {
    if (!renameTarget) return false
    setIsRenaming(true)
    try {
      const endpoint = renameTarget.type === 'folder'
        ? `/api/drive/folders/${renameTarget.id}`
        : `/api/drive/files/${renameTarget.id}`
      await api.patch(endpoint, { name })
      toast.success(`${renameTarget.type === 'folder' ? 'Folder' : 'File'} renamed.`)
      setRenameTarget(null)
      await loadFiles()
      return true
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to rename this item.')
      return false
    } finally {
      setIsRenaming(false)
    }
  }

  const handleDeleteFolder = async (folder) => {
    if (!window.confirm(`Permanently delete "${folder.name}" and everything inside it? This cannot be undone.`)) {
      return
    }
    try {
      await api.delete(`/api/drive/folders/${folder.id}`)
      toast.success('Folder and its contents permanently deleted.')
      await loadFiles()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to delete the folder.')
    }
  }

  const handleShare = async (file) => {
    try {
      const token = file.share_token || (await api.post(`/api/drive/files/${file.id}/share`)).data.token
      const link = `${window.location.origin}/s/${token}`
      try {
        await copyShareLink(token)
        toast.success('Share link copied.')
      } catch {
        toast.error(`Unable to copy. Share link: ${link}`)
      }
      if (!file.share_token) await loadFiles()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to create a share link.')
    }
  }

  const handleTrash = async (file) => {
    try {
      await api.delete(`/api/drive/files/${file.id}`)
      toast.success('File moved to trash.')
      await loadFiles()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to move the file to trash.')
    }
  }

  const visibleFiles = files
    .filter((file) => matchesFilter(file, activeFilter))
    .sort((a, b) => {
      const modifiedA = Date.parse(a.updated_at || a.created_at || 0) || 0
      const modifiedB = Date.parse(b.updated_at || b.created_at || 0) || 0
      const sizeA = Number(a.size) || 0
      const sizeB = Number(b.size) || 0

      switch (selectedSort.value) {
        case 'name-desc': return b.name.localeCompare(a.name)
        case 'modified-newest': return modifiedB - modifiedA
        case 'modified-oldest': return modifiedA - modifiedB
        case 'size-largest': return sizeB - sizeA
        case 'size-smallest': return sizeA - sizeB
        default: return a.name.localeCompare(b.name)
      }
    })

  return (
    <div className='space-y-5'>
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div className='min-w-0'>
          <h1 className='text-xl font-semibold sm:text-2xl md:text-3xl'>
            {query ? `Search results for “${query}”` : currentFolder?.name || 'My files'}
          </h1>
          <p className='text-sm text-slate-500'>
            {query ? `${folders.length} folders and ${files.length} files found.` : 'Upload, organize, and find your files.'}
          </p>
        </div>
        <div className='grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto'>
          <button type='button' onClick={() => setIsFolderModalOpen(true)} className='inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'>
            <FolderPlusIcon className='size-4' />
            New Folder
          </button>
          <UploadButton folderId={folderId} onUploaded={loadFiles} className='w-full sm:w-auto' />
        </div>
      </div>

      {currentFolder && (
        <button type='button' onClick={() => navigate(currentFolder.parent_id ? `/myfiles?folder=${currentFolder.parent_id}` : '/myfiles')} className='text-sm font-medium text-brand-700 hover:underline'>
          ← Back to {currentFolder.parent_id ? 'parent folder' : 'My files'}
        </button>
      )}

      <div className='flex flex-wrap items-center gap-2'>
        {filters.map((filter) => (
          <button key={filter} type='button' onClick={() => setActiveFilter(filter)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs transition-colors sm:text-sm ${activeFilter === filter ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
            {filter}
          </button>
        ))}
      </div>

      {folders.length > 0 && (
        <section>
          <h2 className='mb-3 text-lg font-semibold'>Folders</h2>
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
            {folders.map((folder) => (
              <FolderCard
                key={folder.id}
                name={folder.name}
                icon={FolderClosed}
                data={folder.file_count || 0}
                day={formatDate(folder.updated_at)}
                className='text-brand-500'
                fillColor='#E5E1FB'
                onClick={() => navigate(`/myfiles?folder=${folder.id}`)}
                onDownload={() => handleDownloadFolder(folder)}
                onRename={() => setRenameTarget({ id: folder.id, name: folder.name, type: 'folder' })}
                onDelete={() => handleDeleteFolder(folder)}
              />
            ))}
          </div>
        </section>
      )}

      <section className='space-y-3'>
        <div className='flex items-center justify-between gap-3'>
          <div>
            <h2 className='text-lg font-semibold'>Files</h2>
            <p className='text-xs text-slate-500'>{visibleFiles.length} files</p>
          </div>
          <Dropdown className='!w-44 sm:!w-56' trigger={
            <button type='button' className='inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700'>
              <selectedSort.icon className='size-3.5' />
              <span>{selectedSort.label}</span>
              <ChevronDown className='size-3.5' />
            </button>
          }>
            {sorts.map((sort) => (
              <DropdownItem key={sort.value} onClick={() => setSelectedSort(sort)} icon={sort.icon}>
                {sort.label}
              </DropdownItem>
            ))}
          </Dropdown>
        </div>
        <FileList
          files={visibleFiles}
          loading={isLoading}
          emptyMessage={query ? 'No matching files.' : 'No files in this folder yet. Upload a file to get started.'}
          onPreview={setPreviewFile}
          onDownload={handleDownload}
          onShare={handleShare}
          onTrash={handleTrash}
          onRename={(file) => setRenameTarget({ id: file.id, name: file.name, type: 'file' })}
        />
      </section>

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      {renameTarget && (
        <RenameItemModal
          key={`${renameTarget.type}-${renameTarget.id}`}
          item={renameTarget}
          onClose={() => setRenameTarget(null)}
          onSave={handleRename}
          loading={isRenaming}
        />
      )}
      <NewFolderModal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} onCreate={handleCreateFolder} loading={isCreatingFolder} />
    </div>
  )
}

export default MyFiles
