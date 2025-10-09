"use client"
import { IPost } from "@/models/Post";
import Image from "next/image";
import React, { useEffect, useState } from "react";

interface DialogProps {
  id: string;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

const Dialog = ({ id, isOpen, setIsOpen }: DialogProps) => {
  const [post, setPost] = useState<IPost>();

  const getSinglePost = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`);
      const data = await res.json();
      setPost(data.post);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      getSinglePost();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsOpen(false)}
          ></div>

          <div className="relative bg-white p-6 rounded shadow-lg w-96 z-10 transition-transform duration-300 ease-out transform scale-100">
            <h2 className="text-xl font-bold mb-4">{post?.title || "Loading..."}</h2>
            <p className="text-gray-700 mb-4">{post?.desc}</p>

            {post?.imageUrl && (
              <div className="relative w-full h-64 mb-4 rounded overflow-hidden">
                <Image
                  src={post.imageUrl}
                  fill
                  alt="Post image"
                  style={{ objectFit: "cover" }}
                />
              </div>
            )}


            {post?.user && (
              <div className="flex items-start gap-2 mb-4">
                <Image
                  width={40}
                  height={40}
                  src={post.user.imageUrl}
                  alt="user profile"
                  className="rounded-full"
                  style={{ objectFit: "cover" }}
                />
                <div>
                  <h1 className="text-zinc-800 font-bold text-sm">{post.user.firstName}</h1>
                  <p className="text-zinc-600 font-semibold text-[12px]">
                    @{post.user.firstName.toLowerCase()}{post.user.lastName.toLowerCase()}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dialog;
