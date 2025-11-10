// src/views/ProductDetailView.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProduct, Product, updateProduct, deleteProduct } from "../services/products";
import { getMe, Me } from "../services/profile";
import { getToken } from "../services/session";

type Role = "admin" | "seller" | "customer";

// Por si el tipo Product del servicio aún no trae createdByUserId, lo extendemos aquí:
type ProductWithOwner = Product & {
  createdByUserId?: number | null;
  owner?: { id?: number; email?: string } | null;
  userId?: number | null; // defensivo por si algún backend lo expone así
  ownerEmail?: string | null; // defensivo
};

export default function ProductDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState<ProductWithOwner | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [me, setMe] = useState<Me | null>(null);
  const role: Role | null = useMemo(() => (me?.role as Role) ?? null, [me]);

  // Edición inline
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<ProductWithOwner>>({});

  // ¿Es dueño el usuario autenticado?
  const isOwner = (p: ProductWithOwner | null, u: Me | null) => {
    if (!p || !u) return false;
    // Comprobación por id (principal)
    if (p.createdByUserId && u.id && p.createdByUserId === u.id) return true;
    if (p.owner?.id && u.id && p.owner.id === u.id) return true;
    if (p.userId && u.id && p.userId === u.id) return true;
    // Comprobación por email (si el backend lo llegara a exponer)
    if (p.owner?.email && u.email && p.owner.email === u.email) return true;
    if ((p as any).ownerEmail && u.email && (p as any).ownerEmail === u.email) return true;
    return false;
    // Nota: la verificación **real** está en el backend (update/deleteWithAuth).
    // Aquí solo controlamos qué botones mostrar en el frontend.
  };

  const canEdit = useMemo(() => {
    if (!item) return false;
    return role === "admin" || (role === "seller" && isOwner(item, me));
  }, [item, role, me]);

  const canDelete = useMemo(() => {
    if (!item) return false;
    return role === "admin" || (role === "seller" && isOwner(item, me));
  }, [item, role, me]);

  // Cargar producto
  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await getProduct(Number(id));
        setItem(data as ProductWithOwner);
      } catch {
        setError("No se pudo cargar el producto.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  // Cargar usuario si hay token
  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          const u = await getMe();
          setMe(u);
        } catch {
          // no-op
        }
      }
    })();
  }, []);

  const startEdit = () => {
    if (!item) return;
    setForm({
      name: item.name,
      image: item.image,
      description: item.description,
      price: item.price,
      // si hay categoryId en tu API, puedes habilitarlo:
      // @ts-ignore
      categoryId: (item as any).category_id ?? (item as any).categoryId,
    });
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setForm({});
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target as HTMLInputElement;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "categoryId"
          ? Number(value)
          : value,
    }));
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    try {
      await updateProduct(item.id, form as any);
      const updated = await getProduct(item.id);
      setItem(updated as ProductWithOwner);
      setEditing(false);
    } catch (e: any) {
      alert(e?.data?.message ?? "No se pudo actualizar el producto.");
    }
  };

  const removeProduct = async () => {
    if (!item) return;
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await deleteProduct(item.id);
      navigate("/api/products");
    } catch (e: any) {
      alert(e?.data?.message ?? "No se pudo eliminar el producto.");
    }
  };

  if (loading) return <p>Cargando…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!item) return <p>No encontrado.</p>;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <img
          src={item.image}
          alt={item.name}
          className="w-full rounded-xl object-cover"
        />
      </div>

      <div className="space-y-3">
        {!editing ? (
          <>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {item.name}
            </h1>
            <p className="text-slate-700 dark:text-slate-300">
              {item.description}
            </p>
            <p className="text-emerald-600 text-xl font-semibold">
              ${item.price}
            </p>

            <a
              href="/api/order-builder"
              className="inline-block px-4 py-2 rounded bg-emerald-600 text-white"
            >
              Agregar a mi orden
            </a>

            {(canEdit || canDelete) && (
              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={startEdit}
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100"
                  >
                    Editar
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={removeProduct}
                    className="px-3 py-1.5 rounded bg-red-600 text-white"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          // Formulario de edición inline (solo si canEdit)
          <form
            onSubmit={saveEdit}
            className="space-y-3 p-4 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Editar producto
            </h2>

            <input
              name="name"
              value={form.name ?? ""}
              onChange={onChange}
              placeholder="Nombre"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              required
            />

            <input
              name="image"
              value={form.image ?? ""}
              onChange={onChange}
              placeholder="URL de imagen"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              required
            />

            <textarea
              name="description"
              value={form.description ?? ""}
              onChange={onChange}
              placeholder="Descripción"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              rows={4}
              required
            />

            <input
              name="price"
              type="number"
              value={Number(form.price ?? 0)}
              onChange={onChange}
              placeholder="Precio"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              required
            />

            {/* Si quieres permitir cambiar categoría desde aquí, descomenta: */}
            {/* <input
              name="categoryId"
              type="number"
              value={Number((form as any).categoryId ?? 1)}
              onChange={onChange}
              placeholder="ID Categoría"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            /> */}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
