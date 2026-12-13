import {
  ChevronDown,
  Clapperboard,
  FileArchive,
  FileText,
  FileTextIcon,
  FilmIcon,
  FolderClosed,
  FolderPlusIcon,
  ImageIcon,
  ImagesIcon,
  ListFilter,
  Music2,
} from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../config/api'
import { useApp } from '../context/AppContext'
import Card from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import FolderCard from '../components/ui/FolderCard'
import { Dropdown, DropdownItem } from '../components/ui/Dropdown'
import RecentFiles from '../components/ui/RecentFiles'
import NewFolderModal from '../components/ui/NewFolderModal'
import RenameItemModal from '../components/ui/RenameItemModal'
import UploadButton from '../components/ui/UploadButton'
import { downloadFile as downloadStoredFile, formatBytes, formatDate } from '../utils/drive'
import FilePreviewModal from '../components/ui/FilePreviewModal'

const fileTypes = [
  { label: 'All file types', icon: ListFilter },
  { label: 'Documents', icon: FileText },
  { label: 'Videos', icon: FilmIcon },
  { label: 'Images', icon: ImagesIcon },
  { label: 'Zip', icon: FileArchive },
]

const matchesFileType = (file, type) => {
  if (type === 'All file types') return true
  const extension = file.name?.split('.').pop()?.toLowerCase()
  if (type === 'Zip') return extension === 'zip'
  if (type === 'Images') return file.mime_type?.startsWith('image/')
  if (type === 'Videos') return file.mime_type?.startsWith('video/')
  if (type === 'Documents') {
    return file.mime_type?.startsWith('text/') || file.mime_type?.startsWith('application/')
  }
  return true
}

const Dashboard = () => {
  const { folderId } = useParams()
  const { locationKey, markPageReady } = useOutletContext()
  const navigate = useNavigate()
  const { user } = useApp()
  const [activeTab, setActiveTab] = useState('all')
  const [selectedType, setSelectedType] = useState(fileTypes[0])
  const [folders, setFolders] = useState([])
  const [files, setFiles] = useState([])
  const [summary, setSummary] = useState(null)
  const [currentFolder, setCurrentFolder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false)
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [renameTarget, setRenameTarget] = useState(null)
  const [isRenaming, setIsRenaming] = useState(false)

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    try {
      const folderParams = folderId ? { parentId: folderId } : {}
      const fileParams = folderId ? { folderId } : {}
      const requests = [
        api.get('/api/drive/folders', { params: folderParams }),
        api.get(folderId ? '/api/drive/files' : '/api/drive/files/recent', {
          params: folderId ? fileParams : { limit: 8 },
        }),
        api.get('/api/drive/summary'),
      ]
      if (folderId) requests.push(api.get(`/api/drive/folders/${folderId}`))

      const results = await Promise.all(requests)
      setFolders(results[0].data.folders)
      setFiles(results[1].data.files)
      setSummary(results[2].data.summary)
      setCurrentFolder(folderId ? results[3].data.folder : null)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to load your dashboard.')
    } finally {
      setIsLoading(false)
      markPageReady(locationKey)
    }
  }, [folderId, locationKey, markPageReady])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleCreateFolder = async (name) => {
    setIsCreatingFolder(true)
    try {
      await api.post('/api/drive/folders', { name, parentId: folderId || null })
      toast.success('Folder created.')
      setIsFolderModalOpen(false)
      await loadDashboard()
      return true
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to create the folder.')
      return false
    } finally {
      setIsCreatingFolder(false)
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

  const handleRenameFolder = async (name) => {
    if (!renameTarget) return false
    setIsRenaming(true)
    try {
      await api.patch(`/api/drive/folders/${renameTarget.id}`, { name })
      toast.success('Folder renamed.')
      setRenameTarget(null)
      await loadDashboard()
      return true
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to rename the folder.')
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
      await loadDashboard()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to delete the folder.')
    }
  }

  const displayedFiles = files
    .filter((file) => activeTab !== 'shared' || file.share_token)
    .filter((file) => matchesFileType(file, selectedType.label))

  const storageUsed = Number(summary?.storage_used ?? user?.storage_used ?? 0)
  const storageLimit = Number(summary?.storage_limit ?? user?.storage_limit ?? 1073741824)
  const storagePercent = storageLimit > 0 ? Math.min(100, Math.round((storageUsed / storageLimit) * 100)) : 0

  return (
    <div className='space-y-5'>
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div className='min-w-0 flex flex-col gap-1'>
          <h1 className='text-xl font-semibold sm:text-2xl md:text-3xl'>
            {currentFolder?.name || 'Everything in its place.'}
          </h1>
          <p className='text-sm text-slate-500'>
            {currentFolder ? 'Files and folders in this folder.' : `Good to see you, ${user?.name || 'there'}. Your files, all in one place.`}
          </p>
        </div>
        <div className='grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto'>
          <button type='button' onClick={() => setIsFolderModalOpen(true)} className='inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'>
            <FolderPlusIcon className='size-4' />
            New Folder
          </button>
          <UploadButton folderId={folderId} onUploaded={loadDashboard} className='w-full sm:w-auto' />
        </div>
      </div>

      {folderId && currentFolder && (
        <button type='button' onClick={() => navigate(currentFolder.parent_id ? `/dashboard/${currentFolder.parent_id}` : '/dashboard')} className='text-sm font-medium text-brand-700 hover:underline'>
          ← Back to {currentFolder.parent_id ? 'parent folder' : 'Overview'}
        </button>
      )}

      <section className='w-full space-y-3 rounded-lg border border-slate-200 p-4 sm:p-5'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-sm font-semibold'>Your storage</span>
          <Link to='/myfiles' className='shrink-0 text-xs font-semibold text-brand-600'>Manage files</Link>
        </div>
        <div className='flex items-baseline gap-1'>
          <span className='text-2xl font-semibold'>{formatBytes(storageUsed)}</span>
          <span className='text-xs text-slate-400'>of {formatBytes(storageLimit)} used</span>
        </div>
        <ProgressBar progress={storagePercent} />
        <p className='text-xs text-slate-400'>{storagePercent}% of your storage is used</p>
      </section>

      <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
        <Card title='Documents' icon={FileTextIcon} data={summary?.document_count || 0} sizeLabel={formatBytes(summary?.document_size)} iconClassName='bg-brand-100 text-brand-700' />
        <Card title='Images' icon={ImageIcon} data={summary?.image_count || 0} sizeLabel={formatBytes(summary?.image_size)} iconClassName='bg-emerald-100 text-emerald-700' />
        <Card title='Videos' icon={Clapperboard} data={summary?.video_count || 0} sizeLabel={formatBytes(summary?.video_size)} iconClassName='bg-cyan-100 text-blue-700' />
        <Card title='Audio' icon={Music2} data={summary?.audio_count || 0} sizeLabel={formatBytes(summary?.audio_size)} iconClassName='bg-rose-100 text-rose-700' />
      </div>

      <div className='mt-5 flex items-center justify-between gap-3'>
        <div>
          <h2 className='text-xl font-semibold'>{folderId ? 'Folders' : 'Your folders'}</h2>
          <p className='text-sm text-slate-500'>Open a folder to view its contents.</p>
        </div>
        {!folderId && <Link to='/myfiles' className='hidden text-xs font-semibold text-brand-500 sm:block'>View all</Link>}
      </div>

      {isLoading ? (
        <div className='py-6 text-sm text-slate-500'>Loading folders...</div>
      ) : folders.length ? (
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
          {folders.map((folder) => (
            <FolderCard
              key={folder.id}
              name={folder.name}
              icon={FolderClosed}
              data={folder.file_count}
              day={formatDate(folder.updated_at)}
              className='text-brand-500'
              fillColor='#E5E1FB'
              onClick={() => navigate(`/dashboard/${folder.id}`)}
              onDownload={() => handleDownloadFolder(folder)}
              onRename={() => setRenameTarget({ id: folder.id, name: folder.name, type: 'folder' })}
              onDelete={() => handleDeleteFolder(folder)}
            />
          ))}
        </div>
      ) : (
        <div className='rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500'>No folders here yet.</div>
      )}

      <div className='mt-6 flex items-end justify-between gap-3'>
        <div>
          <h2 className='text-xl font-semibold'>{folderId ? 'Files' : 'Recent files'}</h2>
          <div className='mt-1 flex gap-3 text-xs'>
            <button type='button' onClick={() => setActiveTab('all')} className={`border-b-2 p-1 ${activeTab === 'all' ? 'border-brand-500 text-brand-500' : 'border-transparent text-slate-500'}`}>All files</button>
            <button type='button' onClick={() => setActiveTab('shared')} className={`border-b-2 p-1 ${activeTab === 'shared' ? 'border-brand-500 text-brand-500' : 'border-transparent text-slate-500'}`}>Shared</button>
          </div>
        </div>
        <Dropdown trigger={
          <button type='button' className='inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700'>
            <selectedType.icon className='size-3.5' />
            <span>{selectedType.label}</span>
            <ChevronDown className='size-3.5' />
          </button>
        }>
          {fileTypes.map(({ label, icon: Icon }) => (
            <DropdownItem key={label} onClick={() => setSelectedType({ label, icon: Icon })} icon={Icon}>
              {label}
            </DropdownItem>
          ))}
        </Dropdown>
      </div>

      <RecentFiles
        files={displayedFiles}
        loading={isLoading}
        onFileClick={setPreviewFile}
      />

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      {renameTarget && (
        <RenameItemModal
          key={renameTarget.id}
          item={renameTarget}
          onClose={() => setRenameTarget(null)}
          onSave={handleRenameFolder}
          loading={isRenaming}
        />
      )}
      <NewFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        onCreate={handleCreateFolder}
        loading={isCreatingFolder}
      />
    </div>
  )
}

export default Dashboard
