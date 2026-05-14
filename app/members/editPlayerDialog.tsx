"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X } from "lucide-react";
import { updatePlayer, type Player } from "@/services/players";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

type Props = {
  player: Player;
  onSuccess?: () => void;
  trigger: React.ReactNode;
};

const getPublicId = (url: string) => {
  const parts = url.split("/");
  const uploadIndex = parts.indexOf("upload");
  if (uploadIndex === -1) return null;
  const afterUpload = parts.slice(uploadIndex + 1);
  const withoutVersion = afterUpload[0]?.match(/^v\d+$/)
    ? afterUpload.slice(1)
    : afterUpload;
  return withoutVersion.join("/").replace(/\.[^.]+$/, "");
};

const deleteFromCloudinary = async (photoUrl: string) => {
  const publicId = getPublicId(photoUrl);
  if (!publicId) return;

  await fetch("/api/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId }),
  });
};

export default function EditPlayerDialog({
  player,
  onSuccess,
  trigger,
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(player.name);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(player.photo_url);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isActive, setIsActive] = useState(player.is_active);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSizeMB = 10;
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`Photo must be under ${maxSizeMB}MB`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setPhotoRemoved(false);
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreview(null);
    setPhotoRemoved(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setLoading(true);

    try {
      let photo_url = player.photo_url;
      if (selectedFile) {
        if (player.photo_url) await deleteFromCloudinary(player.photo_url);

        const formData = new FormData();
        formData.append("file", selectedFile);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        photo_url = data.url;
      }

      if (photoRemoved && player.photo_url) {
        await deleteFromCloudinary(player.photo_url);
        photo_url = null;
      }

      const updatePromise = updatePlayer(player.id, {
        name: name.trim().toUpperCase(),
        photo_url,
        is_active: isActive,
      }, player.name);

      toast.promise(updatePromise, {
        loading: "Saving changes...",
        success: "Player updated!",
        error: "Failed to update player",
      });

      await updatePromise;

      setOpen(false);
      setSelectedFile(null);
      setPhotoRemoved(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) {
      setName(player.name);
      setPreview(player.photo_url);
      setSelectedFile(null);
      setPhotoRemoved(false);
    }
    setOpen(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-sm" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Edit Player</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Name */}
          <div className="space-y-1">
            <Label>
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. JOHN"
            />
          </div>

          {/* Photo */}
          <div className="space-y-2">
            <Label>
              Photo{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>

            {preview ? (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImagePreviewOpen(true)}
                  className="focus:outline-none"
                >
                  <img
                    src={preview}
                    alt="Preview"
                    className="h-20 w-20 rounded-full object-cover border shrink-0 hover:opacity-80 transition"
                  />
                </button>
                <p className="text-xs text-muted-foreground truncate max-w-[160px] text-center">
                  {selectedFile ? selectedFile.name : "Current photo"}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3 w-3" />
                    Change
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs text-red-500 hover:text-red-600 gap-1"
                    onClick={handleRemovePhoto}
                  >
                    <X className="h-3 w-3" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/40 transition"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">
                  Click to select a photo
                </p>
                <p className="text-xs text-muted-foreground/50">Max 2MB</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_active"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(!!checked)}
            />
            <Label
              htmlFor="is_active"
              className="text-sm font-medium leading-none cursor-pointer"
            >
              Active Player
            </Label>
          </div>
          <Button onClick={handleSave} disabled={loading} className="w-full">
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
      <Dialog open={imagePreviewOpen} onOpenChange={setImagePreviewOpen}>
        <DialogContent
          className="max-w-screen max-h-screen w-screen h-screen p-0 border-0 bg-black/90 shadow-none flex items-center justify-center"
          aria-describedby={undefined}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Image Preview</DialogTitle>
          </DialogHeader>
          <img
            src={preview ?? ""}
            alt="Fullscreen Preview"
            className="max-w-full max-h-screen object-contain"
            onClick={() => setImagePreviewOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
