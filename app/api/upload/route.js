import { handleUpload } from '@vercel/blob/client';
import { isAdmin } from '@/lib/auth';
import { json } from '@/lib/api';

export const dynamic = 'force-dynamic';

const ALLOWED = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

// Files go from the browser straight to Vercel Blob, so large videos are not limited by
// the server's request size. This route only checks that the person is signed in.
export async function POST(request) {
  const admin = await isAdmin();
  try {
    const body = await request.json();
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!admin) throw new Error('Please sign in.');
        return {
          allowedContentTypes: ALLOWED,
          maximumSizeInBytes: 2 * 1024 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return json(result);
  } catch (error) {
    return json({ error: error.message || 'Upload failed.' }, 400);
  }
}
