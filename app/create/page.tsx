"use client"
import { useUser } from '@clerk/nextjs'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React, { useRef, useState } from 'react'
import { toast } from 'react-toastify'

const Page = () => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageURL, setImageURL] = useState("")
  const [title, setTitle] = useState("")
  const [desc, setDesc] = useState("")
  const router = useRouter()
  const user = useUser()

  const openFilePicker = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileSize = file.size;
      if (fileSize > 1048576) {
        toast.error("Image greater than 1 MB is not allowed");
        e.target.value = "";
        return;
      } else {
        setImageURL(URL.createObjectURL(file));
      }
    }
  };

  const postHandler = async (title: string, desc: string, file: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      const imageBase64 = reader.result;
      let toastId: any;

      try {
        toastId = toast.loading("Creating post...");

        const res = await fetch("/api/posts", {
          method: "POST",
          body: JSON.stringify({
            title,
            desc,
            imageBase64,
            user: {
              firstName: user.user?.firstName || "",
              lastName: user.user?.lastName || "",
              userId: user.user?.id || "",
              imageUrl: user.user?.imageUrl || ""
            }
          }),
          headers: { "Content-Type": "application/json" },
        });

        const data = await res.json();

        if (!res.ok) {
          toast.update(toastId, {
            render: data.message || "Error creating post",
            type: "error",
            isLoading: false,
            autoClose: 3000,
          });
          return;
        }

        toast.update(toastId, {
          render: data.message || "Post created successfully 🎉",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        router.push("/");
      } catch (error) {
        toast.update(toastId, {
          render: "Something went wrong!",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
        console.error(error);
      }
    };
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      console.log("No file selected");
      return;
    }
    postHandler(title, desc, file)
  };

  return (
    <div className='flex justify-center items-center h-[80vh]'>
      
      <form onSubmit={handleSubmit} className='flex flex-col gap-5 px-5 py-5 rounded shadow shadow-zinc-900'>
        {imageURL && <div className="relative w-full h-64 mb-4 rounded overflow-hidden">
          <Image
            src={imageURL}
            fill
            alt="Post image"
            style={{ objectFit: "cover" }}
          />
        </div>}

        <input
          className='border px-2 py-2 rounded outline-0 border-zinc-700'
          type="text"
          onChange={e => setTitle(e.target.value)}
          placeholder='Title'
          name='title'
          required
        />
        <input
          className='border px-2 py-2 rounded outline-0 border-zinc-700'
          type="text"
          onChange={e => setDesc(e.target.value)}
          placeholder='Description'
          name='description'
          required
        />
        <input
          type='file'
          hidden
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <button
          onClick={openFilePicker}
          className='cursor-pointer flex items-center gap-2'
          type='button'
        >
          <Image src='/media.png' alt='media-icon' width={35} height={35} style={{ width: "auto", height: "auto" }} /> Media
        </button>
        <button className='px-3 py-1 bg-blue-600 text-white rounded cursor-pointer' type='submit'>
          Create
        </button>
      </form>
    </div>
  )
}

export default Page
