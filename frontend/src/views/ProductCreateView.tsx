import { useEffect, useState } from "react";
import { createProduct, ProductDTO } from "../services/products";
import { listCategories } from "../services/categories";

type CategoryOpt = { id: number; name: string };

export default function ProductCreateView() {
  const [form, setForm] = useState<ProductDTO>({
    name: "",
    image: "",
    description: "",
    price: 0,
    categoryId: 0,
  });

  const [cats, setCats] = useState<CategoryOpt[]>([]);
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    // Cargar categorías para facilitar la creación
    (async () => {
      try {
        const data = await listCategories();
        const opts = data.map((c) => ({ id: c.id, name: c.name }));
        setCats(opts);
        // set default category si hay alguna
        if (opts.length && form.categoryId === 0) {
          setForm((p) => ({ ...p, categoryId: opts[0].id }));
        }
      } catch {
        // Si falla, el usuario aún puede escribir el ID manualmente
      }
    })();
  }, []);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOk(null);
    setErr(null);

    if (!form.name.trim()) {
      setErr("El nombre es obligatorio.");
      setLoading(false);
      return;
    }
    if (!form.description.trim()) {
      setErr("La descripción es obligatoria.");
      setLoading(false);
      return;
    }
    if (!form.categoryId || form.categoryId <= 0) {
      setErr("Seleccione una categoría válida.");
      setLoading(false);
      return;
    }
    if (!Number.isFinite(form.price) || form.price <= 0) {
      setErr("El precio debe ser mayor a 0.");
      setLoading(false);
      return;
    }

    try {
      await createProduct(form);
      setOk("Producto creado correctamente.");
      // Limpia el formulario excepto categoryId para que el flujo sea rápido
      setForm((p) => ({
        ...p,
        name: "",
        image: "",
        description: "",
        price: 0,
      }));
    } catch (e: any) {
      setErr(e?.data?.message || "No se pudo crear el producto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-slate-100">
        Crear Producto
      </h1>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm"
      >
        {/* Nombre */}
        <div>
          <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
            Nombre del producto
          </label>
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Ej.: Mouse inalámbrico"
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            required
          />
          <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">
            Escribe un nombre corto y claro.
          </p>
        </div>

        {/* URL imagen (opcional) */}
        <div>
          <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
            URL de imagen (opcional)
          </label>
          <input
            name="image"
            value={form.image}
            onChange={onChange}
            placeholder="Ej.: https://…/producto.jpg (puedes dejarlo vacío)"
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">
            Si no ingresas una imagen, se mostrará un placeholder.
          </p>
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
            Descripción
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={onChange}
            placeholder="Ej.: Mouse inalámbrico ergonómico con batería recargable"
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            rows={4}
            required
          />
        </div>

        {/* Precio */}
        <div>
          <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
            Precio
          </label>
          <input
            name="price"
            type="number"
            min={1}
            value={Number(form.price || 0)}
            onChange={onChange}
            placeholder="Ej.: 120000"
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            required
          />
        </div>

        {/* Categoría: select si están cargadas, sino input numérico */}
        {cats.length > 0 ? (
          <div>
            <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
              Categoría
            </label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={onChange}
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">
              Selecciona una categoría existente.
            </p>
          </div>
        ) : (
          <div>
            <label className="block text-sm mb-1 font-medium text-slate-800 dark:text-slate-100">
              ID Categoría
            </label>
            <input
              name="categoryId"
              type="number"
              min={1}
              value={Number(form.categoryId || 0)}
              onChange={onChange}
              placeholder="Ej.: 1"
              className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              required
            />
            <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">
              No se pudieron cargar categorías, escribe el ID manualmente.
            </p>
          </div>
        )}

        {/* Mensajes */}
        {ok && <p className="text-emerald-600">{ok}</p>}
        {err && <p className="text-red-500">{err}</p>}

        {/* Botón */}
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-emerald-600 text-white disabled:opacity-60"
        >
          {loading ? "Guardando…" : "Crear"}
        </button>
      </form>
    </div>
  );
}
