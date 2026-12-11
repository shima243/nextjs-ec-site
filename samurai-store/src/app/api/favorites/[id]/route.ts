import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

type Favorite = {
  product_id: number;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

// 指定商品のログイン中ユーザーのお気に入り登録状況を確認
export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ message: '正しい商品IDを指定してください。' }, { status: 400 });
    }

    const favorites = await executeQuery<Favorite>(
      'SELECT id, product_id FROM favorites WHERE user_id = ? AND product_id = ? LIMIT 1;',
      [user.userId, productId]
    );

    return NextResponse.json(favorites.length > 0);
  } catch (err) {
    console.error('お気に入り状態の取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 指定商品のログイン中ユーザーのお気に入りを削除
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ message: '正しい商品IDを指定してください。' }, { status: 400 });
    }

    const favorites = await executeQuery<Favorite>(
      'SELECT product_id FROM favorites WHERE product_id = ? AND user_id = ? LIMIT 1;',
      [productId, user.userId]
    );
    if (favorites.length === 0) {
      return NextResponse.json({ message: 'お気に入りが登録されていません。' }, { status: 404 });
    }

    await executeQuery(
      'DELETE FROM favorites WHERE product_id = ? AND user_id = ?;',
      [productId, user.userId]
    );

    return NextResponse.json({ message: 'お気に入りを削除しました。' });
  } catch (err) {
    console.error('お気に入り削除エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}