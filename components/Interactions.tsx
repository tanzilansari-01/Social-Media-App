"use client"
import { RiDeleteBin6Line } from "react-icons/ri";
import { IoMdEye } from "react-icons/io";
import { useEffect, useState } from "react";
import Dialog from "./Dialog";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { BiLike, BiSolidLike } from "react-icons/bi";
import { FaRegComment } from "react-icons/fa";
import CommentDialog from "./CommentDialog";

const Interactions = ({ id }: { id: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [postId, setPostId] = useState<string | undefined>();
  const [userId, setUserId] = useState<string | undefined>();
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [post, setPost] = useState<any>();
  const [isCommentOpen, setIsCommentOpen] = useState<boolean>(false)

  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user?.id) setUserId(user.id);
  }, [user]);

  const getSinglePost = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`);
      const data = await res.json();
      setPost(data.post);
      setPostId(data.post.user.userId);
      setIsLiked(data.post.likes.includes(user?.id));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSinglePost();
  }, [id, user?.id]);

  // const deletePost = async () => {
  //   const toastId = toast.loading("Deleting post...");
  //   try {
  //     const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
  //     const data = await res.json();

  //     if (!res.ok) {
  //       toast.update(toastId, {
  //         render: data.message || "Error deleting post",
  //         type: "error",
  //         isLoading: false,
  //         autoClose: 3000,
  //       });
  //       return;
  //     }

  //     toast.update(toastId, {
  //       render: data.message || "Post deleted successfully 🎉",
  //       type: "success",
  //       isLoading: false,
  //       autoClose: 3000,
  //     });

  //     await getSinglePost();
  //   } catch (error) {
  //     toast.update(toastId, {
  //       render: "Something went wrong!",
  //       type: "error",
  //       isLoading: false,
  //       autoClose: 3000,
  //     });
  //     console.error(error);
  //   }
  // };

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
        render: "Post deleted successfully!",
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

  const likeOnPost = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: 'like',
          userId
        }),
      });

      if (!res.ok) throw new Error("Failed to toggle like");

      const newLikeState = !isLiked;
      setIsLiked(newLikeState);
      toast.success(newLikeState ? "Liked" : "UnLiked");

      await getSinglePost();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex flex-col gap-2 ">
      <div className="flex gap-2">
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
          onClick={() => setIsCommentOpen(!isCommentOpen)}
          className="text-[#676861] hover:text-[#434340] cursor-pointer"
        >
          <FaRegComment size={24} />
        </button>

        <button
          onClick={() => setIsOpen(true)}
          className="text-blue-500 hover:text-blue-700 cursor-pointer"
        >
          <IoMdEye size={24} />
        </button>
      </div>

      <Dialog id={id} isOpen={isOpen} setIsOpen={setIsOpen} />
      <CommentDialog isOpen={isCommentOpen} setIsOpen={setIsCommentOpen} id={id} userId={userId} />
    </div>
  );
};

export default Interactions;
