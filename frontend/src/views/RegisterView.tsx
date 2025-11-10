import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../services/auth";

export default function RegisterView() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "customer",
    name: "",
    lastName: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const roles = ["admin", "seller", "customer"];

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setErr(null);
    try {
      const payload: any = { email: form.email, password: form.password, role: form.role };
      if (form.role === "customer") {
        payload.name = form.name;
        payload.lastName = form.lastName;
        payload.phone = form.phone;
      }
      await register(payload);
      navigate("/api/login");
    } catch (e: any) {
      setErr(e?.data?.message || "No se pudo registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white dark:bg-slate-800 rounded-xl shadow">
      <h1 className="text-xl font-semibold mb-4">Registro (API)</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input name="email" type="email" value={form.email} onChange={onChange}
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
        </div>

        <div>
          <label className="block text-sm mb-1">Password</label>
          <input name="password" type="password" value={form.password} onChange={onChange}
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
        </div>

        <div>
          <label className="block text-sm mb-1">Rol</label>
          <select name="role" value={form.role} onChange={onChange}
            className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            {roles.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {form.role === "customer" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <label className="block text-sm mb-1">Nombre</label>
              <input name="name" value={form.name} onChange={onChange}
                className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div>
              <label className="block text-sm mb-1">Apellido</label>
              <input name="lastName" value={form.lastName} onChange={onChange}
                className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm mb-1">Teléfono</label>
              <input name="phone" value={form.phone} onChange={onChange}
                className="w-full border rounded px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" />
            </div>
          </div>
        )}

        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button type="submit" disabled={loading}
          className="w-full px-4 py-2 rounded bg-emerald-600 text-white disabled:opacity-60">
          {loading ? "Registrando…" : "Crear cuenta"}
        </button>
      </form>
    </div>
  );
}
