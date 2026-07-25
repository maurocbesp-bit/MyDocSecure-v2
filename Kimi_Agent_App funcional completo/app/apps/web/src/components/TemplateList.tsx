"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileStack, FolderPlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { useT } from "./I18nProvider";
import { createLocalTemplateStorage, type StoredTemplate } from "@/lib/templateStorage";

export interface TemplateListItem {
  id: string;
  name: string;
  description: string;
  items: string[];
  createdAt: string;
  source: "server" | "inline";
}

interface TemplateCardProps {
  template: TemplateListItem;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  editing?: boolean;
  onInlineUpdate?: (template: StoredTemplate) => void;
  onCancelEdit?: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return iso;
  }
}

function TemplateCard({
  template,
  onDelete,
  onEdit,
  editing,
  onInlineUpdate,
  onCancelEdit,
}: TemplateCardProps) {
  const { t } = useT();
  const [editName, setEditName] = useState(template.name);
  const [editDescription, setEditDescription] = useState(template.description);
  const [editItems, setEditItems] = useState(template.items);

  useEffect(() => {
    setEditName(template.name);
    setEditDescription(template.description);
    setEditItems(template.items);
  }, [template, editing]);

  const handleAddItem = () => {
    setEditItems((prev) => [...prev, ""]);
  };

  const handleRemoveItem = (index: number) => {
    setEditItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, value: string) => {
    setEditItems((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleSave = () => {
    const trimmedName = editName.trim();
    const trimmedItems = editItems.map((i) => i.trim()).filter((i) => i.length > 0);
    if (trimmedName.length < 2 || trimmedItems.length === 0) return;

    const updated: StoredTemplate = {
      ...template,
      name: trimmedName,
      description: editDescription.trim(),
      items: trimmedItems,
      updatedAt: new Date().toISOString(),
    };
    onInlineUpdate?.(updated);
  };

  const sourceLabel = template.source === "server" ? t("templates.source.server") : t("templates.source.inline");
  const sourceClass =
    template.source === "server"
      ? "bg-slate-100 text-slate-600"
      : "bg-primary-50 text-primary-700";

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
            <FileStack className="h-5 w-5 text-primary-600" aria-hidden />
          </div>
          <div>
            <p className="font-medium text-slate-900">{template.name}</p>
            {template.description && <p className="text-sm text-slate-400">{template.description}</p>}
            <p className="mt-0.5 text-xs text-slate-400">
              {formatDate(template.createdAt)} · {template.items.length} {t("templates.documents")}
            </p>
          </div>
        </div>
        <span className={`badge ${sourceClass}`}>{sourceLabel}</span>
      </div>

      {editing ? (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div>
            <label className="label" htmlFor={`edit-name-${template.id}`}>
              {t("common.name")}
            </label>
            <input
              id={`edit-name-${template.id}`}
              className="input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor={`edit-desc-${template.id}`}>
              {t("templates.description")} <span className="text-slate-400">({t("common.optional")})</span>
            </label>
            <input
              id={`edit-desc-${template.id}`}
              className="input"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="label">{t("templates.items")}</label>
            <div className="space-y-2">
              {editItems.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    className="input flex-1"
                    value={item}
                    onChange={(e) => handleItemChange(index, e.target.value)}
                    placeholder={t("templates.itemsHint")}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="rounded-md p-2 text-slate-400 hover:bg-danger-50 hover:text-danger"
                    aria-label={t("common.delete")}
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddItem}
              className="mt-2 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              + {t("wizard.step3.addDocument")}
            </button>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={onCancelEdit}>
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSave}
              disabled={editName.trim().length < 2 || editItems.filter((i) => i.trim().length > 0).length === 0}
            >
              {t("common.save")}
            </button>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-1.5">
            {template.items.slice(0, 5).map((item, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-600" aria-hidden />
                {item}
              </li>
            ))}
            {template.items.length > 5 && (
              <li className="text-sm text-slate-400">
                +{template.items.length - 5} {t("common.more")}
              </li>
            )}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/cases/new"
              className="btn-primary inline-flex items-center gap-1.5 text-sm"
            >
              <FolderPlus className="h-4 w-4" aria-hidden />
              {t("templates.useInCase")}
            </Link>
            {template.source === "inline" && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit?.(template.id)}
                  className="btn-secondary inline-flex items-center gap-1.5 text-sm"
                >
                  <Pencil className="h-4 w-4" aria-hidden />
                  {t("common.edit")}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(template.id)}
                  className="btn-secondary inline-flex items-center gap-1.5 text-sm text-danger hover:bg-danger-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  {t("common.delete")}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function TemplateList({
  serverTemplates,
  companyId,
}: {
  serverTemplates: TemplateListItem[];
  companyId: string;
}) {
  const { t } = useT();
  const storage = useMemo(() => createLocalTemplateStorage(companyId), [companyId]);
  const [inlineTemplates, setInlineTemplates] = useState<StoredTemplate[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setInlineTemplates(storage.list());
  }, [storage]);

  const templates = useMemo(() => {
    const combined: TemplateListItem[] = [
      ...serverTemplates,
      ...inlineTemplates.map((t) => ({ ...t, source: "inline" as const })),
    ];
    combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return combined;
  }, [serverTemplates, inlineTemplates]);

  const handleDelete = (id: string) => {
    if (!window.confirm(t("templates.deleteConfirm"))) return;
    storage.remove(id);
    setInlineTemplates(storage.list());
  };

  const handleInlineUpdate = (updated: StoredTemplate) => {
    const list = storage.list().map((item) => (item.id === updated.id ? updated : item));
    try {
      window.localStorage.setItem(`mydocsecure-templates-${companyId}`, JSON.stringify(list));
    } catch {
      // ignore storage errors
    }
    setInlineTemplates(list);
    setEditingId(null);
  };

  if (templates.length === 0) {
    return (
      <div className="card px-6 py-12 text-center">
        <p className="text-sm text-slate-400">{t("templates.empty")}</p>
        <Link href="/cases/new" className="btn-primary mt-4 inline-flex items-center gap-2">
          <Plus className="h-4.5 w-4.5" aria-hidden />
          {t("templates.new")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {templates.map((tpl) => (
        <TemplateCard
          key={tpl.id}
          template={tpl}
          onDelete={tpl.source === "inline" ? handleDelete : undefined}
          onEdit={tpl.source === "inline" ? setEditingId : undefined}
          editing={editingId === tpl.id}
          onInlineUpdate={handleInlineUpdate}
          onCancelEdit={() => setEditingId(null)}
        />
      ))}
    </div>
  );
}
