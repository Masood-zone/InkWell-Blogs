"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { uploadImage, type UploadPurpose } from "@/api/uploads";
import { Icon } from "./button";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB — must match backend multer limit

const ACCEPT = {
  "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"],
};

export function ImageUpload({
  label,
  purpose,
  value,
  onChange,
  hint,
  aspectClass = "w-full h-36",
}: {
  label: string;
  purpose: UploadPurpose;
  /** Current image URL (empty string = no image) */
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  aspectClass?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejections: FileRejection[]) => {
      setError(null);

      if (rejections.length > 0) {
        const rejection = rejections[0];
        const tooLarge = rejection.errors.some((e) =>
          e.code === "file-too-large"
        );
        setError(
          tooLarge
            ? "File too large (max 5MB)"
            : "Only image files are supported"
        );
        return;
      }

      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      try {
        const uploaded = await uploadImage(file, purpose);
        onChange(uploaded.secure_url);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [purpose, onChange]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_SIZE,
    multiple: false,
    noClick: !!value,
    noKeyboard: !!value,
  });

  return (
    <div className="flex flex-col gap-2">
      <span className="font-sans text-xs font-semibold text-foreground">
        {label}
      </span>

      {value ? (
        <div className="relative group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Upload preview"
            className={`${aspectClass} object-cover rounded-md border border-border`}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-lowest/90 border border-border text-muted hover:text-danger hover:border-danger transition-colors"
          >
            <Icon name="close" className="text-[16px]" />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          role="button"
          aria-label={`Upload ${label}`}
          className={`rounded-md border border-dashed bg-surface-low p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-primary bg-primary-tint"
              : "border-border hover:border-outline"
          } ${uploading ? "pointer-events-none opacity-70" : ""}`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <>
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[24px] text-primary animate-spin"
              >
                progress_activity
              </span>
              <span className="font-sans text-sm text-muted">Uploading…</span>
            </>
          ) : (
            <>
              <Icon
                name="add_photo_alternate"
                className="text-[24px] text-primary"
              />
              <span className="font-sans text-sm text-muted">
                {isDragActive
                  ? "Drop to upload"
                  : "Drag & drop or choose a file"}
              </span>
              <span className="font-sans text-xs text-muted">
                JPG, PNG, WebP up to 5MB
              </span>
            </>
          )}
        </div>
      )}

      {hint && !error && (
        <span className="font-sans text-xs text-muted">{hint}</span>
      )}
      {error && (
        <span role="alert" className="font-sans text-xs text-danger">
          {error}
        </span>
      )}

      {!value && !uploading && (
        <button
          type="button"
          onClick={open}
          className="self-start rounded-full border border-border bg-surface-lowest px-3.5 py-1 font-sans text-xs font-semibold text-foreground hover:border-primary transition-colors"
        >
          Choose File
        </button>
      )}
    </div>
  );
}