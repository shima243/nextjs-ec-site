'use client';

import { useEffect, useState } from 'react';

type FavoriteControlsProps = {
  productId: number;
};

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

export default function FavoriteControls({ productId }: FavoriteControlsProps) {
  const [isFavorite, setIsFavorite] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadFavoriteState() {
      try {
        const response = await fetch(`/api/favorites/${productId}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, 'お気に入り状態を取得できませんでした。'));
        }

        const result: unknown = await response.json();
        if (typeof result !== 'boolean') {
          throw new Error('お気に入り状態の取得結果が正しくありません。');
        }
        setIsFavorite(result);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'お気に入り状態を取得できませんでした。');
        }
      }
    }

    loadFavoriteState();
    return () => controller.abort();
  }, [productId]);

  async function handleToggleFavorite() {
    if (isFavorite === null || isSubmitting) return;

    setIsSubmitting(true);
    setError('');
    try {
      const response = isFavorite
        ? await fetch(`/api/favorites/${productId}`, { method: 'DELETE' })
        : await fetch('/api/favorites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId }),
          });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response, 'お気に入りを更新できませんでした。'));
      }

      setIsFavorite(!isFavorite);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'お気に入りを更新できませんでした。');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleToggleFavorite}
        disabled={isFavorite === null || isSubmitting}
        aria-pressed={isFavorite === true}
        className="text-teal-800 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
        {' '}
        {isFavorite === null
          ? 'お気に入り状態を確認中'
          : isFavorite
            ? 'お気に入り解除'
            : 'お気に入り追加'}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}