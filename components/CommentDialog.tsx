"use client"
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { RiDeleteBin6Line } from "react-icons/ri";

const CommentDialog = ({ isOpen, setIsOpen, id, userId }: { isOpen: boolean, setIsOpen: any, id: any, userId: any }) => {
    const [comment, setComment] = useState<string>("")
    const [allPost, setAllPost] = useState<any>([]);

    const getSinglePost = async () => {
        try {
            const res = await fetch(`/api/posts/${id}`);
            const data = await res.json();
            setAllPost(data.post.comments)
        } catch (error) {
            console.log(error);
        }
    };

    const postComment = async () => {
        try {
            await fetch(`/api/posts/${id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    action: "comment",
                    userId: userId,
                    text: comment,
                })
            })
            toast.success("Comment added")
            await getSinglePost()
        } catch (error) {
            console.log(error)
        }
    }

    const deleteComment = async (commentId: string) => {
        try {
            const res = await fetch(`/api/posts/${id}`, {
                method: "DELETE",
                body: JSON.stringify({
                    action: "deleteComment",
                    commentId: commentId,
                }),
            });

            if (res.ok) {
                toast.success("Comment deleted");
                await getSinglePost();
            } else {
                toast.error("Failed to delete comment");
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        getSinglePost()
    }, [])

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
                onClick={() => setIsOpen(false)}
            ></div>

            <div className="relative flex flex-col gap-4 bg-white p-6 rounded shadow-lg w-96 z-10">
                <h1 className="text-2xl text-zinc-800 font-bold">Add comment</h1>
                <div className="flex flex-col gap-2">
                    <input onChange={e => { setComment(e.target.value) }} value={comment} type="text" placeholder="Comment!" className="outline-0 px-2 py-2 border border-zinc-800 rounded" />
                    <button
                        onClick={() => { postComment() }}
                        className="px-4 py-2 bg-red-500 rounded hover:bg-red-600 cursor-pointer text-white"
                    >
                        Post
                    </button>
                </div>
                {allPost.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {allPost.map((comment: any, index: number) => (
                            <div
                                key={index}
                                className="flex justify-between px-5 py-2 rounded hover:bg-zinc-300"
                            >
                                <div>{comment.text}</div>

                                {userId === comment.userId && (
                                    <button
                                        onClick={() => deleteComment(comment._id)}
                                        className="text-red-500 cursor-pointer"
                                    >
                                        <RiDeleteBin6Line size={24} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-zinc-600 font-bold">No comments yet</p>
                )}
                <div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
;

export default CommentDialog;
