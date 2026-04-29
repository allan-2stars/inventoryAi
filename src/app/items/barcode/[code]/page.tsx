import { redirect } from 'next/navigation';
import { queryOne } from '@/lib/db';
import type { Item } from '@/types';

export default async function BarcodeLookupPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const item = await queryOne<Item>(
    'SELECT id FROM items WHERE barcode = $1 AND deleted_at IS NULL',
    [code]
  );

  if (item) {
    redirect(`/items/${item.id}`);
  }

  redirect('/items');
}
