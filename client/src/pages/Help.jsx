import React, { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ChevronDown, Clock3, FileText, HardDrive, Headset, Search, ShieldCheck, Users, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useOutletContext } from 'react-router-dom'
import api from '../config/api'
import { Button } from '../components/ui/Button'
import { formatDate } from '../utils/drive'

const articles = [
  {
    title: 'Getting started',
    description: 'Upload your first files and organize them into folders.',
    icon: FileText,
    style: 'bg-violet-100 text-violet-700',
  },
  {
    title: 'Sharing & permissions',
    description: 'Create a download link and manage shared files.',
    icon: Users,
    style: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Storage & plans',
    description: 'Check your storage usage and upload limits.',
    icon: HardDrive,
    style: 'bg-orange-100 text-orange-700',
  },
  {
    title: 'Account & security',
    description: 'Update your profile and protect your account.',
    icon: ShieldCheck,
    style: 'bg-emerald-100 text-emerald-700',
  },
]

const faqs = [
  {
    category: 'Getting started',
    question: 'How do I upload and organize files?',
    answer: 'Open My Files or the Dashboard, choose Upload, or create a folder with New Folder. You can open folders to organize files inside them.',
  },
  {
    category: 'Sharing & permissions',
    question: 'How do I share a file?',
    answer: 'Open My Files and choose Share next to a file. Openbox creates a link that you can copy and send. Anyone with that link can download the file, so share it carefully.',
  },
  {
    category: 'Sharing & permissions',
    question: 'Can I revoke a shared link?',
    answer: 'Yes. Open Shared Files and choose Revoke link. The existing link will no longer provide access.',
  },
  {
    category: 'Storage & plans',
    question: 'What happens when my storage is full?',
    answer: 'New uploads are paused when you reach your storage limit. Delete files you no longer need or contact support if you need more space.',
  },
  {
    category: 'Storage & plans',
    question: 'How large can a single upload be?',
    answer: 'The current default upload limit is 100 MB per file. Your account also has a total storage quota shown on the Dashboard and Settings page.',
  },
  {
    category: 'Getting started',
    question: 'Can I restore a deleted file?',
    answer: 'Files moved to Trash can be restored until they are permanently deleted. Open Trash and choose Restore.',
  },
  {
    category: 'Account & security',
    question: 'How do I change my password?',
    answer: 'Open Settings, select Security, enter your current password and a new password, then choose Update password.',
  },
]

const Help = () => {
  const { locationKey, markPageReady } = useOutletContext()
  const [query, setQuery] = useState('')
  const [requests, setRequests] = useState([])
  const [status, setStatus] = useState('checking')
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({ category: 'account', subject: '', message: '' })

  useEffect(() => {
    let cancelled = false
    const loadSupportData = async () => {
      const [requestsResult, statusResult] = await Promise.allSettled([
        api.get('/api/support/requests'),
        api.get('/api/support/status'),
      ])
      if (cancelled) return

      if (requestsResult.status === 'fulfilled') {
        setRequests(requestsResult.value.data.requests)
      } else {
        toast.error(requestsResult.reason.response?.data?.error || 'Unable to load support requests.')
      }

      setStatus(statusResult.status === 'fulfilled' ? statusResult.value.data.status : 'degraded')
      markPageReady(locationKey)
    }

    loadSupportData()
    return () => {
      cancelled = true
    }
  }, [locationKey, markPageReady])

  const filteredFaqs = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return faqs
    return faqs.filter(({ category, question, answer }) =>
      `${category} ${question} ${answer}`.toLowerCase().includes(search)
    )
  }, [query])

  const submitRequest = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const { data } = await api.post('/api/support/requests', form)
      setRequests((current) => [data.request, ...current].slice(0, 20))
      setForm({ category: 'account', subject: '', message: '' })
      setIsContactOpen(false)
      toast.success(`Support request submitted. Reference: ${data.request.id.slice(0, 8).toUpperCase()}`)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to submit your support request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const systemOperational = status === 'operational'

  return (
    <div className='space-y-5'>
      <header>
        <h1 className='text-2xl font-semibold sm:text-3xl'>How can we help?</h1>
        <p className='text-sm text-slate-500'>Browse quick answers or send a request to support.</p>
      </header>

      <label className='relative block max-w-xl'>
        <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400' />
        <input
          type='search'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder='Search help articles'
          aria-label='Search help articles'
          className='w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
        />
      </label>

      <section aria-label='Help topics' className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
        {articles.map(({ title, description, icon: Icon, style }, index) => (
          <button
            key={title}
            type='button'
            onClick={() => setQuery(title)}
            className={`rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-brand-200 hover:shadow-sm ${index === 3 ? 'xl:col-span-3' : ''}`}
          >
            <span className={`mb-3 inline-flex size-8 items-center justify-center rounded-lg ${style}`}>
              <Icon className='size-4' />
            </span>
            <span className='block text-sm font-semibold text-slate-800'>{title}</span>
            <span className='mt-1 block text-xs text-slate-500'>{description}</span>
          </button>
        ))}
      </section>

      <div className='grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_250px]'>
        <section className='rounded-2xl border border-slate-200 bg-white p-4 sm:p-5'>
          <h2 className='font-semibold'>Popular questions</h2>
          <div className='mt-3 divide-y divide-slate-100'>
            {filteredFaqs.length ? filteredFaqs.map(({ category, question, answer }) => (
              <details key={question} className='group py-3'>
                <summary className='flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-slate-800'>
                  <span>{question}</span>
                  <ChevronDown className='size-4 shrink-0 text-slate-400 transition group-open:rotate-180' />
                </summary>
                <p className='mt-2 pr-6 text-xs leading-5 text-slate-500'>{answer}</p>
                <p className='mt-2 text-xs font-medium uppercase tracking-wide text-brand-700'>{category}</p>
              </details>
            )) : (
              <p className='py-8 text-center text-sm text-slate-500'>No articles match that search. Send us a support request for help.</p>
            )}
          </div>
        </section>

        <aside className='space-y-3'>
          <section className='rounded-2xl border border-brand-100 bg-brand-50 p-4'>
            <Headset className='size-5 text-brand-700' />
            <h2 className='mt-3 text-sm font-semibold'>Still stuck?</h2>
            <p className='mt-1 text-xs leading-5 text-slate-600'>Create a support request and track its status here.</p>
            <Button className='mt-4 w-full' onClick={() => setIsContactOpen(true)}>
              Contact support
            </Button>
            <div className='mt-3 flex items-center gap-2 text-xs text-slate-500'>
              {systemOperational ? (
                <CheckCircle2 className='size-3.5 text-emerald-600' />
              ) : (
                <Clock3 className='size-3.5 text-amber-600' />
              )}
              {status === 'checking' ? 'Checking service status...' : systemOperational ? 'API and database operational' : 'Service status unavailable'}
            </div>
          </section>

          <section className='rounded-2xl border border-slate-200 bg-white p-4'>
            <h2 className='text-sm font-semibold'>Your support requests</h2>
            {requests.length ? (
              <ul className='mt-2 space-y-3'>
                {requests.slice(0, 5).map((request) => (
                  <li key={request.id} className='border-t border-slate-100 pt-2'>
                    <p className='line-clamp-2 text-xs font-medium text-slate-700'>{request.subject}</p>
                    <p className='mt-1 flex items-center justify-between gap-2 text-xs text-slate-500'>
                      <span className='capitalize'>{request.status}</span>
                      <span>{formatDate(request.created_at)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='mt-2 text-xs text-slate-500'>Submitted requests will appear here.</p>
            )}
          </section>
        </aside>
      </div>

      {isContactOpen && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4'
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) setIsContactOpen(false)
          }}
        >
          <section
            role='dialog'
            aria-modal='true'
            aria-labelledby='support-form-title'
            className='w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6'
          >
            <div className='mb-5 flex items-start justify-between gap-4'>
              <div>
                <h2 id='support-form-title' className='font-semibold'>Contact support</h2>
                <p className='mt-1 text-xs text-slate-500'>Your message is saved as a support request.</p>
              </div>
              <button
                type='button'
                aria-label='Close support form'
                disabled={isSubmitting}
                onClick={() => setIsContactOpen(false)}
                className='rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50'
              >
                <X className='size-4' />
              </button>
            </div>
            <form onSubmit={submitRequest} className='space-y-4'>
              <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                Topic
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className='w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                >
                  <option value='account'>Account & security</option>
                  <option value='files'>Files & storage</option>
                  <option value='sharing'>Sharing</option>
                  <option value='billing'>Plan & billing</option>
                  <option value='other'>Other</option>
                </select>
              </label>
              <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                Subject
                <input
                  required
                  minLength={3}
                  maxLength={160}
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                />
              </label>
              <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                How can we help?
                <textarea
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  className='w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                />
              </label>
              <div className='flex justify-end gap-2'>
                <Button variant='secondary' disabled={isSubmitting} onClick={() => setIsContactOpen(false)}>
                  Cancel
                </Button>
                <Button type='submit' isLoading={isSubmitting}>Submit request</Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default Help
