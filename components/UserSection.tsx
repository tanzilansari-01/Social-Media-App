"use client"
import { useUser } from '@clerk/nextjs'
import Image from 'next/image'
import React from 'react'

const UserSection = () => {
    const { user } = useUser()
    return (
        <div className='flex flex-col justify-center items-center'>
            {user?.imageUrl && (
                <Image
                    width={100}
                    height={100}
                    className='rounded-full cursor-pointer'
                    src={user.imageUrl}
                    alt="User-profile"
                />
            )}
            <h1 className='text-xl font-bold text-zinc-800'>{`${user?.firstName} ${user?.lastName}`}</h1>
            <p className='text-[14px] font-semiboldbold text-zinc-600'>{`@${user?.firstName}${user?.lastName}`}</p>
        </div>
    )
}

export default UserSection
