import { Navigate } from "react-router-dom"
import { Spinner } from "../ui/Spinner"
import { useApp } from "../../context/AppContext"

const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useApp()

  if (isLoading) {
    return (
      <div className='min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3'>
        <Spinner size='lg' className='text-violet-600' />
        <p className='text-sm text-slate-500 font-medium'>Loading Workspace...</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to='/dashboard' replace />
  }

  return children
}

export default PublicRoute;