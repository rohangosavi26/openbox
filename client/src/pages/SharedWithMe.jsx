import React, { useCallback, useEffect, useState } from 'react'
import { Download, Eye, File } from 'lucide-react'
import { useLocation, useOutletContext, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../config/api'
import FileList from '../components/ui/FileList'
import FilePreviewModal from '../components/ui/FilePreviewModal'
import { Button } from '../components/ui/Button'
import { copyShareLink, downloadFile as downloadStoredFile, formatBytes, formatDate } from '../utils/drive'

const SharedWithMe = () => {
  const { token } = useParams()
  const location = useLocation()
  const outletContext = useOutletContext()
  const locationKey = outletContext?.locationKey || location.key
  const markPageReady = outletContext?.markPageReady
  const [files, setFiles] = useState([])
  const [sharedFile, setSharedFile] = useState(null)
  const [previewFile, setPreviewFile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFoundToken, setNotFoundToken] = useState(null)
  const notFound = Boolean(token && token === notFoundToken)

  const loadFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      if (token) {
        const { data } = await api.get(`/api/shares/${token}`)
        setSharedFile(data.file)
        setNotFoundToken(null)
      } else {
        const { data } = await api.get('/api/drive/files/shared')
        setFiles(data.files)
      }
    } catch (error) {
      if (token && error.response?.status === 404) {
        setNotFoundToken(token)
      } else {
        toast.error(error.response?.data?.error || 'Unable to load shared files.')
      }
    } finally {
      setIsLoading(false)
      markPageReady?.(locationKey)
    }
  }, [locationKey, markPageReady, token])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  const download = async (file) => {
    try {
      const endpoint = token
        ? `/api/shares/${token}/download`
        : `/api/drive/files/${file.id}/download`
      await downloadStoredFile(endpoint, file.original_name || file.name)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to download the file.')
    }
  }

  const copyLink = async (file) => {
    try {
      await copyShareLink(file.share_token)
      toast.success('Share link copied.')
    } catch {
      toast.error(`Unable to copy. Share link: ${window.location.origin}/s/${file.share_token}`)
    }
  }

  const revokeLink = async (file) => {
    try {
      await api.delete(`/api/drive/files/${file.id}/share`)
      toast.success('Share link revoked.')
      await loadFiles()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to revoke the share link.')
    }
  }

  if (token) {
    if (isLoading) {
      return <div className='py-12 text-center text-sm text-slate-500'>Loading shared file...</div>
    }
    if (notFound || !sharedFile) {
      return (
        <div className='mx-auto mt-12 max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center'>
          <h1 className='text-xl font-semibold'>Share link unavailable</h1>
          <p className='mt-2 text-sm text-slate-500'>This link is invalid, expired, or the file is no longer shared.</p>
        </div>
      )
    }

    return (
      <div className='mx-auto mt-12 max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8'>
        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700'>
          <File className='size-7' />
        </div>
        <h1 className='mt-4 break-words text-xl font-semibold'>{sharedFile.name}</h1>
        <p className='mt-2 text-sm text-slate-500'>
          Shared by {sharedFile.owner_name} · {formatBytes(sharedFile.size)} · {formatDate(sharedFile.created_at)}
        </p>
        <div className='mt-6 flex flex-col justify-center gap-2 sm:flex-row'>
          <Button variant='secondary' icon={Eye} onClick={() => setPreviewFile(sharedFile)}>
            Preview file
          </Button>
          <Button icon={Download} onClick={() => download(sharedFile)}>
            Download file
          </Button>
        </div>
        <FilePreviewModal
          file={previewFile}
          endpoint={`/api/shares/${token}/download`}
          onClose={() => setPreviewFile(null)}
        />
      </div>
    )
  }

  return (
    <div className='space-y-5'>
      <header>
        <h1 className='text-2xl font-semibold'>Shared files</h1>
        <p className='text-sm text-slate-500'>Manage files you have shared using a download link.</p>
      </header>
      <FileList
        files={files}
        loading={isLoading}
        emptyMessage='You have not shared any files yet.'
        onPreview={setPreviewFile}
        onDownload={download}
        onCopyLink={copyLink}
        onRevokeShare={revokeLink}
      />
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  )
}

export default SharedWithMe
