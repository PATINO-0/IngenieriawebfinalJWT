import { useEffect, useState } from "react";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  Category,
  CategoryDTO,
} from "../services/categories";
import { getMe, Me } from "../services/profile";
import { getToken } from "../services/session";

export default function CategoriesView() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);

  const [me, setMe] = useState<Me|null>(null);
  const isAdmin = (me?.role ?? '') === 'admin';

  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState<CategoryDTO>({ name: "", image: "" });

  const [editingId, setEditingId] = useState<number|null>(null);
  const [editForm, setEditForm] = useState<CategoryDTO>({ name: "", image: "" });

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError(null);
      try {
        const [cats, user] = await Promise.all([
          listCategories(),
          getToken() ? getMe().catch(() => null) : Promise.resolve(null),
        ]);
        setItems(cats);
        setMe(user);
      } catch (e:any) {
        setError(e?.status === 401 ? "No autorizado" : "Error cargando categorías");
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const refresh = async () => {
    try { setItems(await listCategories()); } catch {/* ignore */ }
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCategory(createForm);
      setCreateForm({ name: "", image: "" });
      setCreating(false);
      await refresh();
    } catch (e:any) {
      alert(e?.data?.message ?? "No se pudo crear la categoría.");
    }
  };

  const onStartEdit = (c: Category) => {
    setEditingId(c.id);
    setEditForm({ name: c.name, image: c.image });
  };

  const onEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await updateCategory(editingId, editForm);
      setEditingId(null);
      await refresh();
    } catch (e:any) {
      alert(e?.data?.message ?? "No se pudo actualizar la categoría.");
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta categoría?')) return;
    try {
      await deleteCategory(id);
      setItems(prev => prev.filter(x => x.id !== id));
    } catch (e:any) {
      alert(e?.data?.message ?? "No se pudo eliminar la categoría.");
    }
  };

  if (loading) return <p>Cargando…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Categorías (JWT)</h1>
        {isAdmin && (
          <button
            onClick={() => setCreating((v) => !v)}
            className="px-3 py-1.5 rounded bg-emerald-600 text-white"
          >
            {creating ? "Cancelar" : "+ Nueva categoría"}
          </button>
        )}
      </div>

      {/* Form crear (solo admin) */}
      {isAdmin && creating && (
        <form onSubmit={onCreate} className="p-4 rounded border bg-white dark:bg-slate-800 space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <input
              placeholder="Nombre"
              className="border rounded px-3 py-2 bg-white dark:bg-slate-900"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              required
            />
            <input
              placeholder="URL de imagen"
              className="border rounded px-3 py-2 bg-white dark:bg-slate-900"
              value={createForm.image}
              onChange={(e) => setCreateForm({ ...createForm, image: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded bg-emerald-600 text-white">
            Guardar
          </button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {items.map(c => (
          <div key={c.id} className="border rounded p-3 bg-white dark:bg-slate-800">
            <img src={c.image} className="w-full h-32 object-cover rounded" />
            <div className="mt-2 font-medium">{c.name}</div>

            {/* Edit inline (solo admin) */}
            {isAdmin && editingId === c.id ? (
              <form onSubmit={onEdit} className="mt-3 space-y-2">
                <input
                  className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Nombre"
                  required
                />
                <input
                  className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900"
                  value={editForm.image}
                  onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                  placeholder="URL de imagen"
                  required
                />
                <div className="flex items-center gap-2">
                  <button type="submit" className="px-3 py-1.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
                    Guardar
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded border">
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              isAdmin && (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => onStartEdit(c)}
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => onDelete(c.id)}
                    className="px-3 py-1.5 rounded bg-red-600 text-white"
                  >
                    Eliminar
                  </button>
                </div>
              )
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
