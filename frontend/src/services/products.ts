import { request } from './http';

export type ProductDTO = {
  name: string;
  image: string;
  description: string;
  price: number;
  categoryId: number;
};

export type Product = {
  id: number;
  name: string;
  image: string;
  description: string;
  price: number;
  created_at: string;
  category_id: number;
   createdByUserId?: number;
};

export const listProducts = (q?: Record<string, string | number>) => {
  const qs = q ? '?' + new URLSearchParams(q as any).toString() : '';
  return request('/products' + qs, { auth: true }) as Promise<Product[]>;
};

export const getProduct = (id: number) =>
  request(`/products/${id}`, { auth: true }) as Promise<Product>;

export const createProduct = (dto: ProductDTO) =>
  request('/products', { method: 'POST', body: dto, auth: true });

// --- NUEVO: actualizar y eliminar producto ---
export const updateProduct = (id: number, dto: Partial<ProductDTO>) =>
  request(`/products/${id}`, { method: 'PATCH', auth: true, body: dto });

export const deleteProduct = (id: number) =>
  request(`/products/${id}`, { method: 'DELETE', auth: true });
