import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { normalizeUrl } from '@/lib/normalize-url';

const API_ORIGIN = normalizeUrl(process.env.API_ORIGIN, 'http://localhost:5000');
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_WINDOW_MS = 15 * 60 * 1000;
const UPLOAD_LIMIT = 30;
const uploadHits = new Map();

function allowUpload(key) {
  const now = Date.now();
  const entry = uploadHits.get(key);
  if (!entry || now - entry.start > UPLOAD_WINDOW_MS) {
    uploadHits.set(key, { start: now, count: 1 });
    return true;
  }
  if (entry.count >= UPLOAD_LIMIT) return false;
  entry.count += 1;
  return true;
}

const ALLOWED = {
  'image/jpeg': { exts: ['.jpg', '.jpeg'], magic: [[0xff, 0xd8, 0xff]] },
  'image/png': { exts: ['.png'], magic: [[0x89, 0x50, 0x4e, 0x47]] },
  'image/webp': { exts: ['.webp'], magic: [[0x52, 0x49, 0x46, 0x46]] },
  'image/gif': { exts: ['.gif'], magic: [[0x47, 0x49, 0x46, 0x38]] },
  'image/avif': { exts: ['.avif'], magic: [] },
};

function matchesMagic(buffer, patterns) {
  if (!patterns.length) return true;
  return patterns.some((pattern) =>
    pattern.every((byte, i) => buffer[i] === byte)
  );
}

function detectMime(buffer) {
  for (const [mime, { magic }] of Object.entries(ALLOWED)) {
    if (magic.length && matchesMagic(buffer, magic)) return mime;
  }
  return null;
}

async function requireAdminSession(request) {
  const cookie = request.headers.get('cookie') || '';
  if (!cookie) return null;

  const res = await fetch(`${API_ORIGIN}/api/auth/get-session`, {
    headers: { cookie },
    cache: 'no-store',
  });
  if (!res.ok) return null;

  const session = await res.json();
  if (!session?.user || session.user.role !== 'admin') return null;
  return session;
}

export async function POST(request) {
  try {
    const session = await requireAdminSession(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateKey = session.user.id || request.headers.get('x-forwarded-for') || 'upload';
    if (!allowUpload(rateKey)) {
      return NextResponse.json(
        { error: 'Too many uploads. Please try again later.' },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (typeof file.size === 'number' && file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5 MB.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5 MB.' },
        { status: 400 }
      );
    }

    const detectedMime = detectMime(buffer);
    const claimedMime = file.type;
    const mime =
      detectedMime && ALLOWED[detectedMime]
        ? detectedMime
        : ALLOWED[claimedMime] && matchesMagic(buffer, ALLOWED[claimedMime].magic)
          ? claimedMime
          : null;

    // Reject SVG and any type we cannot verify from bytes (except empty-magic avif with matching claim).
    if (!mime || mime === 'image/svg+xml') {
      return NextResponse.json(
        {
          error:
            'Invalid file type. Only image files (JPG, PNG, WebP, GIF, AVIF) are allowed.',
        },
        { status: 400 }
      );
    }

    if (mime === 'image/avif' && claimedMime !== 'image/avif') {
      return NextResponse.json(
        { error: 'Invalid file type. Only image files (JPG, PNG, WebP, GIF, AVIF) are allowed.' },
        { status: 400 }
      );
    }

    const allowedExts = ALLOWED[mime].exts;
    let ext = path.extname(file.name || '').toLowerCase();
    if (!allowedExts.includes(ext)) {
      ext = allowedExts[0];
    }

    const cleanBase = path
      .basename(file.name || 'image', path.extname(file.name || ''))
      .replace(/[^a-zA-Z0-9-_]/g, '_')
      .toLowerCase()
      .slice(0, 64) || 'image';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const fileName = `${cleanBase}-${uniqueSuffix}${ext}`;

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/${fileName}`,
      fileName,
      size: buffer.length,
    });
  } catch (error) {
    console.error('File upload failed:', error);
    return NextResponse.json(
      { error: 'Failed to process file upload' },
      { status: 500 }
    );
  }
}
