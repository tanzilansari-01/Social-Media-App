"use client"
import React, { useEffect, useState } from 'react'
import Interactions from './Interactions'

interface Post {
    _id: string
    title: string
    desc: string
    imageUrl?: string
}

const AllPosts = () => {
    const [allPosts, setAllPosts] = useState<Post[]>([])

    const getPosts = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/posts');
            if (!res.ok) throw new Error('Failed to fetch posts');
            const data = await res.json();
            setAllPosts(data.posts);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getPosts()
    }, [])

    return (
        <>
            {allPosts.length > 0 ? <div className='flex flex-col gap-10 cursor-pointer'>
                {allPosts.map((post) => (
                    <div
                        key={post._id}
                        className="flex flex-col w-80 bg-white rounded shadow px-5 py-4"
                    >
                        <img
                            src={post?.imageUrl || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxXnC3fwMwkbIt3ejGRIw3NmbDyUtgS5g2jA&s"}
                            className="h-48 w-full object-cover rounded"
                        />
                        <h1 className="text-2xl font-bold text-zinc-800 mt-2">{post.title}</h1>
                        <p className="text-zinc-600 mt-1">{post.desc}</p>
                        <div className="flex gap-2 mt-2">
                            <Interactions id={post._id} />
                        </div>
                    </div>
                ))}
            </div> : (
                <div className='flex justify-center h-100 items-center text-zinc-600 font-bold text-2xl'>No Post Yet</div>
            )}
        </>
    )
}

export default AllPosts
