import mongoose, { Schema, Document } from "mongoose";

export interface IUser {
    firstName: string;
    lastName: string;
    imageUrl: string;
    userId: string;
}

export interface IPost extends Document {
    title: string;
    desc: string;
    imageUrl?: string;
    imagePublicId?: string;
    likes: string[];
    comments: string[];
    user: IUser;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        imageUrl: { type: String, required: true },
        userId: { type: String, required: true },
    },
    { _id: false }
);

const PostSchema = new Schema<IPost>(
    {
        title: { type: String, required: true },
        desc: { type: String, required: true },
        imageUrl: { type: String, required: true },
        imagePublicId: { type: String },
        likes: [{ type: String }],
        comments: [
            {
                userId: { type: String, required: true },
                text: { type: String, required: true },
                createdAt: { type: Date, default: Date.now },
            }
        ],
        user: UserSchema,
    },
    { timestamps: true }
);

const Post = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema);

export default Post;
