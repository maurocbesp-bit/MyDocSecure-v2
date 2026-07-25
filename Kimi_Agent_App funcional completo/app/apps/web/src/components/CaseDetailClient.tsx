"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  Download,
  Upload,
  Link2,
  Send,
  Archive,
  Eye,
  FileText,
  ShieldCheck,
} from "lucide-react";
import {
  transitionCaseAction,
  reviewDocumentAction,
  archiveDocumentAction,
  uploadStaffDocumentAction,
} from "@/server/actions/cases";
import { sendMessageAction } from "@/server/actions/messages";
import type { CaseStatus, DocumentStatus } from "@mydocsecure/shared";
import { useT } from "./I18nProvider";

export interface DetailDoc {
  id: string;
  caseItemId: string | null;
  originalName: string;
  size: number;
  status: DocumentStatus;
  version: number;
  rejectionReason: string | null;
  uploadedByName: string;
  uploadedByType: string;
  createdAt: string;
  sizeLabel: string;
}

export interface DetailItem {
  id: string;
  title: string;
}

export interface DetailMessage {
  id: string;
  senderType: string;
  senderName: string;
  body: string;
  createdAt: string;
  createdAtLabel: string;
}

interface Props {
  caseId: string;
  caseStatus: CaseStatus;
  portalLink: string | null;
  items: DetailItem[];
  documents: DetailDoc[];
  messages: DetailMessage[];
  canUpdate: boolean;
  canUpload: boolean;
  canDelete: boolean;
  canDownload: boolean;
}

const caseTransitions: Record<CaseStatus, Array<{ target: CaseStatus; key: string; style: string }>> = {
  draft: [
    { target: "active", key: "cases.detail.activate", style: "btn-primary" },
    { target: "cancelled", key: "cases.detail.cancelCase", style: "btn-secondary" },
  ],
  active: [
    { target: "in_progress", key: "cases.detail.startProgress", style: "btn-primary" },
    { target: "completed", key: "cases.detail.complete", style: "btn-success" },
    { target: "cancelled", key: "cases.detail.cancelCase", style: "btn-secondary" },
  ],
  in_progress: [
    { target: "completed", key: "cases.detail.complete", style: "btn-success" },
    { target: "cancelled", key: "cases.detail.cancelCase", style: "btn-secondary" },
  ],
  completed: [],
  cancelled: [],
};

export function CaseDetailClient(props: Props) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [uploadingItem, setUploadingItem] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string | null>(null);

  const docForItem = (itemId: string): DetailDoc | undefined =>
    props.documents
      .filter((d) => d.caseItemId === itemId)
      .sort((a, b) => b.version - a.version)[0];

  const refresh = () => router.refresh();

  const runTransition = (target: CaseStatus) => {
    startTransition(async () => {
      await transitionCaseAction(props.caseId, target);
      refresh();
    });
  };

  const runReview = (docId: string, decision: "approved" | "rejected") => {
    startTransition(async () => {
      await reviewDocumentAction(docId, decision, decision === "rejected" ? rejectReason : undefined);
      setRejectingId(null);
      setRejectReason("");
      refresh();
    });
  };

  const runArchive = (docId: string) => {
    startTransition(async () => {
      await archiveDocumentAction(docId);
      refresh();
    });
  };

  const triggerUpload = (itemId: string | null) => {
    uploadTargetRef.current = itemId;
    fileInputRef.current?.click();
  };

  const onFilePicked = (file: File | null) => {
    if (!file) return;
    setUploadingItem(uploadTargetRef.current ?? "general");
    const fd = new FormData();
    fd.set("caseId", props.caseId);
    if (uploadTargetRef.current) fd.set("caseItemId", uploadTargetRef.current);
    fd.set("file", file);
    startTransition(async () => {
      await uploadStaffDocumentAction(fd);
      setUploadingItem(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      refresh();
    });
  };

  const sendMessage = () => {
    const body = messageBody.trim();
    if (!body) return;
    setMessageBody("");
    startTransition(async () => {
      await sendMessageAction(props.caseId, body);
      refresh();
    });
  };

  const copyLink = async () => {
    if (!props.portalLink) return;
    try {
      await navigator.clipboard.writeText(props.portalLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponível — ignora
    }
  };

  return (
    <div className="space-y-6">
      {/* Ações do workflow do caso */}
      {props.canUpdate && caseTransitions[props.caseStatus].length > 0 && (
        <div className="flex flex-wrap gap-2">
          {caseTransitions[props.caseStatus].map((tr) => (
            <button
              key={tr.target}
              type="button"
              disabled={pending}
              onClick={() => runTransition(tr.target)}
              className={tr.style}
            >
              {t(tr.key)}
            </button>
          ))}
        </div>
      )}

      {/* Link do portal */}
      {props.portalLink && (
        <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50">
              <ShieldCheck className="h-5 w-5 text-accent-600" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800">{t("cases.detail.portalLink")}</p>
              <p className="truncate text-xs text-slate-400">{props.portalLink}</p>
            </div>
          </div>
          <button type="button" onClick={copyLink} className="btn-secondary shrink-0">
            <Link2 className="h-4.5 w-4.5" aria-hidden />
            {copied ? t("cases.detail.copied") : t("cases.detail.copyLink")}
          </button>
        </div>
      )}

      {/* Documentos solicitados */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          {t("cases.detail.documents")}
        </h2>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
          onChange={(e) => onFilePicked(e.target.files?.[0] ?? null)}
        />
        <div className="space-y-3">
          {props.items.length === 0 && (
            <p className="card px-5 py-8 text-center text-sm text-slate-400">
              {t("cases.detail.noDocuments")}
            </p>
          )}
          {props.items.map((item) => {
            const doc = docForItem(item.id);
            return (
              <div key={item.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                      <FileText className="h-5 w-5 text-slate-500" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{item.title}</p>
                      {doc ? (
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {doc.originalName} · {doc.sizeLabel} ·{" "}
                          {t("cases.detail.version")} {doc.version} · {doc.uploadedByName}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-slate-400">{t("docStatus.requested")}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {doc && (
                      <span className="badge bg-slate-100 text-slate-600">
                        {t(`docStatus.${doc.status}`)}
                      </span>
                    )}
                    {props.canUpload && (!doc || doc.status === "rejected") && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => triggerUpload(item.id)}
                        className="btn-secondary !min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden />
                        {uploadingItem === item.id ? t("common.loading") : t("common.upload")}
                      </button>
                    )}
                  </div>
                </div>

                {doc?.status === "rejected" && doc.rejectionReason && (
                  <p className="mt-3 rounded-xl bg-danger-50 px-4 py-2.5 text-sm text-danger">
                    {doc.rejectionReason}
                  </p>
                )}

                {doc && (props.canUpdate || props.canDownload || props.canDelete) && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-50 pt-3">
                    {props.canUpdate && doc.status === "sent" && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() =>
                          startTransition(async () => {
                            await reviewDocumentAction(doc.id, "approved");
                            refresh();
                          })
                        }
                        className="btn-success !min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        {t("cases.detail.approve")}
                      </button>
                    )}
                    {props.canUpdate && (doc.status === "sent" || doc.status === "in_review") && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setRejectingId(rejectingId === doc.id ? null : doc.id)}
                        className="btn-danger !min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                        {t("cases.detail.reject")}
                      </button>
                    )}
                    {props.canDownload && (
                      <a
                        href={`/api/documents/${doc.id}/download`}
                        className="btn-secondary !min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden />
                        {t("cases.detail.downloadLatest")}
                      </a>
                    )}
                    {props.canDelete && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => runArchive(doc.id)}
                        className="btn-secondary !min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden />
                        {t("documents.archive")}
                      </button>
                    )}
                  </div>
                )}

                {rejectingId === doc?.id && doc && (
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <label className="label" htmlFor={`reject-${doc.id}`}>
                      {t("cases.detail.rejectReason")}
                    </label>
                    <textarea
                      id={`reject-${doc.id}`}
                      rows={2}
                      className="input min-h-[64px]"
                      placeholder={t("cases.detail.rejectPlaceholder")}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        className="btn-secondary !min-h-[36px] px-3 py-1.5 text-xs"
                        onClick={() => setRejectingId(null)}
                      >
                        {t("common.cancel")}
                      </button>
                      <button
                        type="button"
                        className="btn-danger !min-h-[36px] px-3 py-1.5 text-xs"
                        disabled={pending || rejectReason.trim().length < 3}
                        onClick={() => runReview(doc.id, "rejected")}
                      >
                        {t("common.confirm")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Centro de mensagens */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          {t("cases.detail.messages")}
        </h2>
        <div className="card p-4 sm:p-5">
          <ul className="space-y-3">
            {props.messages.length === 0 && (
              <li className="py-4 text-center text-sm text-slate-400">
                {t("portal.messages.empty")}
              </li>
            )}
            {props.messages.map((m) => (
              <li
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.senderType === "user"
                    ? "ml-auto bg-primary-600 text-white"
                    : "mr-auto bg-slate-100 text-slate-800"
                }`}
              >
                <p className={`text-[11px] ${m.senderType === "user" ? "text-primary-100" : "text-slate-400"}`}>
                  {m.senderName} · {m.createdAtLabel}
                </p>
                <p className="mt-0.5 whitespace-pre-wrap">{m.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            <input
              className="input"
              placeholder={t("portal.messages.placeholder")}
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              aria-label={t("portal.messages.placeholder")}
            />
            <button
              type="button"
              className="btn-primary shrink-0"
              disabled={pending || !messageBody.trim()}
              onClick={sendMessage}
              aria-label={t("messages.send")}
            >
              <Send className="h-4.5 w-4.5" aria-hidden />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
