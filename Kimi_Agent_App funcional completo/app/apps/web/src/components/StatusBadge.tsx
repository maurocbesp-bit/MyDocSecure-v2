import type { CaseStatus, DocumentStatus } from "@mydocsecure/shared";

const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600",
  active: "bg-primary-50 text-primary-700",
  in_progress: "bg-warning-50 text-warning",
  completed: "bg-success-50 text-success",
  cancelled: "bg-danger-50 text-danger",
  requested: "bg-slate-100 text-slate-600",
  sent: "bg-primary-50 text-primary-700",
  in_review: "bg-warning-50 text-warning",
  approved: "bg-success-50 text-success",
  rejected: "bg-danger-50 text-danger",
  archived: "bg-slate-100 text-slate-500",
};

export function StatusBadge({
  status,
  label,
}: {
  status: CaseStatus | DocumentStatus;
  label: string;
}) {
  return (
    <span className={`badge ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {label}
    </span>
  );
}
