import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db'; // DB共通モジュール

type InquiryData = {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at?: string;
};

// お問い合わせデータを取得
export async function GET() {
  try {
      const inquiries = await executeQuery<InquiryData[]>(`
        SELECT *
        FROM inquiries
        ORDER BY created_at DESC
      ;`)
        return NextResponse.json(inquiries);
    } catch (err) {
        console.error('お問い合わせ取得エラー：', err);
        return NextResponse.json(
          { message: 'サーバーエラーが発生しました。' },
          { status: 500 }
        )
      }
};

// お問い合わせデータを新規登録
export async function POST(request: NextRequest) {
  try {
    // 画像ファイルを含むフォームデータを取得
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim() || '';
    const email = formData.get('email')?.toString().trim() || '';
    const message = formData.get('message')?.toString().trim() || 'お問い合わせ内容がありません。';

    // お問い合わせ情報をinquiriesテーブルに追加
    await executeQuery(`
      INSERT INTO inquiries (name, email, message)
      VALUES (?, ?, ?);
    `, [name, email, message]);

    return NextResponse.json({ message: 'お問い合わせを登録しました。' }, { status: 201 });
  } catch (err) {
    console.error('お問い合わせ登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}