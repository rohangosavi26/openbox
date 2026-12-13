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

    const formData = new FormData();
    formData.append("file", file);
    if (folderId) formData.append("folderId", folderId);

    setIsUploading(true);
    try {
      await api.post("/api/drive/files", formData);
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
