import React from 'react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import SharedWithMe from './pages/SharedWithMe'
import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import { Spinner } from './components/ui/Spinner'
import { useApp } from './context/AppContext'
import PublicRoute from './components/auth/PublicRoute'


const App = () => {
  return (
    <>
      <Toaster />

      <Routes>
        
        <Route path='/' element={<Landing />} />
        <Route path='/login' element={<PublicRoute><Login mode='login'/></PublicRoute>} />
        <Route path='/register' element={<PublicRoute><Login mode='register'/></PublicRoute>} />
        <Route path='/s/:token' element={<SharedWithMe />}/>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/dashboard/:folderId' element={<Dashboard />} />
          </Route>
        </Route>  

        <Route path='*' element={<Navigate to='/' replace/>} />

      </Routes>
    </>
  )
}

export default App
