import Post from "@/models/Post";
import connectDB from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    const { id } = await params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post }, { status: 200 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ message: "Server error", error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: { id: string } }) {
  try {
    await connectDB();

    const { params } = await context;
    const postId = params.id;

    const post = await Post.findById(postId);
    if (!post) return NextResponse.json({ message: "Post not found" }, { status: 404 });

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const { commentId, action } = body as any;

    if (action === "deleteComment" && commentId) {
      const originalCount = post.comments.length;
      post.comments = post.comments.filter((c: any) => c._id.toString() !== commentId);

      if (post.comments.length === originalCount) {
        return NextResponse.json({ error: "Comment not found" }, { status: 404 });
      }

      await post.save();
      return NextResponse.json({ success: true, post });
    }

    if (post.imagePublicId) {
      await cloudinary.uploader.destroy(post.imagePublicId);
    }

    await Post.findByIdAndDelete(postId);
    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to delete post" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();

    const { id } = await context.params;
    const body = await request.json();
    const { userId, action, text } = body;

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (action === "like") {
      if (post.likes.includes(userId)) {
        post.likes = post.likes.filter((uid: string) => uid !== userId);
      } else {
        post.likes.push(userId);
      }
    }

    if (action === "comment") {
      if (!text) {
        return NextResponse.json({ error: "Missing comment text" }, { status: 400 });
      }

      if (!post.comments) post.comments = [];

      post.comments.push({
        userId,
        text,
        createdAt: new Date(),
      });
    }

    await post.save();

    return NextResponse.json({ post }, { status: 200 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
