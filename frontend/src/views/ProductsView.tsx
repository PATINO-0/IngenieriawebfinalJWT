import { useEffect, useMemo, useState } from 'react';
import { listProducts, deleteProduct, Product } from '../services/products';
import { getMe, Me } from '../services/profile';
import { getToken } from '../services/session';
import { useNavigate } from 'react-router-dom';

type Role = 'admin' | 'seller' | 'customer';

export default function ProductsView() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(12);
  const [me, setMe] = useState<Me | null>(null);
  const role: Role | null = useMemo(() => (me?.role as Role) ?? null, [me]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, user] = await Promise.all([
        listProducts({ limit, offset: 0 }),
        getToken() ? getMe().catch(() => null) : Promise.resolve(null),
      ]);
      setItems(prods);
      setMe(user);
    } catch {
      setError('No se pudo cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canManageAny = role === 'admin';
  const canCreate = role === 'admin' || role === 'seller';

  const isOwner = (p: any) => {
    if (!me) return false;
    // soporta ownerId o userId si el backend lo expone
    return p?.ownerId === me.id || p?.userId === me.id;
  };

  const onDelete = async (id: number) => {
    if (!confirm('¿Eliminar este producto?')) return;
    try {
      await deleteProduct(id);
      setItems(prev => prev.filter(p => p.id !== id));
    } catch (e: any) {
      alert(e?.data?.message ?? 'No se pudo eliminar.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold">Productos (API)</h1>
        <div className="flex items-center gap-2">
          <label className="text-sm">Límite</label>
          <input
            type="number"
            value={limit}
            min={1}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="w-24 border rounded px-2 py-1 bg-white dark:bg-slate-900"
          />
          <button
            onClick={fetchData}
            className="px-3 py-1.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Aplicar
          </button>

          {canCreate && (
            <button
              onClick={() => navigate('/api/products/new')}
              className="px-3 py-1.5 rounded bg-emerald-600 text-white"
              title={role === 'seller' ? 'Crear mi producto' : 'Crear producto'}
            >
              + Crear producto
            </button>
          )}
        </div>
      </div>

      {loading && <p>Cargando…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No hay resultados.</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(p => {
          const canEditThis =
            canManageAny || (role === 'seller' && isOwner(p));
          const canDeleteThis =
            canManageAny || (role === 'seller' && isOwner(p));

          return (
            <div key={p.id} className="border rounded p-3 bg-white dark:bg-slate-800">
              <a href={`/api/products/${p.id}`} className="block">
                <img src={p.image} alt={p.name} className="w-full h-40 object-cover rounded" />
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-emerald-600">${p.price}</span>
                </div>
              </a>

              {(canEditThis || canDeleteThis) && (
                <div className="mt-3 flex items-center gap-2">
                  {canEditThis && (
                    <button
                      onClick={() => navigate(`/api/products/${p.id}`)}
                      className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                      Editar
                    </button>
                  )}
                  {canDeleteThis && (
                    <button
                      onClick={() => onDelete(p.id)}
                      className="px-3 py-1.5 rounded bg-red-600 text-white"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
