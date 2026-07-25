"use client";

import { useState } from "react";
import Link from "next/link";
import { CSVImportModal } from "./import/CSVImportModal";

export function ClientListActions() {
  const [importOpen, setImportOpen] = useState(false);

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => setImportOpen(true)}
        className="btn btn-secondary"
      >
        Importar CSV
      </button>
      <Link href="/clients/new" className="btn btn-primary">
        Nuevo cliente
      </Link>
      {importOpen && <CSVImportModal onClose={() => setImportOpen(false)} />}
    </div>
  );
}
