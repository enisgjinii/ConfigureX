"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SaveDesignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: { name: string; description?: string; folder?: string }) => void;
  initialName?: string;
  initialDescription?: string;
  initialFolder?: string;
}

export function SaveDesignDialog({
  open,
  onOpenChange,
  onSave,
  initialName,
  initialDescription,
  initialFolder,
}: SaveDesignDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [folder, setFolder] = useState("");

  useEffect(() => {
    if (open) {
      setName(initialName || "");
      setDescription(initialDescription || "");
      setFolder(initialFolder || "");
    }
  }, [open, initialName, initialDescription, initialFolder]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      folder: folder.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Save Design</DialogTitle>
          <DialogDescription>
            Save this configuration for quick access later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground">Design Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My product configuration"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes about materials, camera, lighting..."
              className="mt-1"
              rows={3}
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Folder (optional)</label>
            <Input
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              placeholder="Spring campaign"
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
