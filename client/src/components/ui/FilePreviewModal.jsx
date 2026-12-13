import React, { useCallback, useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import api from "../../config/api";
import { downloadFile as downloadStoredFile, formatBytes } from "../../utils/drive";

const getPreviewKind = (mimeType = "") => {
  const type = mimeType.toLowerCase();
  if (type.startsWith("image/")) return "image";
  if (type === "application/pdf") return "pdf";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (
    type.startsWith("text/") ||
    ["application/json", "application/xml", "application/javascript"].includes(type)
  ) {
    return "text";
  }
  return null;
};

const PreviewContent = ({ file, fileEndpoint, previewKind, onDownload }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(previewKind));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!previewKind) return undefined;

    let cancelled = false;
    let objectUrl = "";

    api.get(fileEndpoint, { responseType: "blob" })
      .then(async ({ data }) => {
        const blob = new Blob([data], { type: file.mime_type || data.type });
        if (previewKind === "text") {
          const content = await blob.text();
          if (!cancelled) setTextContent(content);
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) {
          setPreviewUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load this preview. Try downloading the file.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, fileEndpoint, previewKind]);

  if (!file) return null;

  return (
    <div className="min-h-64">
      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
          Loading preview...
        </div>
      ) : error ? (
        <div className="flex min-h-64 items-center justify-center text-center text-sm text-red-600">
          {error}
        </div>
      ) : previewKind === "image" && previewUrl ? (
        <div className="flex min-h-64 items-center justify-center">
          <img src={previewUrl} alt={file.name} className="max-h-[72vh] max-w-full object-contain" />
        </div>
      ) : previewKind === "pdf" && previewUrl ? (
        <iframe title={`Preview of ${file.name}`} src={previewUrl} className="h-[72vh] w-full rounded-lg bg-white" />
      ) : previewKind === "video" && previewUrl ? (
        <div className="flex min-h-64 items-center justify-center">
          <video src={previewUrl} controls className="max-h-[72vh] max-w-full" />
        </div>
      ) : previewKind === "audio" && previewUrl ? (
        <div className="flex min-h-64 items-center justify-center">
          <audio src={previewUrl} controls className="w-full max-w-xl" />
        </div>
      ) : previewKind === "text" ? (
        <pre className="max-h-[72vh] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-white p-4 text-xs leading-6 text-slate-800 sm:text-sm">
          {textContent}
        </pre>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-slate-600">Preview is not available for this file type.</p>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Download className="size-4" />
            Download file
          </button>
        </div>
      )}
    </div>
  );
};

const FilePreviewModal = ({ file, endpoint, onClose }) => {
  const [downloadError, setDownloadError] = useState("");
  const previewKind = getPreviewKind(file?.mime_type);
  const fileEndpoint = endpoint || (file ? `/api/drive/files/${file.id}/download` : "");
  const handleClose = useCallback(() => {
    setDownloadError("");
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!file) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [file, handleClose]);

  if (!file) return null;

  const handleDownload = async () => {
    setDownloadError("");
    try {
      await downloadStoredFile(fileEndpoint, file.original_name || file.name);
    } catch {
      setDownloadError("Unable to download this file.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="file-preview-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 id="file-preview-title" className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {file.name}
            </h2>
            <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
            {downloadError && <p role="alert" className="text-xs text-red-600">{downloadError}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="size-4" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close preview"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-5" />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-3 sm:p-5">
          <PreviewContent
            key={file.id}
            file={file}
            fileEndpoint={fileEndpoint}
            previewKind={previewKind}
            onDownload={handleDownload}
          />
        </div>
      </section>
    </div>
  );
};

export default FilePreviewModal;
