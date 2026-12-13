import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";

const RenameItemModal = ({ item, onClose, onSave, loading = false }) => {
  const [name, setName] = useState(item?.name || "");

  if (!item) return null;

  const itemLabel = item.type === "folder" ? "folder" : "file";
  const handleSubmit = async (event) => {
    event.preventDefault();
    const newName = name.trim();
    if (!newName || newName === item.name) return;
    await onSave(newName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-item-title"
        className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl sm:p-5"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="rename-item-title" className="text-base font-semibold text-slate-900">
              Rename {itemLabel}
            </h2>
            <p className="mt-1 text-xs text-slate-500">Choose a new name for this {itemLabel}.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X className="size-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={255}
            autoFocus
            required
          />
          <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
            <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={loading}
              disabled={!name.trim() || name.trim() === item.name}
              className="w-full sm:w-auto"
            >
              Save name
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default RenameItemModal;
