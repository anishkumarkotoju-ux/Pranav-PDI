export async function compressImageFile(
  file: File,
  maxWidth = 960,
  quality = 0.78
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const MAX_VIDEO_BYTES = 14 * 1024 * 1024; // ~14 MB raw -> ~18.7 MB base64 (within Gemini inline limit)

export interface VideoUploadResult {
  previewUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
  sizeMb: string;
  durationSec: number | null;
}

export async function readVideoFile(file: File): Promise<VideoUploadResult> {
  const lowerName = file.name.toLowerCase();
  const isVideoMime =
    file.type.startsWith('video/') ||
    /\.(mp4|mov|webm|m4v|3gp|mpeg|mpg)$/.test(lowerName);

  if (!isVideoMime) {
    throw new Error('Please choose a valid video file (MP4, MOV, WebM, or 3GP).');
  }

  if (file.size > MAX_VIDEO_BYTES) {
    const actualMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `Video is ${actualMb} MB. Please keep clips under 14 MB (around 10–25 seconds) for fast AI inspection.`
    );
  }

  const mimeType =
    file.type && file.type.startsWith('video/')
      ? file.type
      : lowerName.endsWith('.webm')
        ? 'video/webm'
        : lowerName.endsWith('.mov')
          ? 'video/quicktime'
          : 'video/mp4';

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read video file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx <= 0) {
        reject(new Error('Invalid video encoding.'));
        return;
      }
      resolve(dataUrl.slice(commaIdx + 1));
    };
    reader.readAsDataURL(file);
  });

  const previewUrl = URL.createObjectURL(file);

  const durationSec = await new Promise<number | null>((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    const timer = window.setTimeout(() => resolve(null), 2000);
    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      resolve(Number.isFinite(video.duration) ? Math.round(video.duration) : null);
    };
    video.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    video.src = previewUrl;
  });

  return {
    previewUrl,
    base64,
    mimeType,
    fileName: file.name,
    sizeMb: (file.size / (1024 * 1024)).toFixed(1),
    durationSec,
  };
}

