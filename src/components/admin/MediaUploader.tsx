"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";

import { uploadMediaAction } from "@/app/admin/actions";

type MediaUploaderProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  kind: "image" | "pdf";
  placeholder?: string;
};

export function MediaUploader({
  label,
  value,
  onChange,
  folder,
  kind,
  placeholder,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append("kind", kind);

      const result = await uploadMediaAction(formData);
      if (!result.ok) {
        setError(result.error);
      } else {
        onChange(result.url);
      }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2.5">
      <label className="field-label">{label}</label>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "https://..."}
          className="field flex-1"
          dir="ltr"
        />

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept={
              kind === "pdf"
                ? "application/pdf"
                : "image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
            }
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="btn btn-ghost min-h-[2.4rem] px-3 py-1.5 text-[11px] whitespace-nowrap"
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                Uploading…
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" aria-hidden />
                Upload {kind === "pdf" ? "PDF" : "image"}
              </>
            )}
          </button>
          {value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label={`Clear ${label}`}
              className="grid h-[2.4rem] w-[2.4rem] place-items-center border border-line text-muted transition-colors hover:border-ink hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-accent">
          {error}
        </p>
      ) : null}

      {value && kind === "image" ? (
        <div className="mt-2 border border-line bg-paper p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className="max-h-40 w-auto object-contain"
          />
        </div>
      ) : null}

      {value && kind === "pdf" ? (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 font-mono text-[11px] text-ink-soft underline underline-offset-4 hover:text-accent"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden />
          Open current PDF
        </a>
      ) : null}
    </div>
  );
}
