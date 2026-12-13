import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Upload } from "lucide-react";
import api from "../../config/api";
import { useApp } from "../../context/AppContext";
import { Button } from "./Button";

const UploadButton = ({ folderId = null, onUploaded, className = "" }) => {
  const inputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const { refreshUser } = useApp();

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { data: session } = await api.post("/api/drive/files/upload-session", {
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        folderId,
      });

      if (session.mode === "object") {
        const formData = new FormData();
        Object.entries(session.form.fields).forEach(([key, value]) => formData.append(key, value));
        formData.append("file", file);

        const response = await fetch(session.form.url, { method: "POST", body: formData });
        if (!response.ok) {
          throw new Error("The file could not be uploaded to object storage.");
        }

        await api.post("/api/drive/files/complete", {
          key: session.key,
          name: session.name,
          mimeType: session.mimeType,
          size: session.size,
          folderId,
        });
      } else {
        const formData = new FormData();
        formData.append("file", file);
        if (folderId) formData.append("folderId", folderId);
        await api.post("/api/drive/files", formData);
      }

      toast.success("File uploaded.");
      await refreshUser();
      await onUploaded?.();
    } catch (error) {
      toast.error(error.response?.data?.error || "Unable to upload the file.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        aria-label="Choose a file to upload"
      />
      <Button
        variant="primary"
        icon={Upload}
        className={className}
        isLoading={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        <span className="truncate">{isUploading ? "Uploading..." : "Upload Files"}</span>
      </Button>
    </>
  );
};

export default UploadButton;
