"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Box, Copy, Folder, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useSavedDesigns, type SavedDesign } from "@/hooks/use-saved-designs";

export default function StudioProjectsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.uid ?? "anonymous";
  const {
    designs,
    duplicateDesign,
    deleteDesign,
    renameDesign,
    reorderDesigns,
  } = useSavedDesigns(userId);

  const [query, setQuery] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFolder, setEditFolder] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const filteredDesigns = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return designs;
    return designs.filter((d) => {
      return (
        d.name.toLowerCase().includes(q) ||
        d.modelName.toLowerCase().includes(q) ||
        (d.folder || "").toLowerCase().includes(q)
      );
    });
  }, [designs, query]);

  const groupedDesigns = useMemo(() => {
    const groups: Record<string, SavedDesign[]> = {};
    filteredDesigns.forEach((design) => {
      const key = design.folder?.trim() || "Uncategorized";
      if (!groups[key]) groups[key] = [];
      groups[key].push(design);
    });

    Object.values(groups).forEach((group) => {
      group.sort((a, b) => b.updatedAt - a.updatedAt);
    });

    return Object.entries(groups).sort(([a], [b]) =>
      a.localeCompare(b),
    );
  }, [filteredDesigns]);

  const openEdit = (design: SavedDesign) => {
    setEditId(design.id);
    setEditName(design.name);
    setEditDescription(design.description || "");
    setEditFolder(design.folder || "");
    setEditOpen(true);
  };

  const handleRename = async () => {
    if (!editId || !editName.trim()) return;
    await renameDesign(editId, {
      name: editName.trim(),
      description: editDescription.trim() || undefined,
      folder: editFolder.trim() || undefined,
    });
    setEditOpen(false);
  };

  const handleDropReorder = (folder: string, items: SavedDesign[], overId: string) => {
    if (!dragId || dragId === overId) return;
    const orderedIds = items.map((d) => d.id);
    const fromIndex = orderedIds.indexOf(dragId);
    const toIndex = orderedIds.indexOf(overId);
    if (fromIndex === -1 || toIndex === -1) return;

    orderedIds.splice(fromIndex, 1);
    orderedIds.splice(toIndex, 0, dragId);
    reorderDesigns(folder, orderedIds);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Projects</h1>
            <p className="text-sm text-muted-foreground">
              Load, duplicate, organize, and manage your saved designs.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search designs"
            />
          </div>
        </div>

        {designs.length === 0 ? (
          <div className="border border-dashed border-border/60 rounded-2xl p-10 text-center text-muted-foreground">
            No saved projects yet. Create a design in Studio and press Save.
          </div>
        ) : groupedDesigns.length === 0 ? (
          <div className="border border-dashed border-border/60 rounded-2xl p-10 text-center text-muted-foreground">
            No projects match your search.
          </div>
        ) : (
          <div className="space-y-10">
            {groupedDesigns.map(([folder, items]) => (
              <section key={folder}>
                <div className="flex items-center gap-2 mb-4">
                  <Folder className="h-4 w-4 text-muted-foreground" />
                  <h2 className="text-lg font-semibold">{folder}</h2>
                  <Badge variant="secondary" className="text-xs">
                    {items.length}
                  </Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((design) => (
                    <div
                      key={design.id}
                      draggable={!query}
                      onDragStart={(event) => {
                        setDragId(design.id);
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", design.id);
                      }}
                      onDragOver={(event) => {
                        if (query) return;
                        event.preventDefault();
                        setDragOverId(design.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === design.id) {
                          setDragOverId(null);
                        }
                      }}
                      onDrop={(event) => {
                        if (query) return;
                        event.preventDefault();
                        handleDropReorder(folder, items, design.id);
                        setDragId(null);
                        setDragOverId(null);
                      }}
                      onDragEnd={() => {
                        setDragId(null);
                        setDragOverId(null);
                      }}
                      className={`border border-border/60 rounded-2xl p-4 bg-card/40 hover:bg-card/60 transition-colors ${
                        dragOverId === design.id && dragId !== design.id
                          ? "ring-2 ring-primary/50"
                          : ""
                      } ${query ? "cursor-default" : "cursor-move"}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative w-16 h-16 rounded-xl bg-muted overflow-hidden flex items-center justify-center shrink-0">
                          {design.thumbnail ? (
                            <Image
                              src={design.thumbnail}
                              alt={design.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <Box className="h-6 w-6 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold truncate">
                            {design.name}
                          </h3>
                          <p className="text-xs text-muted-foreground truncate">
                            {design.modelName}
                          </p>
                          {design.description && (
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                              {design.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
                        <span>Updated {formatDate(design.updatedAt)}</span>
                        <span className="uppercase">.{design.extension}</span>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={() => router.push(`/studio?design=${design.id}`)}
                        >
                          Load
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => duplicateDesign(design.id)}
                        >
                          <Copy className="h-3.5 w-3.5 mr-1" />
                          Duplicate
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => openEdit(design)}
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-full text-destructive border-destructive/40 hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this project?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action is permanent and cannot be undone. The design
                                "{design.name}" will be removed from your projects.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deleteDesign(design.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Name</label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Project name"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Description</label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Notes about materials, camera, lighting..."
                className="mt-1"
                rows={3}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Folder</label>
              <Input
                value={editFolder}
                onChange={(e) => setEditFolder(e.target.value)}
                placeholder="Campaign name"
                className="mt-1"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename} disabled={!editName.trim()}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
