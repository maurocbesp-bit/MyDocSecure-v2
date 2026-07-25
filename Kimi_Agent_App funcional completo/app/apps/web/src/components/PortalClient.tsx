"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  CheckCircle2,
  FileText,
  Send,
  ShieldCheck,
  Download,
  PartyPopper,
} from "lucide-react";
import { sendPortalMessageAction } from "@/server/actions/messages";
import type { DocumentStatus } from "@mydocsecure/shared";
import { useT } from "./I18nProvider";

export interface PortalDoc {
  id: string;
  caseItemId: string | null;
  originalName: string;
  status: DocumentStatus;
  rejectionReason: string | null;
  version: number;
}

export interface PortalItem {
  id: string;
  title: string;
}

export interface PortalMessage {
  id: string;
  senderType: string;
  senderName: string;
  body: string;
  createdAtLabel: string;
}

interface Props {
  token: string;
  companyName: string;
  primaryColor: string;
  caseTitle: string;
  dueDateLabel: string | null;
  maxFileMb: number;
  items: PortalItem[];
  documents: PortalDoc[];
  messages: PortalMessage[];
}

export function PortalClient(props: Props) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploadingItem, setUploadingItem] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [feedback, setFeedback] = useState<{ itemId: string; type: "ok" | "err"; text: string } | null>(null);
  const [messageBody, setMessageBody] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string | null>(null);

  const docForItem = (itemId: string) =>
    props.documents.filter((d) => d.caseItemId === itemId).sort((a, b) => b.version - a.version)[0];

  const total = props.items.length;
  const done = props.items.filter((i) => {
    const d = docForItem(i.id);
    return d && ["sent", "in_review", "approved"].includes(d.status);
  }).length;
  const missing = total - done;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const complete = total > 0 && missing === 0;

  const triggerUpload = (itemId: string) => {
    uploadTargetRef.current = itemId;
    fileInputRef.current?.click();
  };

  const onFilePicked = (file: File | null) => {
    if (!file || !uploadTargetRef.current) return;
    const itemId = uploadTargetRef.current;
    setUploadingItem(itemId);
    setProgress(0);
    setFeedback(null);

    const fd = new FormData();
    fd.set("token", props.token);
    fd.set("caseItemId", itemId);
    fd.set("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/portal/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setUploadingItem(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      try {
        const res = JSON.parse(xhr.responseText) as { ok: boolean; error?: string; maxFileMb?: number };
        if (res.ok) {
          setFeedback({ itemId, type: "ok", text: t("portal.upload.success") });
          router.refresh();
        } else if (res.error === "tooLarge") {
          setFeedback({ itemId, type: "err", text: `${t("portal.upload.tooLarge")} ${res.maxFileMb ?? props.maxFileMb} MB.` });
        } else if (res.error === "invalidType") {
          setFeedback({ itemId, type: "err", text: t("portal.upload.invalidType") });
        } else {
          setFeedback({ itemId, type: "err", text: t("error.generic") });
        }
      } catch {
        setFeedback({ itemId, type: "err", text: t("error.generic") });
      }
    };
    xhr.onerror = () => {
      setUploadingItem(null);
      setFeedback({ itemId, type: "err", text: t("error.generic") });
    };
    xhr.send(fd);
  };

  const sendMessage = () => {
    const body = messageBody.trim();
    if (!body) return;
    setMessageBody("");
    startTransition(async () => {
      await sendPortalMessageAction(props.token, body);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Progresso — visível e simples (Princípio dos 15 segundos) */}
      <section className="card p-5" aria-live="polite">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-800">{t("portal.progress")}</p>
          <p className="text-sm font-semibold" style={{ color: props.primaryColor }}>
            {done}/{total}
          </p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: props.primaryColor }}
          />
        </div>
        {complete ? (
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-success-50 p-4">
            <PartyPopper className="h-5 w-5 shrink-0 text-success" aria-hidden />
            <div>
              <p className="font-medium text-success">{t("portal.completed")}</p>
              <p className="mt-0.5 text-sm text-success/80">{t("portal.completedBody")}</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            {missing === 1 ? t("portal.missing.singular") : t("portal.missing")} {missing}{" "}
            {t("portal.documentsUnit")}.
          </p>
        )}
      </section>

      {/* Lista de documentos — uma ação principal por item */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
        onChange={(e) => onFilePicked(e.target.files?.[0] ?? null)}
      />
      <section className="space-y-3">
        {props.items.map((item) => {
          const doc = docForItem(item.id);
          const isUploading = uploadingItem === item.id;
          const needsUpload = !doc || doc.status === "rejected";
          return (
            <div key={item.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      doc && !needsUpload ? "bg-success-50" : "bg-slate-100"
                    }`}
                  >
                    {doc && !needsUpload ? (
                      <CheckCircle2 className="h-5 w-5 text-success" aria-hidden />
                    ) : (
                      <FileText className="h-5 w-5 text-slate-400" aria-hidden />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    {doc && !needsUpload && (
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {doc.originalName} · {t(`docStatus.${doc.status}`)}
                      </p>
                    )}
                  </div>
                </div>
                {needsUpload && (
                  <button
                    type="button"
                    onClick={() => triggerUpload(item.id)}
                    disabled={isUploading}
                    className="btn-primary"
                    style={{ backgroundColor: props.primaryColor }}
                  >
                    <Upload className="h-4.5 w-4.5" aria-hidden />
                    {isUploading ? `${progress}%` : t("portal.upload.cta")}
                  </button>
                )}
                {doc && !needsUpload && (
                  <a href={`/api/documents/${doc.id}/download?portal=${props.token}`} className="btn-secondary !min-h-[40px] px-4 py-2 text-xs">
                    <Download className="h-3.5 w-3.5" aria-hidden />
                    {t("common.download")}
                  </a>
                )}
              </div>

              {doc?.status === "rejected" && (
                <div className="mt-3 rounded-xl bg-danger-50 p-4">
                  <p className="text-sm font-medium text-danger">{t("portal.rejected.help")}</p>
                  <p className="mt-1 text-sm text-danger/90">{doc.rejectionReason}</p>
                </div>
              )}

              {isUploading && (
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${progress}%`, backgroundColor: props.primaryColor }}
                  />
                </div>
              )}

              {feedback?.itemId === item.id && (
                <p
                  role="status"
                  className={`mt-3 rounded-xl px-4 py-2.5 text-sm ${
                    feedback.type === "ok" ? "bg-success-50 text-success" : "bg-danger-50 text-danger"
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <p className="text-center text-xs text-slate-400">
        {t("portal.upload.hint")} · {t("portal.upload.maxSize")}: {props.maxFileMb} MB
      </p>

      {/* Mensagens */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          {t("portal.messages.title")}
        </h2>
        <div className="card p-4 sm:p-5">
          <ul className="space-y-3">
            {props.messages.length === 0 && (
              <li className="py-3 text-center text-sm text-slate-400">{t("portal.messages.empty")}</li>
            )}
            {props.messages.map((m) => (
              <li
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.senderType === "client" ? "ml-auto text-white" : "mr-auto bg-slate-100 text-slate-800"
                }`}
                style={m.senderType === "client" ? { backgroundColor: props.primaryColor } : undefined}
              >
                <p className={`text-[11px] ${m.senderType === "client" ? "text-white/70" : "text-slate-400"}`}>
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
              style={{ backgroundColor: props.primaryColor }}
              disabled={pending || !messageBody.trim()}
              onClick={sendMessage}
              aria-label={t("messages.send")}
            >
              <Send className="h-4.5 w-4.5" aria-hidden />
            </button>
          </div>
        </div>
      </section>

      {/* Confiança visível */}
      <footer className="flex flex-col items-center gap-1.5 pb-6 pt-2 text-center">
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-accent-600" aria-hidden />
          {t("portal.trust.line")} {props.companyName}.
        </p>
        <p className="text-[11px] text-slate-300">{t("portal.poweredBy")}</p>
      </footer>
    </div>
  );
}
