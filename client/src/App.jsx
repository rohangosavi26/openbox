import React from 'react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import SharedWithMe from './pages/SharedWithMe'
import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'

const App = () => {
  return (
    <>
      <Toaster />

      <Routes>
        
        <Route path='/' element={<Landing />} />
        <Route path='/login' element={<Login mode='login'/>} />
        <Route path='/register' element={<Login mode='register'/>} />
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
