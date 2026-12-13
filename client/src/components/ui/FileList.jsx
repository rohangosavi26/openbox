import React from "react";
import {
  Download,
  File,
  FileArchive,
  FileImage,
  FileText,
  FileVideo,
  Link2,
  Pencil,
  RotateCcw,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { formatBytes, formatDate } from "../../utils/drive";

const getFileIcon = (file) => {
  const extension = file.name?.split(".").pop()?.toLowerCase();
  const icons = {
    pdf: [FileText, "text-rose-500 bg-rose-50"],
    doc: [FileText, "text-blue-500 bg-blue-50"],
    docx: [FileText, "text-blue-500 bg-blue-50"],
    png: [FileImage, "text-orange-500 bg-orange-50"],
    jpg: [FileImage, "text-orange-500 bg-orange-50"],
    jpeg: [FileImage, "text-orange-500 bg-orange-50"],
    mp4: [FileVideo, "text-indigo-500 bg-indigo-50"],
    zip: [FileArchive, "text-amber-500 bg-amber-50"],
  };
  return icons[extension] || [File, "text-gray-500 bg-gray-100"];
};

const ActionButton = ({ label, icon: Icon, onClick, danger = false }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition ${
      danger
        ? "text-red-600 hover:bg-red-50"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`}
  >
    <Icon className="size-4 shrink-0" />
    <span className="text-xs">{label}</span>
  </button>
);

const FileName = ({ file, onPreview }) => (
  onPreview ? (
    <button
      type="button"
      onClick={() => onPreview(file)}
      className="block max-w-full truncate text-left text-sm font-medium text-slate-800 hover:text-brand-700 hover:underline"
      title={`Preview ${file.name}`}
    >
      {file.name}
    </button>
  ) : (
    <p className="truncate text-sm font-medium text-slate-800" title={file.name}>{file.name}</p>
  )
);

const FileList = ({
  files = [],
  loading = false,
  emptyMessage = "No files found.",
  onPreview,
  onDownload,
  onShare,
  onCopyLink,
  onRevokeShare,
  onTrash,
  onRestore,
  onDelete,
  onRename,
}) => {
  const hasActions = [onDownload, onShare, onCopyLink, onRevokeShare, onTrash, onRestore, onDelete, onRename]
    .some(Boolean);

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading files...</div>;
  }

  if (!files.length) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">{emptyMessage}</div>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="divide-y divide-slate-100 lg:hidden">
        {files.map((file) => {
          const [Icon, iconStyle] = getFileIcon(file);
          return (
            <article key={file.id} className="space-y-3 p-3 sm:p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <FileName file={file} onPreview={onPreview} />
                  <p className="truncate text-xs text-slate-500">{file.folder_name || "My files"} · {formatBytes(file.size)}</p>
                  <p className="truncate text-xs text-slate-400">{formatDate(file.updated_at || file.created_at || file.trashed_at)}</p>
                </div>
                {file.share_token && <Link2 className="size-4 shrink-0 text-brand-600" aria-label="Shared by link" />}
              </div>
              {hasActions && (
                <div className="flex flex-wrap gap-1">
                  {onDownload && <ActionButton label="Download" icon={Download} onClick={() => onDownload(file)} />}
                  {onRename && <ActionButton label="Rename" icon={Pencil} onClick={() => onRename(file)} />}
                  {onShare && <ActionButton label="Share" icon={Share2} onClick={() => onShare(file)} />}
                  {onCopyLink && file.share_token && <ActionButton label="Copy link" icon={Link2} onClick={() => onCopyLink(file)} />}
                  {onRevokeShare && file.share_token && <ActionButton label="Revoke link" icon={X} onClick={() => onRevokeShare(file)} danger />}
                  {onTrash && <ActionButton label="Move to trash" icon={Trash2} onClick={() => onTrash(file)} danger />}
                  {onRestore && <ActionButton label="Restore" icon={RotateCcw} onClick={() => onRestore(file)} />}
                  {onDelete && <ActionButton label="Delete forever" icon={X} onClick={() => onDelete(file)} danger />}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Last modified</th>
              <th className="px-4 py-3 font-medium">File size</th>
              <th className="px-4 py-3 font-medium">Sharing</th>
              {hasActions && <th className="px-4 py-3 font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {files.map((file) => {
              const [Icon, iconStyle] = getFileIcon(file);
              return (
                <tr key={file.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
                        <Icon className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <FileName file={file} onPreview={onPreview} />
                        <p className="truncate text-xs text-slate-400">{file.folder_name || "My files"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatDate(file.updated_at || file.created_at || file.trashed_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatBytes(file.size)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{file.share_token ? "Link access" : "Private"}</td>
                  {hasActions && (
                    <td className="whitespace-nowrap px-3 py-2">
                      <div className="flex items-center gap-1">
                        {onDownload && <ActionButton label="Download" icon={Download} onClick={() => onDownload(file)} />}
                        {onRename && <ActionButton label="Rename" icon={Pencil} onClick={() => onRename(file)} />}
                        {onShare && <ActionButton label="Share" icon={Share2} onClick={() => onShare(file)} />}
                        {onCopyLink && file.share_token && <ActionButton label="Copy link" icon={Link2} onClick={() => onCopyLink(file)} />}
                        {onRevokeShare && file.share_token && <ActionButton label="Revoke link" icon={X} onClick={() => onRevokeShare(file)} danger />}
                        {onTrash && <ActionButton label="Trash" icon={Trash2} onClick={() => onTrash(file)} danger />}
                        {onRestore && <ActionButton label="Restore" icon={RotateCcw} onClick={() => onRestore(file)} />}
                        {onDelete && <ActionButton label="Delete" icon={X} onClick={() => onDelete(file)} danger />}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FileList;
