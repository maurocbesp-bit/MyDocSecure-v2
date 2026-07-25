"use client";

import { useState, useCallback } from "react";
import { Upload } from "lucide-react";

interface CSVUploaderProps {
  onUpload: (content: string) => void;
}

export function CSVUploader({ onUpload }: CSVUploaderProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (file.type !== "text/csv" && !file.name.endsWith(".csv")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        onUpload(text);
      };
      reader.readAsText(file);
    },
    [onUpload]
  );

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      }}
      className={`card flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-8 transition-colors ${
        dragOver ? "border-primary-500 bg-primary-50" : "border-slate-300"
      }`}
    >
      <Upload className="h-8 w-8 text-slate-400" />
      <span className="text-sm text-slate-600">
        Arrastra un archivo CSV o haz clic para seleccionar
      </span>
      <input
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </label>
  );
}
