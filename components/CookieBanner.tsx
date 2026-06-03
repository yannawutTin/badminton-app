"use client";

interface Props {
  onAccept: () => void;
}

export default function CookieBanner({ onAccept }: Props) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 pointer-events-none">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl shadow-lg p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 pointer-events-auto">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 mb-1">
            เว็บไซต์นี้ใช้คุกกี้
          </p>
          <p className="text-xs text-gray-500 leading-relaxed">
            เราใช้คุกกี้และ Local Storage
            เพื่อบันทึกข้อมูลสนามและสมาชิกไว้ในอุปกรณ์ของคุณ
            ข้อมูลจะไม่ถูกส่งออกไปภายนอก
          </p>
        </div>
        <button
          onClick={onAccept}
          className="shrink-0 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-sm font-semibold transition-colors w-full sm:w-auto"
        >
          ยอมรับ
        </button>
      </div>
    </div>
  );
}
