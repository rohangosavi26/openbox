import React, { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock3,
  FileImage,
  FileText,
  FolderClosed,
  HardDrive,
  Image,
  Link2,
  Menu,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const currentYear = new Date().getFullYear()

const featureTabs = [
  {
    id: 'organize',
    label: 'Organize',
    icon: FolderClosed,
    eyebrow: 'A place for everything',
    title: 'Make room for a little more focus.',
    description: 'Bring your files and folders together in one calm workspace. Create nested folders, see what is recent, and keep your projects easy to navigate.',
    benefits: ['Nested folders that make sense', 'Recent files right on your dashboard', 'A clear view of your storage'],
  },
  {
    id: 'share',
    label: 'Share',
    icon: Users,
    eyebrow: 'Share on your terms',
    title: 'Send the right file, simply.',
    description: 'Create a share link for a file when it is ready to leave your workspace. Copy it in a click, and revoke access when you are done.',
    benefits: ['Shareable links for individual files', 'Copy links without leaving your workspace', 'Revoke a link whenever you need'],
  },
  {
    id: 'preview',
    label: 'Preview',
    icon: Image,
    eyebrow: 'Take a quick look',
    title: 'Know what you are opening.',
    description: 'Preview images, PDFs, text, audio, and video right inside Openbox. Find the file you need without a round trip to another app.',
    benefits: ['In-browser previews for common formats', 'A quick look before you download', 'One consistent place for your files'],
  },
  {
    id: 'recover',
    label: 'Find & recover',
    icon: RotateCcw,
    eyebrow: 'A little peace of mind',
    title: 'Search, restore, carry on.',
    description: 'Search by file or folder name, and use Trash to restore a file you still need or remove it permanently when you are sure.',
    benefits: ['Search across file and folder names', 'Restore items from Trash', 'Permanently delete when you choose'],
  },
]

const featureFiles = [
  { name: 'Project brief.pdf', meta: 'PDF · 2.4 MB', icon: FileText, color: 'bg-rose-50 text-rose-600' },
  { name: 'Moodboard.png', meta: 'PNG · 4.8 MB', icon: FileImage, color: 'bg-amber-50 text-amber-600' },
  { name: 'Launch assets', meta: 'Folder · 12 items', icon: FolderClosed, color: 'bg-violet-50 text-violet-600' },
]

const FeaturePreview = ({ activeFeature }) => {
  if (activeFeature === 'share') {
    return (
      <div className='mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-violet-950/5 sm:p-6'>
        <div className='flex items-start gap-3'>
          <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600'>
            <FileText className='size-5' />
          </span>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-semibold text-slate-900'>Project brief.pdf</p>
            <p className='mt-1 text-xs text-slate-500'>Choose how to share this file</p>
          </div>
          <span aria-hidden='true' className='rounded-lg p-1.5 text-slate-400'>
            <X className='size-4' />
          </span>
        </div>
        <div className='mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3'>
          <p className='text-xs font-medium text-slate-600'>Anyone with the link</p>
          <div className='mt-2 flex min-w-0 items-center gap-2'>
            <span className='min-w-0 flex-1 truncate text-xs text-slate-500'>openbox.app/s/brief-8k2m</span>
            <span className='inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-xs font-semibold text-violet-700 shadow-sm ring-1 ring-slate-200'>
              <Link2 className='size-3.5' />
              Copy link
            </span>
          </div>
        </div>
        <div className='mt-4 flex items-center justify-between gap-3'>
          <span className='inline-flex items-center gap-2 text-xs text-slate-500'>
            <span className='size-2 rounded-full bg-emerald-500' />
            Link is active
          </span>
          <span className='text-xs font-medium text-slate-400'>Revoke any time</span>
        </div>
      </div>
    )
  }

  if (activeFeature === 'preview') {
    return (
      <div className='mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-violet-950/5'>
        <div className='flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3'>
          <div className='flex min-w-0 items-center gap-2'>
            <FileText className='size-4 shrink-0 text-rose-500' />
            <span className='truncate text-xs font-medium text-slate-700'>Project brief.pdf</span>
          </div>
          <span className='shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-500'>Preview</span>
        </div>
        <div className='bg-slate-100 p-4 sm:p-6'>
          <div className='mx-auto max-w-[16rem] rounded-lg bg-white p-5 shadow-sm sm:p-6'>
            <div className='h-2 w-14 rounded-full bg-violet-200' />
            <div className='mt-4 h-3 w-4/5 rounded bg-slate-200' />
            <div className='mt-2 h-2 w-full rounded bg-slate-100' />
            <div className='mt-1.5 h-2 w-11/12 rounded bg-slate-100' />
            <div className='mt-1.5 h-2 w-3/4 rounded bg-slate-100' />
            <div className='mt-5 grid grid-cols-3 gap-2'>
              <div className='h-12 rounded-md bg-violet-50' />
              <div className='h-12 rounded-md bg-amber-50' />
              <div className='h-12 rounded-md bg-emerald-50' />
            </div>
            <div className='mt-5 h-2 w-full rounded bg-slate-100' />
            <div className='mt-1.5 h-2 w-4/5 rounded bg-slate-100' />
          </div>
        </div>
      </div>
    )
  }

  if (activeFeature === 'recover') {
    return (
      <div className='mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-violet-950/5 sm:p-5'>
        <div className='flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5'>
          <Search className='size-4 shrink-0 text-slate-400' />
          <span className='min-w-0 flex-1 truncate text-xs text-slate-500'>Search your files</span>
          <span className='shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400'>⌘ K</span>
        </div>
        <div className='mt-4 flex items-center justify-between gap-2'>
          <p className='text-sm font-semibold text-slate-800'>Recently deleted</p>
          <span className='rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700'>Trash</span>
        </div>
        <div className='mt-3 divide-y divide-slate-100'>
          {featureFiles.slice(0, 2).map(({ name, meta, icon: Icon, color }) => (
            <div key={name} className='flex min-w-0 items-center gap-3 py-3'>
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <Icon className='size-4' />
              </span>
              <div className='min-w-0 flex-1'>
                <p className='truncate text-xs font-medium text-slate-700'>{name}</p>
                <p className='mt-0.5 truncate text-[11px] text-slate-400'>{meta} · Deleted yesterday</p>
              </div>
              <span className='inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-violet-700'>
                <RotateCcw className='size-3.5' />
                Restore
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className='mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-violet-950/5'>
      <div className='flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='flex size-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700'>
            <FolderClosed className='size-4' />
          </span>
          <span className='truncate text-xs font-semibold text-slate-800'>My workspace</span>
        </div>
        <span className='shrink-0 text-[11px] text-slate-400'>3 items</span>
      </div>
      <div className='p-2.5 sm:p-3'>
        {featureFiles.map(({ name, meta, icon: Icon, color }) => (
          <div key={name} className='flex min-w-0 items-center gap-3 rounded-xl px-2 py-3 hover:bg-slate-50'>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
              <Icon className='size-4' />
            </span>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-xs font-medium text-slate-700'>{name}</p>
              <p className='mt-0.5 truncate text-[11px] text-slate-400'>{meta}</p>
            </div>
            <span className='shrink-0 text-[11px] text-slate-400'>Just now</span>
          </div>
        ))}
      </div>
      <div className='mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl bg-violet-50/80 px-3 py-3'>
        <div className='flex min-w-0 items-center gap-2'>
          <HardDrive className='size-4 shrink-0 text-violet-700' />
          <span className='truncate text-xs font-medium text-slate-700'>Storage used</span>
        </div>
        <span className='shrink-0 text-xs font-semibold text-violet-700'>248 MB / 1 GB</span>
      </div>
    </div>
  )
}

const Landing = () => {
  const [activeFeature, setActiveFeature] = useState('organize')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const featureTabRefs = useRef([])
  const { isAuthenticated } = useApp()
  const primaryHref = isAuthenticated ? '/dashboard' : '/register'
  const primaryLabel = isAuthenticated ? 'Go to your workspace' : 'Get started for free'

  const closeMenu = () => setIsMenuOpen(false)
  const handleFeatureTabKeyDown = (event, index) => {
    let nextIndex
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % featureTabs.length
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + featureTabs.length) % featureTabs.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = featureTabs.length - 1

    if (nextIndex !== undefined) {
      event.preventDefault()
      setActiveFeature(featureTabs[nextIndex].id)
      featureTabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <main id='top' className='min-h-screen overflow-hidden bg-white text-slate-900'>
      <header className='sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
          <Link to='/' onClick={closeMenu} className='flex shrink-0 items-center gap-2.5' aria-label='Openbox home'>
            <img src='/logo.svg' alt='' className='size-8 rounded-lg' />
            <span className='text-lg font-bold tracking-tight text-slate-900'>openbox</span>
          </Link>

          <nav aria-label='Main navigation' className='hidden items-center gap-8 md:flex'>
            <a href='#features' className='text-sm font-medium text-slate-600 transition hover:text-violet-700'>Features</a>
            <a href='#how-it-works' className='text-sm font-medium text-slate-600 transition hover:text-violet-700'>How it works</a>
            <a href='#about' className='text-sm font-medium text-slate-600 transition hover:text-violet-700'>About</a>
          </nav>

          <div className='hidden items-center gap-3 md:flex'>
            {!isAuthenticated && (
              <Link to='/login' className='rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100'>
                Sign in
              </Link>
            )}
            <Link to={primaryHref} className='inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2'>
              {isAuthenticated ? 'Open workspace' : 'Get started'}
              <ArrowRight className='size-4' />
            </Link>
          </div>

          <button
            type='button'
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
            className='inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden'
          >
            {isMenuOpen ? <X className='size-5' /> : <Menu className='size-5' />}
          </button>
        </div>

        {isMenuOpen && (
          <nav aria-label='Mobile navigation' className='border-t border-slate-100 bg-white px-4 py-3 md:hidden'>
            <div className='mx-auto flex max-w-7xl flex-col gap-1'>
              <a href='#features' onClick={closeMenu} className='rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50'>Features</a>
              <a href='#how-it-works' onClick={closeMenu} className='rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50'>How it works</a>
              <a href='#about' onClick={closeMenu} className='rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50'>About Openbox</a>
              <div className='mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3'>
                {!isAuthenticated && (
                  <Link to='/login' onClick={closeMenu} className='inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700'>
                    Sign in
                  </Link>
                )}
                <Link to={primaryHref} onClick={closeMenu} className={`${isAuthenticated ? 'col-span-2' : ''} inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-3 py-2.5 text-sm font-semibold text-white`}>
                  {isAuthenticated ? 'Open workspace' : 'Get started free'}
                  <ArrowRight className='size-4' />
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <section className='relative isolate scroll-mt-20 bg-[#faf9ff]'>
        <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 overflow-hidden'>
          <div className='absolute -right-36 -top-32 size-[28rem] rounded-full bg-violet-200/30 blur-3xl' />
          <div className='absolute -bottom-48 left-[-10rem] size-[28rem] rounded-full bg-indigo-100/60 blur-3xl' />
        </div>
        <div className='mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:px-8 lg:py-24'>
          <div className='mx-auto max-w-2xl text-center lg:mx-0 lg:text-left'>
            <div className='inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-800 shadow-sm'>
              <Sparkles className='size-3.5' />
              A calmer home for your files
            </div>
            <h1 className='mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.65rem]'>
              Your files, in a place that <span className='text-violet-700'>feels like yours.</span>
            </h1>
            <p className='mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg lg:mx-0'>
              Keep projects together, find what you need, and share files when they are ready. Less hunting through folders. More room to get things done.
            </p>
            <div className='mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start'>
              <Link to={primaryHref} className='inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-700/20 transition hover:-translate-y-0.5 hover:bg-violet-800 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2'>
                {primaryLabel}
                <ArrowRight className='size-4' />
              </Link>
              <a href='#features' className='inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50/70'>
                Take a quick tour
                <ArrowDown className='size-4' />
              </a>
            </div>
            <div className='mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500 lg:justify-start'>
              <span className='inline-flex items-center gap-1.5'><Check className='size-3.5 text-emerald-600' />1 GB included</span>
              <span className='hidden size-1 rounded-full bg-slate-300 sm:block' />
              <span>Free to get started</span>
              <span className='hidden size-1 rounded-full bg-slate-300 sm:block' />
              <span>Works on any screen</span>
            </div>
          </div>

          <div className='relative mx-auto w-full max-w-xl lg:ml-auto'>
            <div aria-hidden='true' className='absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-violet-200/60 via-indigo-100/50 to-white blur-2xl sm:-inset-7' />
            <div className='rounded-[1.6rem] border border-white/80 bg-white/70 p-2.5 shadow-2xl shadow-violet-950/10 backdrop-blur sm:rounded-[2rem] sm:p-4'>
              <div className='overflow-hidden rounded-[1.2rem] border border-slate-200 bg-white sm:rounded-2xl'>
                <div className='flex items-center gap-2 border-b border-slate-100 px-3 py-3 sm:px-4'>
                  <div className='flex shrink-0 items-center gap-1.5' aria-hidden='true'>
                    <span className='size-2 rounded-full bg-rose-300' />
                    <span className='size-2 rounded-full bg-amber-300' />
                    <span className='size-2 rounded-full bg-emerald-300' />
                  </div>
                  <div className='mx-auto flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500 sm:px-3'>
                    <FolderClosed className='size-3.5 shrink-0 text-violet-600' />
                    <span className='truncate'>My workspace</span>
                  </div>
                  <span className='size-7 shrink-0 rounded-full bg-violet-100' />
                </div>
                <div className='grid min-w-0 grid-cols-1 min-[420px]:grid-cols-[minmax(0,1fr)_8.5rem] sm:grid-cols-[minmax(0,1fr)_10rem]'>
                  <div className='min-w-0 p-3 sm:p-5'>
                    <div className='flex items-center justify-between gap-2'>
                      <div className='min-w-0'>
                        <p className='text-[11px] font-medium text-slate-400'>MONDAY, MAY 20</p>
                        <h2 className='mt-1 truncate text-sm font-semibold text-slate-900 sm:text-base'>Good morning, Alex</h2>
                      </div>
                      <span className='inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-700 px-2 py-2 text-[10px] font-semibold text-white sm:px-2.5 sm:text-xs'>
                        <Upload className='size-3.5' />
                        Upload
                      </span>
                    </div>
                    <div className='mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3'>
                      <div className='rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 sm:p-3'>
                        <span className='flex size-7 items-center justify-center rounded-lg bg-violet-100 text-violet-700'><FileText className='size-3.5' /></span>
                        <p className='mt-2 text-sm font-semibold text-slate-800'>24</p>
                        <p className='text-[10px] text-slate-500 sm:text-[11px]'>Documents</p>
                      </div>
                      <div className='rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 sm:p-3'>
                        <span className='flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700'><Image className='size-3.5' /></span>
                        <p className='mt-2 text-sm font-semibold text-slate-800'>18</p>
                        <p className='text-[10px] text-slate-500 sm:text-[11px]'>Images</p>
                      </div>
                    </div>
                    <div className='mt-4 sm:mt-5'>
                      <div className='flex items-center justify-between gap-2'>
                        <p className='text-xs font-semibold text-slate-800'>Recent files</p>
                        <span className='text-[10px] font-medium text-violet-700'>View all</span>
                      </div>
                      <div className='mt-2 divide-y divide-slate-100'>
                        {featureFiles.slice(0, 2).map(({ name, meta, icon: Icon, color }) => (
                          <div key={name} className='flex min-w-0 items-center gap-2 py-2'>
                            <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${color}`}><Icon className='size-3.5' /></span>
                            <div className='min-w-0 flex-1'>
                              <p className='truncate text-[10px] font-medium text-slate-700 sm:text-[11px]'>{name}</p>
                              <p className='truncate text-[9px] text-slate-400 sm:text-[10px]'>{meta}</p>
                            </div>
                            <span className='hidden shrink-0 text-[10px] text-slate-400 min-[380px]:inline'>Just now</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <aside className='hidden border-l border-slate-100 bg-slate-50/70 p-2.5 min-[420px]:block sm:p-4'>
                    <p className='text-[10px] font-semibold text-slate-700 sm:text-xs'>Your storage</p>
                    <p className='mt-2 text-xs font-semibold text-slate-900 sm:text-sm'>248 MB <span className='font-normal text-slate-400'>/ 1 GB</span></p>
                    <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200'>
                      <div className='h-full w-1/4 rounded-full bg-violet-600' />
                    </div>
                    <div className='mt-5 hidden space-y-3 sm:block'>
                      <p className='text-[10px] font-semibold text-slate-500'>QUICK ACCESS</p>
                      <div className='flex items-center gap-2 text-[11px] text-slate-600'><Clock3 className='size-3.5 text-violet-600' /> Recent</div>
                      <div className='flex items-center gap-2 text-[11px] text-slate-600'><Users className='size-3.5 text-violet-600' /> Shared</div>
                    </div>
                    <div className='mt-5 hidden rounded-xl border border-violet-100 bg-white p-3 sm:block'>
                      <span className='flex size-7 items-center justify-center rounded-lg bg-violet-50 text-violet-700'><ShieldCheck className='size-4' /></span>
                      <p className='mt-2 text-[10px] font-semibold text-slate-700'>Your files, your way</p>
                      <p className='mt-1 text-[10px] leading-4 text-slate-500'>Share only what you choose.</p>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
            <div className='absolute -left-2 top-10 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-lg shadow-slate-900/5 sm:flex lg:-left-10'>
              <span className='flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700'><Check className='size-4' /></span>
              <div><p className='text-xs font-semibold text-slate-800'>All in one place</p><p className='text-[10px] text-slate-500'>Ready when you are</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id='features' className='scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24'>
        <div className='mx-auto max-w-7xl'>
          <div className='mx-auto max-w-2xl text-center'>
            <p className='text-sm font-semibold text-violet-700'>A little less file chaos</p>
            <h2 className='mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl'>The essentials, thoughtfully together.</h2>
            <p className='mt-4 text-base leading-7 text-slate-600'>Openbox keeps the everyday file tasks close at hand, without getting in your way.</p>
          </div>

          <div className='mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-14'>
            <div>
              <div role='tablist' aria-label='Openbox features' className='grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:grid lg:grid-cols-1'>
                {featureTabs.map(({ id, label, icon: Icon }, index) => (
                  <button
                    key={id}
                    type='button'
                    role='tab'
                    id={`feature-tab-${id}`}
                    aria-selected={activeFeature === id}
                    aria-controls='feature-panel'
                    tabIndex={activeFeature === id ? 0 : -1}
                    ref={(element) => { featureTabRefs.current[index] = element }}
                    onClick={() => setActiveFeature(id)}
                    onKeyDown={(event) => handleFeatureTabKeyDown(event, index)}
                    className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition sm:px-4 ${
                      activeFeature === id
                        ? 'border-violet-200 bg-violet-50 text-violet-800 shadow-sm'
                        : 'border-transparent bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-white'
                    }`}
                  >
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${activeFeature === id ? 'bg-white text-violet-700' : 'bg-white text-slate-500'}`}>
                      <Icon className='size-4' />
                    </span>
                    <span className='truncate'>{label}</span>
                    <ArrowRight className={`ml-auto hidden size-4 shrink-0 sm:block ${activeFeature === id ? 'text-violet-600' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
              <div
                role='tabpanel'
                id='feature-panel'
                aria-labelledby={`feature-tab-${activeFeature}`}
                aria-live='polite'
                className='mt-6 sm:mt-7'
              >
                {featureTabs.filter((feature) => feature.id === activeFeature).map((feature) => (
                  <div key={feature.id}>
                    <p className='text-xs font-semibold uppercase tracking-[0.14em] text-violet-700'>{feature.eyebrow}</p>
                    <h3 className='mt-2 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl'>{feature.title}</h3>
                    <p className='mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7'>{feature.description}</p>
                    <ul className='mt-5 space-y-3'>
                      {feature.benefits.map((benefit) => (
                        <li key={benefit} className='flex items-start gap-2.5 text-sm text-slate-700'>
                          <Check className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className='relative flex min-h-[18rem] items-center justify-center overflow-hidden rounded-[1.75rem] border border-violet-100 bg-gradient-to-br from-violet-50 via-[#fbfaff] to-indigo-50 p-4 sm:min-h-[22rem] sm:p-8'>
              <div aria-hidden='true' className='absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 blur-2xl' />
              <div className='relative w-full animate-fade-in' key={activeFeature}>
                <FeaturePreview activeFeature={activeFeature} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id='how-it-works' className='scroll-mt-20 border-y border-slate-100 bg-slate-50/70 px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
        <div className='mx-auto max-w-7xl'>
          <div className='mx-auto max-w-2xl text-center'>
            <p className='text-sm font-semibold text-violet-700'>Easy from the first click</p>
            <h2 className='mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl'>A simpler flow for your files.</h2>
          </div>
          <div className='mt-10 grid gap-4 sm:mt-12 md:grid-cols-3 md:gap-5'>
            {[
              { number: '01', icon: Upload, title: 'Bring your files in', description: 'Upload a file from your device and keep it in your personal workspace.' },
              { number: '02', icon: FolderClosed, title: 'Put things in place', description: 'Create folders, search by name, and get back to recent work quickly.' },
              { number: '03', icon: Link2, title: 'Share when ready', description: 'Create a link for a file and revoke it whenever you no longer need it.' },
            ].map(({ number, icon: Icon, title, description }) => (
              <article key={number} className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6'>
                <div className='flex items-center justify-between'>
                  <span className='flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700'><Icon className='size-5' /></span>
                  <span className='text-xs font-semibold tracking-widest text-slate-300'>{number}</span>
                </div>
                <h3 className='mt-5 text-base font-semibold text-slate-900'>{title}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-600'>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id='about' className='scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
        <div className='mx-auto grid max-w-7xl gap-10 rounded-[1.75rem] bg-slate-950 px-5 py-10 text-white sm:px-8 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-center lg:px-12'>
          <div className='max-w-2xl'>
            <span className='inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-violet-200'>
              <HardDrive className='size-3.5' />
              Your space to start
            </span>
            <h2 className='mt-4 text-3xl font-semibold tracking-tight sm:text-4xl'>A little more room for what matters.</h2>
            <p className='mt-3 text-sm leading-6 text-slate-300 sm:text-base sm:leading-7'>Start with 1 GB of storage, organize your files your way, and share only the files you choose.</p>
          </div>
          <Link to={primaryHref} className='inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-violet-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950 lg:self-center'>
            {primaryLabel}
            <ArrowRight className='size-4' />
          </Link>
        </div>
      </section>

      <footer className='border-t border-slate-800 bg-slate-950 text-white'>
        <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8'>
          <div className='grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4'>
            <div className='sm:col-span-2 lg:col-span-1'>
              <Link to='/' className='inline-flex items-center gap-2.5' aria-label='Openbox home'>
                <img src='/logo.svg' alt='' className='size-9 rounded-xl' />
                <span className='text-lg font-bold tracking-tight'>Openbox</span>
              </Link>
              <p className='mt-4 max-w-xs text-sm leading-6 text-slate-300'>
                A simple home for your files. Keep them organized, find them quickly, and share when you are ready.
              </p>
              <span className='mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200'>
                <HardDrive className='size-3.5 text-violet-300' />
                1 GB free storage
              </span>
            </div>

            <nav aria-label='Product links'>
              <h2 className='text-sm font-semibold'>Explore</h2>
              <ul className='mt-4 space-y-3 text-sm text-slate-300'>
                <li><a href='#features' className='transition hover:text-white'>Features</a></li>
                <li><a href='#how-it-works' className='transition hover:text-white'>How it works</a></li>
                <li><a href='#about' className='transition hover:text-white'>About Openbox</a></li>
              </ul>
            </nav>

            <nav aria-label='Help and support links'>
              <h2 className='text-sm font-semibold'>Help & support</h2>
              <ul className='mt-4 space-y-3 text-sm text-slate-300'>
                <li><Link to='/help' className='transition hover:text-white'>In-app help center</Link></li>
                <li>
                  <a href='https://github.com/rohangosavi26/openbox/issues' target='_blank' rel='noreferrer' className='inline-flex items-center gap-1.5 transition hover:text-white'>
                    Report an issue
                    <ArrowUpRight className='size-3.5' />
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label='Open source links'>
              <h2 className='text-sm font-semibold'>Open source</h2>
              <ul className='mt-4 space-y-3 text-sm text-slate-300'>
                <li>
                  <a href='https://github.com/rohangosavi26/openbox' target='_blank' rel='noreferrer' className='inline-flex items-center gap-1.5 transition hover:text-white'>
                    GitHub repository
                    <ArrowUpRight className='size-3.5' />
                  </a>
                </li>
                <li>
                  <a href='https://github.com/rohangosavi26/openbox/blob/main/LICENSE' target='_blank' rel='noreferrer' className='transition hover:text-white'>
                    MIT License
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className='mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between'>
            <p>© {currentYear} Openbox. Open source cloud storage.</p>
            <a href='#top' className='inline-flex items-center gap-1.5 self-start font-medium text-slate-300 transition hover:text-white sm:self-auto'>
              Back to top
              <ArrowUp className='size-3.5' />
            </a>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default Landing
