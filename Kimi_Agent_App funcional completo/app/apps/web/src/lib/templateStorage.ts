// Camada de abstração para persistência de templates inline.
// Hoje usa localStorage apenas para UI imediata; los templates inline NO se
// sincronizan con el banco. Al crear un caso con plantilla inline, el caso se
// crea con template_id = NULL y los documentos se copian directamente al caso.
// En el futuro puede reemplazarse por una implementación de API sin modificar
// los componentes consumidores.

export interface StoredTemplate {
  id: string;
  name: string;
  description: string;
  items: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateStorage {
  list(): StoredTemplate[];
  findById(id: string): StoredTemplate | undefined;
  save(template: Omit<StoredTemplate, "id" | "createdAt" | "updatedAt">): StoredTemplate;
  remove(id: string): boolean;
}

function storageKey(companyId: string): string {
  return `mydocsecure-templates-${companyId}`;
}

export function createLocalTemplateStorage(companyId: string): TemplateStorage {
  const key = storageKey(companyId);

  return {
    list() {
      if (typeof window === "undefined") return [];
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as StoredTemplate[];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },

    findById(id) {
      return this.list().find((t) => t.id === id);
    },

    save(template) {
      if (typeof window === "undefined") {
        throw new Error("Cannot save template outside browser environment");
      }
      const now = new Date().toISOString();
      const stored: StoredTemplate = {
        ...template,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      const existing = this.list();
      const updated = [stored, ...existing];
      window.localStorage.setItem(key, JSON.stringify(updated));
      return stored;
    },

    remove(id) {
      if (typeof window === "undefined") return false;
      const existing = this.list();
      const filtered = existing.filter((t) => t.id !== id);
      if (filtered.length === existing.length) return false;
      window.localStorage.setItem(key, JSON.stringify(filtered));
      return true;
    },
  };
}
