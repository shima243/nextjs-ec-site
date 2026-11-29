'use client'; // クライアント（ブラウザ）側で動作

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// お問い合わせフォームコンポーネントに渡すデータ（props）の型定義
interface InquiriesFormProps {
  // フォーム送信時に実行されるイベントハンドラ
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  // 入力項目に設定する初期値
  initialValues?: {
    name: string;
    email: string;
    message: string;
  };
  submitLabel: string; // フォーム送信ボタンの表示名
}

// 入力欄の共通スタイル
const inputStyle = 'w-full border border-gray-300 px-3 py-2 rounded-sm focus:ring-2 focus:ring-indigo-500';
// ラベルの共通スタイル
const labelStyle = "block font-bold mb-1";
// バッジの共通スタイル (必須項目を示す)
const badgeStyle = "ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md";

// 商品フォームの共通コンポーネント
export default function InquiriesForm({
  onSubmit,
  initialValues = { name: '', email: '', message: '' },
  submitLabel,
}: InquiriesFormProps) {
  const router = useRouter();

  // キャンセル時のイベントハンドラ
  const handleCancel = () => {
    // 確認画面を表示
    if (confirm('入力内容が破棄されます。よろしいですか？')) {
      router.push('/admin/products'); // 管理者向け商品一覧ページへ遷移
    }
  };

  return (
    <form
      onSubmit={onSubmit} encType="multipart/form-data" 
      className="w-full space-y-6 p-8 bg-white shadow-lg rounded-xl"
    >
      <label className={labelStyle} htmlFor="name">
        氏名<span className={badgeStyle}>必須</span>
      </label>
      <input type="text" id="name" name="name" required
        defaultValue={initialValues.name} className={inputStyle}
      />

      <label className={labelStyle} htmlFor="email">
        メールアドレス<span className={badgeStyle}>必須</span>
      </label>
      <input type="email" id="email" name="email" required
        defaultValue={initialValues.email ?? ''} className={inputStyle}
      />

      <label className={labelStyle} htmlFor="message">
        お問い合わせ内容<span className={badgeStyle}>必須</span>
      </label>
      <textarea id="message" name="message" rows={5}
        defaultValue={initialValues.message ?? ''} className={inputStyle}
      />

      <div className="flex justify-end space-x-4 mt-6">
        <button type="button" onClick={handleCancel}
          className="w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-sm"
        >
          キャンセル
        </button>
        <button type="submit"
          className="w-1/2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-sm"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}