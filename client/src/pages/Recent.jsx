import React, { useCallback, useEffect, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../config/api'
import FileList from '../components/ui/FileList'
import FilePreviewModal from '../components/ui/FilePreviewModal'
import { copyShareLink, downloadFile as downloadStoredFile } from '../utils/drive'

const Recent = () => {
  const location = useLocation()
  const outletContext = useOutletContext()
  const locationKey = outletContext?.locationKey || location.key
  const markPageReady = outletContext?.markPageReady
  const [files, setFiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [previewFile, setPreviewFile] = useState(null)

  const loadRecent = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await api.get('/api/drive/files/recent', { params: { limit: 50 } })
      setFiles(data.files)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to load recent files.')
    } finally {
      setIsLoading(false)
      markPageReady?.(locationKey)
    }
  }, [locationKey, markPageReady])

  useEffect(() => {
    loadRecent()
  }, [loadRecent])

  const download = async (file) => {
    try {
      await downloadStoredFile(`/api/drive/files/${file.id}/download`, file.original_name || file.name)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to download the file.')
    }
  }

  const share = async (file) => {
    try {
      const token = file.share_token || (await api.post(`/api/drive/files/${file.id}/share`)).data.token
      try {
        await copyShareLink(token)
        toast.success('Share link copied.')
      } catch {
        toast.error(`Unable to copy. Share link: ${window.location.origin}/s/${token}`)
      }
      if (!file.share_token) await loadRecent()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to share the file.')
    }
  }

  const trash = async (file) => {
    try {
      await api.delete(`/api/drive/files/${file.id}`)
      toast.success('File moved to trash.')
      await loadRecent()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to move the file to trash.')
    }
  }

  return (
    <div className='space-y-5'>
      <header>
        <h1 className='text-2xl font-semibold'>Recent files</h1>
        <p className='text-sm text-slate-500'>The files you have recently added or updated.</p>
      </header>
      <FileList
        files={files}
        loading={isLoading}
        emptyMessage='No recent files yet.'
        onPreview={setPreviewFile}
        onDownload={download}
        onShare={share}
        onTrash={trash}
      />
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  )
}

export default Recent
