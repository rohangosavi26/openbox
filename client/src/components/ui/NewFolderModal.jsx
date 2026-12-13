import { FolderPlusIcon, XIcon } from 'lucide-react';
import React, { useState } from 'react'
import { Input } from './Input';
import { Button } from './Button';

const NewFolderModal = ({ isOpen, onClose, onCreate, loading = false}) => {

    const [folderName, setFolderName] = useState("");


    if(!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = folderName.trim()

        if(!name) return;

        const created = await onCreate(name)
        if (created) setFolderName("")
    } 

    const handleClose = () => {
        setFolderName("");
        onClose();
    }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-4' onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
    }}>

    <div className='w-full max-w-md rounded-2xl bg-white p-4 shadow-xl sm:p-5'>

        <div className='flex items-center justify-between mb-5'>
            <div className='flex flex-row gap-5 items-center justify-center'>
                <div className='p-2 rounded-md bg-brand-100 '>
                    <FolderPlusIcon size={18} className='text-brand-700' />
                </div>
                <div className='flex flex-col'>
                    <h1 className='text-base font-semibold'>New Folder</h1>
                    <p className='text-xs text-slate-500'>Create it in My Files</p>
                </div>
            </div>
            <button type="button" onClick={handleClose} aria-label="Close dialog">
                <XIcon className='size-7 text-slate-500 cursor-pointer hover:bg-slate-700/30 rounded-md p-1' />
            </button>
        </div>

        <form onSubmit={handleSubmit}>
            <div className='mb-4'>
                <Input
                    label="Folder name"
                    value={folderName}
                    onChange={(event) => setFolderName(event.target.value)}
                    placeholder="e.g. Work documents"
                    maxLength={255}
                    autoFocus
                    required
                />
            </div>

            <div className='flex flex-col-reverse justify-end gap-2 sm:flex-row'>
                <Button variant='secondary' onClick={handleClose} size='md' className='w-full sm:w-auto'>
                    Cancel
                </Button>
                <Button type="submit" size='md' isLoading={loading} disabled={!folderName.trim()} className='w-full sm:w-auto'>
                    Create Folder
                </Button>
            </div>
        </form>

    </div>

    </div>
  )
}

export default NewFolderModal