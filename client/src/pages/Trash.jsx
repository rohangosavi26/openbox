import React, { useCallback, useEffect, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../config/api'
import { useApp } from '../context/AppContext'
import FileList from '../components/ui/FileList'
import FilePreviewModal from '../components/ui/FilePreviewModal'

const Trash = () => {
  const location = useLocation()
  const outletContext = useOutletContext()
  const locationKey = outletContext?.locationKey || location.key
  const markPageReady = outletContext?.markPageReady
  const { refreshUser } = useApp()
  const [files, setFiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [previewFile, setPreviewFile] = useState(null)

  const loadTrash = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await api.get('/api/drive/files/trash')
      setFiles(data.files)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to load trash.')
    } finally {
      setIsLoading(false)
      markPageReady?.(locationKey)
    }
  }, [locationKey, markPageReady])

  useEffect(() => {
    loadTrash()
  }, [loadTrash])

  const restoreFile = async (file) => {
    try {
      await api.post(`/api/drive/files/${file.id}/restore`)
      toast.success('File restored.')
      await loadTrash()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to restore the file.')
    }
  }

  const deleteFile = async (file) => {
    if (!window.confirm(`Permanently delete "${file.name}"? This cannot be undone.`)) return

    try {
      await api.delete(`/api/drive/files/${file.id}/permanent`)
      toast.success('File permanently deleted.')
      await refreshUser()
      await loadTrash()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to permanently delete the file.')
    }
  }

  return (
    <div className='space-y-5'>
      <header>
        <h1 className='text-2xl font-semibold'>Trash</h1>
        <p className='text-sm text-slate-500'>Restore files or permanently delete them.</p>
      </header>
      <FileList
        files={files}
        loading={isLoading}
        emptyMessage='Trash is empty.'
        onPreview={setPreviewFile}
        onRestore={restoreFile}
        onDelete={deleteFile}
      />
      <FilePreviewModal
        file={previewFile}
        endpoint={previewFile ? `/api/drive/files/${previewFile.id}/download?includeTrashed=true` : undefined}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  )
}

export default Trash
