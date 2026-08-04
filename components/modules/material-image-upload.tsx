"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/helpers";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;
const MAX_BYTES = 5 * 1024 * 1024;

export type MaterialImageValue = {
  url: string;
  name: string;
  size: number;
};

type Props = {
  value: MaterialImageValue | null;
  onChange: (value: MaterialImageValue | null) => void;
  className?: string;
  compact?: boolean;
};

export function MaterialImageUpload({
  value,
  onChange,
  className,
  compact = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  function openPicker() {
    inputRef.current?.click();
  }

  function validateAndRead(file: File) {
    const typeOk =
      ALLOWED_TYPES.has(file.type.toLowerCase()) ||
      ALLOWED_EXT.test(file.name);
    if (!typeOk) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Maximum file size is 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        url: String(reader.result || ""),
        name: file.name,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) validateAndRead(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndRead(file);
  }

  return (
    <>
      <div className={cn("space-y-3", className)}>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onFileChange}
        />

        {!value ? (
          <motion.button
            type="button"
            onClick={openPicker}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            whileHover={{ y: -2 }}
            className={cn(
              "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition",
              compact ? "min-h-[180px] py-6" : "min-h-[260px] py-8",
              dragging
                ? "border-primary bg-primary/10"
                : "border-border bg-muted/20 hover:border-primary/60 hover:bg-primary/5",
            )}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ImagePlus className="h-6 w-6" />
            </div>
            <div className="text-sm font-semibold">Click to Upload Image</div>
            <div className="mt-1 text-xs text-muted-foreground">or</div>
            <div className="mt-1 text-sm font-medium text-primary">
              Drag & Drop Image Here
            </div>
            <div className="mt-4 space-y-1 text-[11px] text-muted-foreground">
              <p>Supported Formats: JPG, PNG, WEBP</p>
              <p>Maximum Size: 5 MB</p>
            </div>
          </motion.button>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Material Image Preview
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-soft)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value.url}
                alt={value.name}
                className={cn(
                  "w-full object-cover",
                  compact ? "h-44" : "h-56",
                )}
              />
              <div className="absolute inset-0 flex items-center justify-center gap-3 bg-slate-950/55 opacity-0 transition group-hover:opacity-100">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={openPicker}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Change Image
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => setConfirmRemove(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Image
                </Button>
              </div>
            </motion.div>
            <div className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs">
              <div className="truncate font-medium">{value.name}</div>
              <div className="mt-0.5 text-muted-foreground">
                {formatBytes(value.size)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={openPicker}>
                Change Image
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-danger"
                onClick={() => setConfirmRemove(true)}
              >
                Remove Image
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove Image</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this material image?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmRemove(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                onChange(null);
                setConfirmRemove(false);
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function MaterialThumb({
  imageUrl,
  imageEmoji,
  category,
  name,
  className,
}: {
  imageUrl?: string;
  imageEmoji?: string;
  category?: string;
  name: string;
  className?: string;
}) {
  const fallback =
    imageEmoji ||
    (category === "Cement"
      ? "🧱"
      : category === "Iron"
        ? "🔩"
        : category === "Fertilizer"
          ? "🌱"
          : "📦");

  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name}
        className={cn(
          "h-10 w-10 rounded-lg border border-border object-cover shadow-sm",
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted/40 text-lg",
        className,
      )}
      aria-hidden
    >
      {fallback}
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
