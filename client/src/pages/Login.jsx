import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Input } from '../components/ui/Input'
import { LockIcon, MailIcon, UserIcon } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useApp } from '../context/AppContext'

const Login = ({mode = "login"}) => {

  const isRegister = mode === "register"

  const navigate = useNavigate()
  const {login, register} = useApp()
 
  const [form, setForm] = useState({name: "", email: "", password: ""})
  const [isLoading, setIsLoading] = useState(false)

  const updatedField = (key, value) => setForm((prev) => ({...prev, [key]: value}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    const ok = isRegister ? await register(form.name, form.email, form.password) : await login(form.email, form.password)
    setIsLoading(false)
    if(ok) navigate("/dashboard")

  }

  return (
    <div className='min-h-screen text-zinc-900 flex flex-col md:flex-row'>
        {/* Left Side */}
        <div className='md:w-1/2 p-8 lg:p-16 bg-linear-to-br from-brand-800 via-brand-600  to-brand-300 border-b md:border-b-0 md:border-r border-zinc-200 flex-col justify-between relative overflow-hidden hidden md:flex'>
          <div className="absolute inset-0 bg-[url('/openbox-bg-3d-icons.png')] bg-cover bg-center bg-no-repeat pointer-events-none"></div>
          <div className='relative z-10 flex items-center gap-3'>
            <img src="/logo_v.png" alt="Openbox logo" className='max-h-10' />
          </div>

          <div className='relative z-10 my-12 space-y-6'>
            <h2 className='text-3xl font-semibold md:text-4xl lg:text-5xl tracking-tight text-white leading-tight'>Everything You Need.<br /><span>One Secure Drive.</span></h2>
            <p className='text-sm md:text-lg text-white max-w-md leading-relaxed tracking-wide'>A smarter way to manage your digital world. Upload, organize, and share files effortlessly from anywhere.</p>
          </div>

          <div className='relative z-10 text-sm text-white tracking-wider'>
            @ 2026 Openbox. All rights reserved.
          </div>
        </div>

        {/* Right Side */}

        <div className='w-full md:w-1/2 p-6 sm:p-8 md:p-12 lg:p-16 flex items-center justify-center bg-white md:min-h-screen min-h-dvh'>

          <div className='w-full max-w-md space-y-6 animate-fade-in'>

            <div className='flex gap-2 items-center justify-center md:hidden mb-8'>
              <img src="/logo_sqr.png" alt="" className='max-h-8 rounded-xl' />
              <h2 className='text-3xl font-semibold bg-clip-text bg-linear-to-r from-brand-600 via-brand-500 to-brand-400 text-transparent'>Openbox</h2>
            </div>

            <div>
              <h3 className='text-2xl font-medium text-zinc-900'>
                {isRegister ? "Create an account" : "Welcome back" }
              </h3>
              <p>
                {isRegister ? "Enter your details to get started with 1 GB free storage" : "Enter your credentials to access your Drive"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className='space-y-4'>
              {isRegister && (
                <Input 
                  label="Full Name"
                  icon={UserIcon}
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => updatedField("name", e.target.value)}
                  required
                />
              )}
                <Input 
                  label="Email Address"
                  icon={MailIcon}
                  type='email'
                  placeholder="you@gmail.com"
                  value={form.email}
                  onChange={(e) => updatedField("email", e.target.value)}
                  required
                />
                <Input 
                  label="Password"
                  icon={LockIcon}
                  type='password'
                  placeholder="***********"
                  value={form.password}
                  onChange={(e) => updatedField("password", e.target.value)}
                  required
                />

                <Button type='submit' variant='primary' className='w-full py-2' isLoading={isLoading}> 
                  <span className='font-medium text-base'>
                    {isRegister ? "Register Account" : "Sign In"}
                  </span>
                </Button>
            </form>  

            <div className='text-center pt-2'>
              {isRegister ? (
                <p className='text-xs text-zinc-500'>
                  Already have an account? {""} <Link to='/login' className='text-brand-600 font-semibold hover:underline'>Sign in here</Link>
                </p>
                ) : (
                  <p className='text-xs text-zinc-500'>Don't have an account? {""} <Link to='/register' className='text-brand-600 font-semibold hover:underline'>Create account</Link> </p>
                )}
            </div>
          </div>
        </div>
    </div>
  )
}

export default Login
