import React, { useCallback, useMemo, useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import { Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../ui/Spinner'

const DashboardLayout = () => {


  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const location = useLocation()
  const [readyLocationKey, setReadyLocationKey] = useState(null)
  const markPageReady = useCallback((locationKey) => {
    setReadyLocationKey(locationKey)
  }, [])
  const isPageLoading = readyLocationKey !== location.key
  const outletContext = useMemo(
    () => ({ markPageReady, locationKey: location.key }),
    [location.key, markPageReady]
  )

  return (
    <div className='flex min-h-screen min-w-0 flex-col bg-slate-50 text-slate-900'>
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className='flex min-w-0 flex-1 flex-col md:pl-64'>
        <Header onMobileMenuToggle={() => setIsMobileOpen(!isMobileOpen)} />

        <main className='relative min-w-0 flex-1 overflow-y-auto p-3 sm:p-4 md:p-6'>
          {isPageLoading && (
            <div role='status' aria-live='polite' className='flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center gap-3'>
              <Spinner size='lg' />
              <p className='text-sm font-medium text-slate-500'>Loading page...</p>
            </div>
          )}
          <div className={isPageLoading ? 'hidden' : 'mx-auto min-h-full w-full max-w-[1600px] min-w-0'}>
            <Outlet context={outletContext} />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
