import type { NextApiRequest, NextApiResponse } from 'next';
import cloudinary from '@/lib/cloudinary';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const fileStr = req.body.imageUrl; 
      const uploadedResponse = await cloudinary.uploader.upload(fileStr, {
        folder: 'social-app',
      });

      res.status(200).json({ url: uploadedResponse.secure_url });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Upload failed' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
