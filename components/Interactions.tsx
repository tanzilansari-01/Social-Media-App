"use client"
import { RiDeleteBin6Line } from "react-icons/ri";
import { IoMdEye } from "react-icons/io";
import { useEffect, useState } from "react";
import Dialog from "./Dialog";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { BiLike, BiSolidLike } from "react-icons/bi";

const Interactions = ({ id }: { id: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [postId, setPostId] = useState<string | undefined>();
  const [userId, setUserId] = useState<string | undefined>();
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [post, setPost] = useState<any>();
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user?.id) setUserId(user.id);
  }, [user]);

  // Fetch single post
  const getSinglePost = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`);
      const data = await res.json();
      setPost(data.post);
      setPostId(data.post.user.userId);
      // Set initial like state
      setIsLiked(data.post.likes.includes(user?.id));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSinglePost();
  }, [id, user?.id]);

  // Delete post
  const deletePost = async () => {
    const toastId = toast.loading("Deleting post...");
    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        toast.update(toastId, {
          render: data.message || "Error deleting post",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
        return;
      }

      toast.update(toastId, {
        render: data.message || "Post deleted successfully 🎉",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

      await getSinglePost();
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

  // Like / Unlike
  const likeOnPost = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (!res.ok) throw new Error("Failed to toggle like");

      // Toggle state locally
      const newLikeState = !isLiked;
      setIsLiked(newLikeState);
      toast.success(newLikeState ? "Liked" : "UnLiked");

      // Refresh likes count
      await getSinglePost();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex gap-2 items-center">
      <h1 className="text-zinc-700 font-bold">{post?.likes.length || 0}</h1>

      <button
        onClick={likeOnPost}
        className="text-red-500 hover:text-red-700 cursor-pointer"
      >
        {isLiked ? <BiSolidLike size={24} /> : <BiLike size={24} />}
      </button>

      {userId === postId && (
        <button className="cursor-pointer" onClick={deletePost}>
          <RiDeleteBin6Line size={24} className="text-[#f42e2e]" />
        </button>
      )}

      <button
        onClick={() => setIsOpen(true)}
        className="text-blue-500 hover:text-blue-700 cursor-pointer"
      >
        <IoMdEye size={24} />
      </button>

      <Dialog id={id} isOpen={isOpen} setIsOpen={setIsOpen} />
    </div>
  );
};

export default Interactions;
