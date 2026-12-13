import React, { useEffect, useState } from 'react'
import { Bell, CreditCard, Plug, ShieldCheck, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useOutletContext } from 'react-router-dom'
import api from '../config/api'
import { useApp } from '../context/AppContext'
import { ProgressBar } from '../components/ui/ProgressBar'
import { formatBytes } from '../utils/drive'

const sections = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'plan', label: 'Plan & billing', icon: CreditCard },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'apps', label: 'Connected apps', icon: Plug },
]

const defaultNotifications = {
  sharingActivity: true,
  storageAlerts: true,
  weeklySummary: false,
}

const Settings = () => {
  const { user, refreshUser } = useApp()
  const { locationKey, markPageReady } = useOutletContext()
  const [activeSection, setActiveSection] = useState('profile')
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    workspace_name: user?.workspace_name || 'Personal',
    language: user?.language || 'en',
  })
  const [notifications, setNotifications] = useState(defaultNotifications)
  const [plan, setPlan] = useState(null)
  const [connectedApps, setConnectedApps] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [savingSection, setSavingSection] = useState('')
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    let cancelled = false
    const loadSettings = async () => {
      try {
        const { data } = await api.get('/api/settings')
        if (cancelled) return
        setProfile(data.settings.profile)
        setNotifications({ ...defaultNotifications, ...data.settings.notifications })
        setPlan(data.settings.plan)
        setConnectedApps(data.settings.connected_apps || [])
      } catch (error) {
        if (!cancelled) toast.error(error.response?.data?.error || 'Unable to load settings.')
      } finally {
        if (!cancelled) {
          setIsLoading(false)
          markPageReady(locationKey)
        }
      }
    }

    loadSettings()
    return () => {
      cancelled = true
    }
  }, [locationKey, markPageReady])

  const saveProfile = async (event) => {
    event.preventDefault()
    setSavingSection('profile')
    try {
      const { data } = await api.put('/api/settings/profile', profile)
      setProfile(data.profile)
      await refreshUser()
      toast.success('Profile settings saved.')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to save profile settings.')
    } finally {
      setSavingSection('')
    }
  }

  const saveNotifications = async () => {
    setSavingSection('notifications')
    try {
      const { data } = await api.put('/api/settings/notifications', { preferences: notifications })
      setNotifications(data.notifications)
      toast.success('Notification preferences saved.')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to save notification preferences.')
    } finally {
      setSavingSection('')
    }
  }

  const updatePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setSavingSection('security')
    try {
      await api.post('/api/settings/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password updated.')
    } catch (error) {
      setPasswordError(error.response?.data?.error || 'Unable to update your password.')
    } finally {
      setSavingSection('')
    }
  }

  const initials = (profile.name || user?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
  const storagePercent = plan?.storage_limit
    ? Math.min(100, Math.round((plan.storage_used / plan.storage_limit) * 100))
    : 0

  return (
    <div className='space-y-5'>
      <header>
        <h1 className='text-2xl font-semibold sm:text-3xl'>Settings</h1>
        <p className='text-sm text-slate-500'>Manage your profile, plan, and account preferences.</p>
      </header>

      {isLoading ? (
        <div className='rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500'>Loading settings...</div>
      ) : (
        <div className='grid gap-4 lg:grid-cols-[11rem_minmax(0,1fr)]'>
          <nav aria-label='Settings sections' className='flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible'>
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type='button'
                onClick={() => setActiveSection(id)}
                aria-current={activeSection === id ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition sm:text-sm ${
                  activeSection === id
                    ? 'bg-brand-100 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className='size-4' />
                {label}
              </button>
            ))}
          </nav>

          <div className='min-w-0 space-y-4'>
            {activeSection === 'profile' && (
              <section className='rounded-2xl border border-slate-200 bg-white p-4 sm:p-6'>
                <h2 className='font-semibold'>Profile</h2>
                <div className='my-5 flex items-center gap-3'>
                  <div className='flex size-12 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700'>
                    {initials}
                  </div>
                  <div>
                    <p className='text-sm font-medium'>{profile.name}</p>
                    <p className='text-xs text-slate-500'>Account profile</p>
                  </div>
                </div>
                <form onSubmit={saveProfile} className='space-y-4'>
                  <div className='grid gap-4 lg:grid-cols-2'>
                    <label className='space-y-1.5 text-xs font-medium text-slate-700'>
                      Full name
                      <input
                        required
                        maxLength={255}
                        value={profile.name}
                        onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                        className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                      />
                    </label>
                    <label className='space-y-1.5 text-xs font-medium text-slate-700'>
                      Email
                      <input
                        required
                        type='email'
                        maxLength={255}
                        value={profile.email}
                        onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                        className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                      />
                    </label>
                    <label className='space-y-1.5 text-xs font-medium text-slate-700'>
                      Workspace name
                      <input
                        required
                        maxLength={100}
                        value={profile.workspace_name}
                        onChange={(event) => setProfile({ ...profile, workspace_name: event.target.value })}
                        className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                      />
                    </label>
                    <label className='space-y-1.5 text-xs font-medium text-slate-700'>
                      Language
                      <select
                        value={profile.language}
                        onChange={(event) => setProfile({ ...profile, language: event.target.value })}
                        className='w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                      >
                        <option value='en'>English</option>
                        <option value='es'>Spanish</option>
                        <option value='fr'>French</option>
                        <option value='de'>German</option>
                        <option value='hi'>Hindi</option>
                      </select>
                    </label>
                  </div>
                  <div className='flex justify-end border-t border-slate-100 pt-4'>
                    <button
                      type='submit'
                      disabled={savingSection === 'profile'}
                      className='rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60'
                    >
                      {savingSection === 'profile' ? 'Saving...' : 'Save changes'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {activeSection === 'plan' && (
              <section className='space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6'>
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <div>
                    <h2 className='font-semibold'>Plan & billing</h2>
                    <p className='mt-1 text-sm text-slate-500'>Your current storage plan and usage.</p>
                  </div>
                  <span className='rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700'>
                    {plan?.name || 'Free'} plan
                  </span>
                </div>
                <div className='rounded-xl border border-slate-200 p-4'>
                  <div className='mb-2 flex items-center justify-between gap-3 text-sm'>
                    <span className='font-medium'>Storage</span>
                    <span className='text-slate-500'>{storagePercent}% used</span>
                  </div>
                  <ProgressBar progress={storagePercent} />
                  <p className='mt-2 text-xs text-slate-500'>
                    {formatBytes(plan?.storage_used)} of {formatBytes(plan?.storage_limit)}
                  </p>
                </div>
                <div className='rounded-xl bg-slate-50 p-4 text-sm text-slate-600'>
                  Billing and paid plan changes are not configured yet. Contact support if you need a quota adjustment.
                </div>
                <Link to='/help' className='inline-flex rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'>
                  Contact support
                </Link>
              </section>
            )}

            {activeSection === 'security' && (
              <section className='rounded-2xl border border-slate-200 bg-white p-4 sm:p-6'>
                <div className='mb-5'>
                  <h2 className='font-semibold'>Security</h2>
                  <p className='mt-1 text-sm text-slate-500'>Change your password to keep your account secure.</p>
                </div>
                <form onSubmit={updatePassword} className='max-w-xl space-y-4'>
                  <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                    Current password
                    <input
                      required
                      type='password'
                      autoComplete='current-password'
                      value={passwords.currentPassword}
                      onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
                      className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                    />
                  </label>
                  <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                    New password
                    <input
                      required
                      minLength={8}
                      maxLength={128}
                      type='password'
                      autoComplete='new-password'
                      value={passwords.newPassword}
                      onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
                      className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                    />
                  </label>
                  <label className='block space-y-1.5 text-xs font-medium text-slate-700'>
                    Confirm new password
                    <input
                      required
                      minLength={8}
                      maxLength={128}
                      type='password'
                      autoComplete='new-password'
                      value={passwords.confirmPassword}
                      onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })}
                      className='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600'
                    />
                  </label>
                  {passwordError && <p role='alert' className='text-sm text-red-600'>{passwordError}</p>}
                  <button
                    type='submit'
                    disabled={savingSection === 'security'}
                    className='rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60'
                  >
                    {savingSection === 'security' ? 'Updating...' : 'Update password'}
                  </button>
                </form>
              </section>
            )}

            {activeSection === 'notifications' && (
              <section className='rounded-2xl border border-slate-200 bg-white p-4 sm:p-6'>
                <h2 className='font-semibold'>Notifications</h2>
                <p className='mt-1 text-sm text-slate-500'>Choose which activity preferences to save for your account.</p>
                <div className='mt-4 divide-y divide-slate-100'>
                  {[
                    ['sharingActivity', 'Sharing activity', 'Updates related to files you share.'],
                    ['storageAlerts', 'Storage alerts', 'Alerts when you are close to your storage limit.'],
                    ['weeklySummary', 'Weekly summary', 'A weekly summary of your workspace activity.'],
                  ].map(([key, title, description]) => (
                    <div key={key} className='flex items-center justify-between gap-4 py-4'>
                      <div>
                        <p className='text-sm font-medium text-slate-800'>{title}</p>
                        <p className='text-xs text-slate-500'>{description}</p>
                      </div>
                      <button
                        type='button'
                        role='switch'
                        aria-checked={Boolean(notifications[key])}
                        aria-label={title}
                        onClick={() => setNotifications({ ...notifications, [key]: !notifications[key] })}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${notifications[key] ? 'bg-brand-600' : 'bg-slate-300'}`}
                      >
                        <span className={`absolute top-1 size-4 rounded-full bg-white transition ${notifications[key] ? 'left-6' : 'left-1'}`} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className='flex justify-end border-t border-slate-100 pt-4'>
                  <button
                    type='button'
                    onClick={saveNotifications}
                    disabled={savingSection === 'notifications'}
                    className='rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60'
                  >
                    {savingSection === 'notifications' ? 'Saving...' : 'Save preferences'}
                  </button>
                </div>
              </section>
            )}

            {activeSection === 'apps' && (
              <section className='rounded-2xl border border-slate-200 bg-white p-4 sm:p-6'>
                <h2 className='font-semibold'>Connected apps</h2>
                <p className='mt-1 text-sm text-slate-500'>Apps with access to your Openbox account.</p>
                <div className='mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center'>
                  {connectedApps.length ? (
                    <p className='text-sm text-slate-600'>{connectedApps.length} connected apps.</p>
                  ) : (
                    <>
                      <Plug className='mx-auto size-6 text-slate-400' />
                      <p className='mt-2 text-sm font-medium text-slate-700'>No apps connected</p>
                      <p className='mt-1 text-xs text-slate-500'>Connected app integrations are not available yet.</p>
                    </>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
