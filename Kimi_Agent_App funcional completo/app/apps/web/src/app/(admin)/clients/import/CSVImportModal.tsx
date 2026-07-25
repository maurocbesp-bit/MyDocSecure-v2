"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { CSVUploader } from "@/components/ui/CSVUploader";
import { importClientsCSVAction } from "@/server/actions/clients";

interface CSVImportModalProps {
  onClose: () => void;
}

export function CSVImportModal({ onClose }: CSVImportModalProps) {
  const router = useRouter();
  const [csv, setCsv] = useState("");
  const [preview, setPreview] = useState<string[][]>([]);

  const [state, submitAction, isPending] = useActionState(
    async (_prev: unknown) => {
      const result = await importClientsCSVAction({ csv });
      if (result.ok && result.imported && result.imported > 0) {
        router.push(`/clients?success=clients-imported&count=${result.imported}`);
        return result;
      }
      return result;
    },
    null
  );

  const handleUpload = (content: string) => {
    setCsv(content);
    const lines = content.split("\n").filter((l) => l.trim());
    const rows = lines
      .slice(0, 4)
      .map((l) => l.split(",").map((v) => v.trim().replace(/^"|"$/g, "")));
    setPreview(rows);
  };

  const downloadTemplate = () => {
    const blob = new Blob(["nombre,email,telefono,empresa,pais,notas\n"], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla-clientes.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const errorMessage = state && "error" in state ? state.error : undefined;
  const errors = state && "errors" in state ? state.errors : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-[720px] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Importar clientes desde CSV</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form action={submitAction} className="space-y-4">
          {!csv ? (
            <CSVUploader onUpload={handleUpload} />
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Vista previa (primeras 3 filas):
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      {preview[0]?.map((h, i) => (
                        <th key={i} className="p-2 text-left">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.slice(1).map((row, i) => (
                      <tr key={i} className="border-b">
                        {row.map((cell, j) => (
                          <td key={j} className="p-2">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-mdl bg-danger-50 p-3 text-sm text-danger">
              {errorMessage}
            </div>
          )}
          {errors && errors.length > 0 && (
            <ul className="max-h-32 overflow-auto rounded-mdl bg-warning-50 p-3 text-sm text-warning">
              {errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}

          <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={downloadTemplate}
              className="text-sm text-primary-600 hover:underline"
            >
              Descargar plantilla CSV
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!csv || isPending}
                className="btn btn-primary"
              >
                {isPending ? "Importando..." : "Importar clientes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
