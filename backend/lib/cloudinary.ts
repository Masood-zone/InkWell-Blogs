import { v2 as cloudinary } from "cloudinary";

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  url: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  created_at?: string;
  original_filename?: string;
}

let configured = false;
let clockOffsetMs = 0;
let clockOffsetCheckedAt = 0;

function ensureConfigured() {
  if (configured) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials are missing from environment (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)"
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  configured = true;
}

/**
 * Cloudinary rejects signatures whose timestamp drifts too far from its
 * server clock. Measure the offset once and reuse it for 5 minutes.
 */
async function getUploadTimestamp(): Promise<number> {
  const now = Date.now();
  const offsetTtlMs = 5 * 60 * 1000;

  if (clockOffsetCheckedAt && now - clockOffsetCheckedAt < offsetTtlMs) {
    return Math.floor((now + clockOffsetMs) / 1000);
  }

  try {
    const response = await fetch("https://api.cloudinary.com", {
      method: "HEAD",
      cache: "no-store",
    });
    const cloudinaryDate = response.headers.get("date");

    if (cloudinaryDate) {
      const serverTime = new Date(cloudinaryDate).getTime();
      if (!Number.isNaN(serverTime)) {
        clockOffsetMs = serverTime - now;
        clockOffsetCheckedAt = now;
      }
    }
  } catch (error) {
    console.warn("Could not check Cloudinary server time:", error);
  }

  return Math.floor((Date.now() + clockOffsetMs) / 1000);
}

export async function uploadImageBuffer(args: {
  buffer: Buffer;
  folder?: string;
  filename?: string;
}): Promise<CloudinaryUploadResult> {
  ensureConfigured();

  const timestamp = await getUploadTimestamp();

  const result = await new Promise<CloudinaryUploadResult>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: args.folder ?? "signal-ledger/uploads",
          filename_override: args.filename,
          resource_type: "image",
          timestamp,
          unique_filename: true,
          use_filename: true,
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(uploadResult as CloudinaryUploadResult);
        }
      );

      stream.end(args.buffer);
    }
  );

  return {
    public_id: result.public_id,
    secure_url: result.secure_url,
    url: result.url,
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
    created_at: result.created_at,
    original_filename: result.original_filename,
  };
}