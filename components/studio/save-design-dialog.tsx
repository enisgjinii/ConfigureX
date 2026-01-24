"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  existingFolders?: string[];
}

export function SaveDesignDialog({
  open,
  onOpenChange,
  onSave,
  initialName,
  initialDescription,
  initialFolder,
  existingFolders = [],
}: SaveDesignDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string>("__none");
  const [newFolder, setNewFolder] = useState("");

  useEffect(() => {
    if (open) {
      setName(initialName || "");
      setDescription(initialDescription || "");
      if (initialFolder && initialFolder.trim()) {
        setSelectedFolder(initialFolder.trim());
      } else {
        setSelectedFolder("__none");
      }
      setNewFolder("");
    }
  }, [open, initialName, initialDescription, initialFolder]);

  const handleSave = () => {
    if (!name.trim()) return;
    let folderValue: string | undefined = undefined;
    if (selectedFolder === "__new") {
      folderValue = newFolder.trim() || undefined;
    } else if (selectedFolder !== "__none") {
      folderValue = selectedFolder;
    }
    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      folder: folderValue,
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
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Folder (optional)</label>
            <div className="flex gap-2">
              <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                <SelectTrigger className="flex-1 h-9 text-xs">
                  <SelectValue placeholder="Select folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">No folder</SelectItem>
                  {Array.from(new Set(existingFolders.filter(Boolean))).sort((a, b) => a.localeCompare(b)).map((f) => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                  <SelectItem value="__new">Create new…</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {selectedFolder === "__new" && (
              <Input
                value={newFolder}
                onChange={(e) => setNewFolder(e.target.value)}
                placeholder="New folder name"
                className="mt-1"
              />
            )}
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
