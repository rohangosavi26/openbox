import React from 'react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import SharedWithMe from './pages/SharedWithMe'
import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import PublicRoute from './components/auth/PublicRoute'
import Trash from './pages/Trash'
import MyFiles from './pages/MyFiles'
import Recent from './pages/Recent'
import Settings from './pages/Settings'
import Help from './pages/Help'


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
            <Route path='/myfiles' element={<MyFiles />} />
            <Route path='/shared' element={<SharedWithMe />} />
            <Route path='/recent' element={<Recent />} />
            <Route path='/trash' element={<Trash />} />
            <Route path='/settings' element={<Settings />} />
            <Route path='/help' element={<Help />} />
          </Route>
        </Route>  

        <Route path='*' element={<Navigate to='/' replace/>} />

      </Routes>
    </>
  )
}

export default App
