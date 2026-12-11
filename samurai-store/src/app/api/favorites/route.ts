import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { executeQuery } from '@/lib/db';

type Favorite = {
  id: number;
  product_id: number;
  user_id: number;
  created_at: Date;
  product_name: string | null;
  price: number | null;
  image_url: string | null;
};

// ログイン中のユーザーのお気に入り一覧を取得
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const favorites = await executeQuery<Favorite>(`
      SELECT
        f.id,
        f.product_id,
        f.user_id,
        f.created_at,
        p.name AS product_name,
        p.price,
        p.image_url
      FROM favorites AS f
      LEFT JOIN products AS p ON p.id = f.product_id
      WHERE f.user_id = ?
      ORDER BY f.id DESC;
    `, [user.userId]);

    return NextResponse.json({ favorites });
  } catch (err) {
    console.error('お気に入り取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// ログイン中のユーザーのお気に入りに商品を追加
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || !('productId' in body)) {
      return NextResponse.json({ message: '商品IDを指定してください。' }, { status: 400 });
    }

    const productId = Number(body.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ message: '正しい商品IDを指定してください。' }, { status: 400 });
    }

    const products = await executeQuery<{ id: number }>(
      'SELECT id FROM products WHERE id = ?;',
      [productId]
    );
    if (products.length === 0) {
      return NextResponse.json({ message: '商品が見つかりませんでした。' }, { status: 404 });
    }

    const existing = await executeQuery<{ id: number }>(
      'SELECT id FROM favorites WHERE user_id = ? AND product_id = ? LIMIT 1;',
      [user.userId, productId]
    );
    if (existing.length > 0) {
      return NextResponse.json({ message: 'この商品は既にお気に入りに登録されています。' }, { status: 409 });
    }

    await executeQuery(
      'INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?);',
      [user.userId, productId]
    );

    return NextResponse.json({ message: 'お気に入りに登録しました。' }, { status: 201 });
  } catch (err) {
    console.error('お気に入り登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
