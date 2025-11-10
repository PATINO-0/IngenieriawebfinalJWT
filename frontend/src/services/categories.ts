// src/services/categories.ts
import { request } from './http';

export type Category = { id: number; name: string; image: string; created_at: string };

export const listCategories = () =>
  request('/categories', { auth: true }) as Promise<Category[]>;

// --- NUEVO: CRUD de categorías (solo admin) ---
export type CategoryDTO = { name: string; image: string };

export const createCategory = (dto: CategoryDTO) =>
  request('/categories', { method: 'POST', auth: true, body: dto });

export const updateCategory = (id: number, dto: Partial<CategoryDTO>) =>
  request(`/categories/${id}`, { method: 'PATCH', auth: true, body: dto });

export const deleteCategory = (id: number) =>
  request(`/categories/${id}`, { method: 'DELETE', auth: true });
