import React, { useState } from 'react'
import { BellDotIcon, ChevronDown, LogOutIcon, MenuIcon, MessageSquare, SearchIcon } from 'lucide-react'
import { Dropdown, DropdownItem } from '../ui/Dropdown'
import { useApp } from '../../context/AppContext'
import { useLocation, useNavigate } from 'react-router-dom'

const Header = ({ onMobileMenuToggle }) => {
  const { user, logout } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (event) => {
    event.preventDefault()
    const query = searchQuery.trim()
    navigate(query ? `/myfiles?q=${encodeURIComponent(query)}` : '/myfiles')
  }

  const pageTitle = location.pathname.startsWith('/dashboard')
    ? 'Overview'
    : location.pathname === '/myfiles'
      ? 'My files'
      : location.pathname === '/shared'
        ? 'Shared files'
        : location.pathname === '/recent'
          ? 'Recent'
          : location.pathname === '/trash'
            ? 'Trash'
            : location.pathname === '/settings'
              ? 'Settings'
              : location.pathname === '/help'
                ? 'Help & support'
                : ''
  const initials = (user?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <header className='sticky top-0 z-30 grid h-16 min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur-md sm:px-4 md:grid-cols-[minmax(0,1fr)_minmax(12rem,32rem)_minmax(0,1fr)] md:gap-4 md:px-6'>
      <div className='flex min-w-0 items-center gap-2'>
        <button
          type='button'
          onClick={onMobileMenuToggle}
          aria-label='Toggle navigation menu'
          className='inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:hidden'
        >
          <MenuIcon className='size-5' />
        </button>
        <div className='hidden min-w-0 items-center gap-2 whitespace-nowrap text-xs sm:flex'>
          <span className='max-w-28 truncate text-slate-400'>{user?.workspace_name || 'Workspace'}</span>
          {pageTitle && (
            <>
              <span className='text-slate-300'>/</span>
              <span className='truncate font-medium text-slate-700'>{pageTitle}</span>
            </>
          )}
        </div>
      </div>

      <form onSubmit={handleSearch} className='relative w-full min-w-0 justify-self-center'>
        <SearchIcon className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400' />
        <input
          type='search'
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder='Search files and folders'
          aria-label='Search files and folders'
          className='w-full min-w-0 rounded-xl border border-slate-200 bg-slate-100 py-2 pl-9 pr-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:ring-1 focus:ring-brand-600 sm:px-10 sm:text-sm'
        />
      </form>

      <div className='flex min-w-0 items-center justify-self-end gap-1.5 sm:gap-2'>
        <Dropdown trigger={
          <button
            type='button'
            aria-label='Notifications'
            className='inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100'
          >
            <BellDotIcon className='size-4' />
          </button>
        }>
          <div className='flex items-center gap-2 px-4 py-3 text-sm text-slate-600'>
            <MessageSquare className='size-4 shrink-0' />
            <p>You're up to date!</p>
          </div>
        </Dropdown>

        <Dropdown trigger={
          <button
            type='button'
            aria-label='Open account menu'
            className='flex min-w-0 items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-slate-100'
          >
            <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700'>
              {initials}
            </span>
            <span className='hidden min-w-0 flex-col md:flex'>
              <span className='max-w-32 truncate text-sm font-semibold text-slate-800'>{user?.name || 'Account'}</span>
              <span className='max-w-32 truncate text-xs text-slate-500'>{user?.workspace_name || 'Personal account'}</span>
            </span>
            <ChevronDown className='size-4 shrink-0 text-slate-500' />
          </button>
        }>
          <div className='border-b border-slate-200 px-4 py-3'>
            <p className='truncate text-sm font-semibold text-slate-900'>{user?.name}</p>
            <p className='truncate text-xs text-slate-500'>{user?.email}</p>
          </div>
          <DropdownItem icon={LogOutIcon} danger onClick={logout}>
            Log out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  )
}

export default Header