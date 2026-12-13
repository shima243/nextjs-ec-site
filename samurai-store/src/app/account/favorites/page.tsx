'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/hooks/useCart';

type Favorite = {
  id: number;
  product_id: number;
  product_name: string | null;
  price: number | null;
  image_url: string | null;
};

type FavoritesResponse = {
  favorites: Favorite[];
};

function isFavorite(value: unknown): value is Favorite {
  if (!value || typeof value !== 'object') return false;
  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'product_id' in value &&
    typeof value.product_id === 'number' &&
    'product_name' in value &&
    (typeof value.product_name === 'string' || value.product_name === null) &&
    'price' in value &&
    (typeof value.price === 'number' || value.price === null) &&
    'image_url' in value &&
    (typeof value.image_url === 'string' || value.image_url === null)
  );
}

function isFavoritesResponse(value: unknown): value is FavoritesResponse {
  return (
    !!value &&
    typeof value === 'object' &&
    'favorites' in value &&
    Array.isArray(value.favorites) &&
    value.favorites.every(isFavorite)
  );
}

async function getErrorMessage(response: Response, fallback: string): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (
    body &&
    typeof body === 'object' &&
    'message' in body &&
    typeof body.message === 'string'
  ) {
    return body.message;
  }
  return fallback;
}

export default function FavoritesPage() {
  const { addItem, isInCart } = useCart();
  const searchParams = useSearchParams();
  const loggedIn = searchParams.get('logged-in') === '1';
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyFavoriteId, setBusyFavoriteId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadFavorites() {
      try {
        const response = await fetch('/api/favorites', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, 'お気に入りを取得できませんでした。'));
        }

        const result: unknown = await response.json();
        if (!isFavoritesResponse(result)) {
          throw new Error('お気に入りデータの形式が正しくありません。');
        }
        setFavorites(result.favorites);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'お気に入りを取得できませんでした。');
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadFavorites();
    return () => controller.abort();
  }, []);

  async function handleRemoveFavorite(productId: number) {
    if (!window.confirm('本当にお気に入りから削除しますか？')) return;

    setBusyFavoriteId(productId);
    setError('');
    try {
      const response = await fetch(`/api/favorites/${productId}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error(await getErrorMessage(response, 'お気に入りを解除できませんでした。'));
      }
      setFavorites((current) => current.filter((favorite) => favorite.product_id !== productId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'お気に入りを解除できませんでした。');
    } finally {
      setBusyFavoriteId(null);
    }
  }

  return (
    <main className="container mx-auto my-8 border border-gray-300 p-4 sm:p-6">
      <Link href="/account" className="text-indigo-600 hover:underline">
        ← マイページに戻る
      </Link>
      <h1 className="my-6 text-center">お気に入り一覧</h1>

      {loggedIn && (
        <p role="status" className="mb-4 bg-green-100 p-3 text-center text-green-800 shadow-md">
          ログインしました。
        </p>
      )}

      {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}

      {isLoading ? (
        <p className="py-8 text-center text-gray-600">お気に入りを読み込み中...</p>
      ) : favorites.length === 0 ? (
        <div className="py-8 text-center">
          <p className="mb-4 text-gray-600">お気に入りに登録された商品はありません。</p>
          <Link href="/products" className="text-indigo-600 hover:underline">
            商品一覧を見る
          </Link>
        </div>
      ) : (
        <ul className="list-none space-y-6 p-0">
          {favorites.map((favorite) => {
            const productId = String(favorite.product_id);
            const title = favorite.product_name ?? '商品情報を取得できません';
            const imageUrl = favorite.image_url
              ? `/uploads/${favorite.image_url}`
              : '/images/no-image.jpg';
            const inCart = isInCart(productId);
            const isBusy = busyFavoriteId === favorite.product_id;

            return (
              <li
                key={favorite.id}
                className="flex flex-col gap-5 rounded-lg border border-gray-200 p-4 shadow-sm sm:flex-row sm:items-center sm:p-6"
              >
                <Link
                  href={`/products/${productId}`}
                  className="flex shrink-0 justify-center"
                  aria-label={`${title}の商品詳細`}
                >
                  <Image
                    src={imageUrl}
                    alt={title}
                    width={120}
                    height={120}
                    className="h-28 w-28 object-contain"
                  />
                </Link>

                <div className="flex-grow">
                  <Link href={`/products/${productId}`} className="font-bold hover:underline">
                    {title}
                  </Link>
                  {favorite.price !== null && (
                    <p className="mt-8 font-bold text-indigo-600">
                      ¥{Number(favorite.price).toLocaleString()}
                      <span className="ml-1 font-normal text-gray-500">（税込）</span>
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-4 sm:w-40">
                  <button
                    type="button"
                    onClick={() => addItem({
                      id: productId,
                      title,
                      price: Number(favorite.price),
                      imageUrl: favorite.image_url ?? undefined,
                    })}
                    disabled={inCart || favorite.price === null || isBusy}
                    className={`rounded px-4 py-2 text-white disabled:cursor-not-allowed ${
                      inCart || favorite.price === null
                        ? 'bg-gray-400'
                        : 'bg-indigo-500 hover:bg-indigo-600'
                    }`}
                  >
                    {inCart ? '追加済み' : 'カートに追加'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(favorite.product_id)}
                    disabled={isBusy}
                    className="rounded bg-rose-500 px-4 py-2 text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    お気に入り解除
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}