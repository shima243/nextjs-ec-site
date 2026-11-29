'use client'; // クライアント（ブラウザ）側で動作

import Inquiries from '@/components/Inquiries';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// お問い合わせページ
export default function InquiriesPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    // フォームデータを生成
    const formData = new FormData(e.currentTarget);

    try { // お問い合わせ登録APIにPOSTリクエストを送信
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        router.push('/?submitted=1');
        router.refresh();
      } else { // 登録失敗時はエラー情報を表示
        const data = await res.json();
        setErrorMessage(data.message || '登録に失敗しました。');
      }
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }
  };

  return (
    <main className="max-w-xl mx-auto py-10">
      <h1 className="text-center mb-6">お問い合わせ</h1>
      {errorMessage && (
        <p className="text-red-600 text-center mb-4">{errorMessage}</p>
      )}
      <Inquiries
        onSubmit={handleSubmit}
        submitLabel="送信"
      />
    </main>
  );
}