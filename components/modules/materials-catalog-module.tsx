"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  FolderTree,
  Layers,
  Package,
  PackagePlus,
  Plus,
  Sparkles,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MaterialThumb } from "@/components/modules/material-image-upload";
import { MaterialDetailDrawer } from "@/components/modules/material-detail-drawer";
import { MaterialEditDialog } from "@/components/modules/material-edit-dialog";
import {
  createCategory,
  createSubCategory,
  getMaterialsCatalogTree,
  type CatalogTreeMaterial,
} from "@/lib/mock-api/catalog";
import { updateMaterial, deleteMaterial } from "@/lib/mock-api/materials";
import { MaterialDeleteDialog } from "@/components/modules/material-delete-dialog";
import type { MaterialEditInput } from "@/lib/validations/material-edit";
import { getMaterialDetail } from "@/services/modules.service";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

type CatalogData = ReturnType<typeof getMaterialsCatalogTree>;

type Props = {
  data: CatalogData;
  /** Portal prefix, e.g. `/super-admin` or `""` for admin */
  basePath?: string;
};

const ACCENTS = [
  { bar: "bg-teal-600", soft: "bg-teal-50", ring: "ring-teal-600/30", text: "text-teal-800" },
  { bar: "bg-sky-600", soft: "bg-sky-50", ring: "ring-sky-600/30", text: "text-sky-800" },
  { bar: "bg-amber-600", soft: "bg-amber-50", ring: "ring-amber-600/30", text: "text-amber-900" },
  { bar: "bg-rose-600", soft: "bg-rose-50", ring: "ring-rose-600/30", text: "text-rose-800" },
  { bar: "bg-violet-600", soft: "bg-violet-50", ring: "ring-violet-600/30", text: "text-violet-800" },
];

type DialogMode = "category" | "subcategory" | null;

export function MaterialsCatalogModule({ data, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const materialsNewHref = basePath
    ? `${basePath}/materials/new`
    : "/materials/new";
  const [moduleData, setModuleData] = useState(data);
  const [selectedId, setSelectedId] = useState(data.tree[0]?.id ?? "");
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentCategoryId, setParentCategoryId] = useState(data.tree[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function refresh() {
    const next = getMaterialsCatalogTree();
    setModuleData(next);
    if (!next.tree.some((c) => c.id === selectedId)) {
      setSelectedId(next.tree[0]?.id ?? "");
    }
  }

  const detail = viewId ? getMaterialDetail(viewId) : null;
  const editDetail = editId ? getMaterialDetail(editId) : null;
  const deleteDetail = deleteId ? getMaterialDetail(deleteId) : null;

  function handleEditSave(id: string, values: MaterialEditInput) {
    try {
      updateMaterial(id, values);
      refresh();
      setEditId(null);
      toast.success("Material updated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update material",
      );
    }
  }

  function handleDelete(id: string) {
    try {
      deleteMaterial(id);
      refresh();
      setDeleteId(null);
      setViewId(null);
      toast.success("Material deleted");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete material",
      );
    }
  }

  const selected = moduleData.tree.find((c) => c.id === selectedId) ?? null;
  const selectedIndex = Math.max(
    0,
    moduleData.tree.findIndex((c) => c.id === selectedId),
  );
  const accent = ACCENTS[selectedIndex % ACCENTS.length];

  function openDialog(mode: DialogMode) {
    setName("");
    setDescription("");
    setParentCategoryId(selectedId || moduleData.tree[0]?.id || "");
    setDialog(mode);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (dialog === "category") {
        const created = createCategory({ name, description });
        refresh();
        setSelectedId(created.id);
        toast.success(`${created.name} category added.`);
      } else if (dialog === "subcategory") {
        const created = createSubCategory({
          categoryId: parentCategoryId,
          name,
          description,
        });
        refresh();
        setSelectedId(parentCategoryId);
        toast.success(`${created.name} sub category added.`);
      }
      setDialog(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="module-page">
      <ModuleHeader
        title="Materials Catalog"
        description="Browse categories, sub categories, and materials in one place."
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Materials" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => openDialog("category")}>
              <FolderTree className="h-4 w-4" />
              Add Category
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => openDialog("subcategory")}
              disabled={moduleData.tree.length === 0}
            >
              <Layers className="h-4 w-4" />
              Add Sub Category
            </Button>
            <Link href={materialsNewHref}>
              <Button size="sm" disabled={moduleData.tree.length === 0}>
                <PackagePlus className="h-4 w-4" />
                Add Material
              </Button>
            </Link>
          </div>
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Categories"
          value={String(moduleData.cards.categories)}
          icon={FolderTree}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Sub Categories"
          value={String(moduleData.cards.subCategories)}
          icon={Layers}
          tone="warning"
          index={1}
        />
        <SummaryCard
          label="Materials"
          value={String(moduleData.cards.materials)}
          icon={Package}
          tone="success"
          index={2}
        />
        <SummaryCard
          label="Active Categories"
          value={String(moduleData.cards.activeCategories)}
          icon={Sparkles}
          tone="neutral"
          index={3}
        />
      </section>

      {moduleData.tree.length === 0 ? (
        <EmptyState onAdd={() => openDialog("category")} />
      ) : (
        <div className="space-y-5">
          <div className="flex gap-3 overflow-x-auto pb-1">
            {moduleData.tree.map((category, index) => {
              const tone = ACCENTS[index % ACCENTS.length];
              const active = category.id === selectedId;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedId(category.id)}
                  className={cn(
                    "card-3d min-w-[180px] shrink-0 px-4 py-3 text-left",
                    active
                      ? cn("shadow-[var(--shadow-lift)] ring-2", tone.soft, tone.ring)
                      : "card-3d-interactive",
                  )}
                >
                  <div className={cn("mb-2 h-1.5 w-10 rounded-full", tone.bar)} />
                  <div className={cn("text-sm font-semibold", active && tone.text)}>
                    {category.name}
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    {category.subCategoryCount} sub · {category.materialCount} materials
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div
                  className={cn(
                    "card-3d card-3d-static p-5",
                    accent.soft,
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className={cn("text-lg font-semibold tracking-tight", accent.text)}>
                        {selected.name}
                      </div>
                      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                        {selected.description ||
                          "Category overview with nested sub categories and materials."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <MetaChip label="Sub categories" value={selected.subCategories.length} />
                      <MetaChip
                        label="Materials"
                        value={
                          selected.subCategories.reduce(
                            (sum, s) => sum + s.materials.length,
                            0,
                          ) + selected.ungroupedMaterials.length
                        }
                      />
                    </div>
                  </div>
                </div>

                {selected.subCategories.length === 0 &&
                selected.ungroupedMaterials.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No sub categories or materials in this category yet.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => openDialog("subcategory")}
                      >
                        <Plus className="h-4 w-4" />
                        Add Sub Category
                      </Button>
                      <Link href={materialsNewHref}>
                        <Button>
                          <Plus className="h-4 w-4" />
                          Add Material
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : null}

                {selected.subCategories.map((sub, subIndex) => (
                  <SubCategoryBoard
                    key={sub.id}
                    name={sub.name}
                    description={sub.description}
                    materials={sub.materials}
                    accentIndex={selectedIndex + subIndex}
                    onView={setViewId}
                  />
                ))}

                {selected.ungroupedMaterials.length > 0 ? (
                  <SubCategoryBoard
                    name="Ungrouped"
                    description="Materials in this category without a sub category."
                    materials={selected.ungroupedMaterials}
                    accentIndex={selectedIndex + 3}
                    onView={setViewId}
                  />
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      )}

      <Dialog
        open={dialog != null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent>
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>
                {dialog === "category" ? "Add Category" : "Add Sub Category"}
              </DialogTitle>
              <DialogDescription>
                {dialog === "category"
                  ? "Top-level grouping for materials."
                  : "Nest a sub category under an existing category."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              {dialog === "subcategory" ? (
                <div>
                  <Label className="mb-1.5">Parent Category *</Label>
                  <select
                    className={selectClass}
                    value={parentCategoryId}
                    onChange={(e) => setParentCategoryId(e.target.value)}
                    required
                  >
                    {moduleData.tree.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              <div>
                <Label className="mb-1.5">
                  {dialog === "category" ? "Category Name *" : "Sub Category Name *"}
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    dialog === "category" ? "e.g. Plywood" : "e.g. Marine Grade"
                  }
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5">Description</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional short description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDialog(null)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving || !name.trim()}>
                {saving ? "Saving…" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <MaterialDetailDrawer
        open={!!viewId && !!detail}
        detail={detail}
        onClose={() => setViewId(null)}
        onEdit={() => {
          if (viewId) {
            setEditId(viewId);
            setViewId(null);
          }
        }}
        onDelete={() => {
          if (viewId) {
            setDeleteId(viewId);
            setViewId(null);
          }
        }}
      />

      <MaterialEditDialog
        open={!!editId && !!editDetail}
        material={editDetail?.material ?? null}
        onClose={() => setEditId(null)}
        onSave={handleEditSave}
      />

      <MaterialDeleteDialog
        open={!!deleteId && !!deleteDetail}
        material={deleteDetail?.material ?? null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function MetaChip({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-full border border-black/5 bg-white/80 px-3 py-1 font-medium text-slate-700 shadow-sm">
      {value} {label}
    </span>
  );
}

function SubCategoryBoard({
  name,
  description,
  materials,
  accentIndex,
  onView,
}: {
  name: string;
  description: string;
  materials: CatalogTreeMaterial[];
  accentIndex: number;
  onView: (id: string) => void;
}) {
  const tone = ACCENTS[accentIndex % ACCENTS.length];

  return (
    <section className="overflow-hidden card-3d card-3d-static">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className={cn("h-8 w-1.5 rounded-full", tone.bar)} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight">{name}</h3>
            <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {materials.length} items
            </span>
          </div>
          {description ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {materials.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-muted-foreground">
          No materials in this sub category yet.
        </div>
      ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {materials.map((m, i) => (
            <motion.button
              key={m.id}
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.24) }}
              onClick={() => onView(m.id)}
              className="card-3d card-3d-interactive group p-3 text-left"
            >
              <div className="flex items-start gap-3">
                <MaterialThumb
                  imageUrl={m.imageUrl}
                  imageEmoji={m.imageEmoji}
                  category={name}
                  name={m.name}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium group-hover:text-primary">
                    {m.name}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {m.brand} · {m.sku}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge value={m.status} />
                    <span className="text-[11px] text-muted-foreground">
                      GST {m.gstPercent}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/70 pt-3 text-[11px]">
                <div>
                  <div className="text-muted-foreground">Purchase</div>
                  <div className="font-medium">{formatINR(m.purchasePrice)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Selling</div>
                  <div className="font-medium">{formatINR(m.sellingPrice)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Stock</div>
                  <div className="font-medium">
                    {m.stock.toLocaleString("en-IN")} {m.unit}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FolderTree className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold">Start your materials catalog</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Add a category first, then nest sub categories and materials under it.
      </p>
      <Button className="mt-5" onClick={onAdd}>
        <Plus className="h-4 w-4" />
        Add Category
      </Button>
    </div>
  );
}

const selectClass = "field-control";
