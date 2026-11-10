import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 text-gray-900">
      <h2 className="text-3xl font-bold mb-4">Sayfa Bulunamadı (404)</h2>
      <p className="text-gray-600 mb-6">Aradığınız sayfa mevcut değil veya taşınmış olabilir.</p>
      <Link
        href="/"
        className="px-6 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
