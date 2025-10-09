import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post, { IUser } from "@/models/Post";
import cloudinary from "@/lib/cloudinary";

export async function GET() {
  try {
    await connectDB()
    const posts = await Post.find()
    return Response.json({ posts })
  } catch (error) {
    console.log(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = (await req.json()) as {
      title: string;
      desc: string;
      imageBase64?: string;
      likes?: string[];
      user: IUser
    };

    const { title, desc, imageBase64, likes, user } = body;

    if (!title || !desc) {
      return NextResponse.json(
        { message: "Title and description are required" },
        { status: 400 }
      );
    }

    let uploadedUrl: string | undefined;
    let public_id: string | undefined;

    if (imageBase64) {
      const uploadedResponse = await cloudinary.uploader.upload(imageBase64 as string, {
        folder: 'social-app',
      });
      uploadedUrl = uploadedResponse.secure_url;
      public_id = uploadedResponse.public_id;
      console.log(uploadedResponse)
    }

    const post = await Post.create({
      title,
      desc,
      imageUrl: uploadedUrl,
      imagePublicId: public_id,
      likes,
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        userId: user.userId,
        imageUrl: user.imageUrl
      }
    });

    post.save()

    console.log("Incoming body.user:", user);

    return NextResponse.json(
      { message: "Post created successfully", post },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}
