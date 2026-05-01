'use client';

import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import type { Item, ItemFormData, ApiResponse, PaginationParams } from '@/types';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
};

const mutationFetcher = async (url: string, { arg }: { arg: Record<string, unknown> }) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(arg),
  });
  if (!res.ok) throw new Error('Failed to mutate');
  return res.json();
};

export function useItems(params?: PaginationParams & { tags?: string; category?: string; location?: string }) {
  const searchParams = new URLSearchParams();
  if (params?.search) searchParams.set('search', params.search);
  if (params?.mode) searchParams.set('mode', params.mode);
  if (params?.tags) searchParams.set('tags', params.tags);
  if (params?.category) searchParams.set('category', params.category);
  if (params?.location) searchParams.set('location', params.location);
  if (params?.tag) searchParams.set('tag', params.tag);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.offset) searchParams.set('offset', params.offset.toString());

  const { data, error, isLoading, mutate } = useSWR<ApiResponse<Item[]>>(
    `/api/items?${searchParams.toString()}`,
    fetcher
  );

  return {
    items: data?.data || [],
    isLoading,
    isError: !!error,
    mutate,
  };
}

export function useItem(id: string) {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse<Item>>(
    id ? `/api/items/${id}` : null,
    fetcher
  );

  return {
    item: data?.data || null,
    isLoading,
    isError: !!error,
    mutate,
  };
}

export function useCreateItem() {
  const { trigger, isMutating, error } = useSWRMutation('/api/items', mutationFetcher);
  return { createItem: trigger, isCreating: isMutating, createError: error };
}

export function useUpdateItem(id: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    `/api/items/${id}`,
    async (url: string, { arg }: { arg: Record<string, unknown> }) => {
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      });
      if (!res.ok) throw new Error('Failed to update');
      return res.json();
    }
  );
  return { updateItem: trigger, isUpdating: isMutating, updateError: error };
}

export function useDeleteItem() {
  const { trigger, isMutating } = useSWRMutation(
    '/api/items/delete',
    async (_url: string, { arg }: { arg: { id: string } }) => {
      const res = await fetch(`/api/items/${arg.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      return res.json();
    }
  );
  return { deleteItem: trigger, isDeleting: isMutating };
}

export function useRestoreItem() {
  const { trigger, isMutating } = useSWRMutation(
    '/api/items/restore',
    async (_url: string, { arg }: { arg: { id: string } }) => {
      const res = await fetch(`/api/items/${arg.id}/restore`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to restore');
      return res.json();
    }
  );
  return { restoreItem: trigger, isRestoring: isMutating };
}

export function useCategories() {
  const { data, error } = useSWR<ApiResponse<string[]>>('/api/categories', fetcher);
  return {
    categories: data?.data || [],
    isLoading: !data && !error,
  };
}

export function useAiSearch() {
  const { trigger, isMutating, error } = useSWRMutation('/api/ai-search', mutationFetcher);
  return { aiSearch: trigger, isSearching: isMutating, searchError: error };
}
