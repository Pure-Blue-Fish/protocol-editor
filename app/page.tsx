// ABOUTME: Main page showing all protocols organized by category
// ABOUTME: Sidebar with category navigation, main area with protocol list

import Link from "next/link";
import { getProtocolsByCategory, CATEGORIES } from "@/lib/protocols";

export default function HomePage() {
  const protocolsByCategory = getProtocolsByCategory();
  const categoryOrder = Object.keys(CATEGORIES);

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="sidebar w-72 bg-white border-s border-gray-200 p-5 overflow-y-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-blue-600">Pure Blue Fish</h1>
          <p className="text-sm text-gray-500">פרוטוקולים לעובדי החווה</p>
        </div>

        <nav className="space-y-4">
          {categoryOrder.map((categoryKey) => {
            const protocols = protocolsByCategory[categoryKey] || [];
            if (protocols.length === 0) return null;

            return (
              <div key={categoryKey}>
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 pb-1 border-b border-gray-100">
                  {CATEGORIES[categoryKey]}
                </h2>
                <ul className="space-y-1">
                  {protocols.map((protocol) => (
                    <li key={protocol.slug}>
                      <Link
                        href={`/${protocol.slug}`}
                        className="block px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        <span className="block">{protocol.title}</span>
                        {protocol.frequency && (
                          <span className="text-xs text-gray-400">
                            {protocol.frequency}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="mt-8 pt-4 border-t border-gray-100">
          <Link
            href="/admin"
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            כניסת מנהל
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">צ'קליסטים לעובדי החווה</h1>
          <p className="text-gray-600 mb-8">
            בחר פרוטוקול מהתפריט כדי לצפות בצ'קליסט
          </p>

          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <div className="text-center text-gray-400">
              <div className="text-5xl mb-4">📋</div>
              <p>בחר פרוטוקול מהתפריט בצד</p>
            </div>
          </div>

          {/* Quick stats */}
          <div className="mt-8 grid grid-cols-3 gap-4">
            {categoryOrder.slice(0, 6).map((categoryKey) => {
              const protocols = protocolsByCategory[categoryKey] || [];
              if (protocols.length === 0) return null;

              return (
                <div
                  key={categoryKey}
                  className="bg-white rounded-lg p-4 border border-gray-100"
                >
                  <div className="text-2xl font-bold text-blue-600">
                    {protocols.length}
                  </div>
                  <div className="text-sm text-gray-500">
                    {CATEGORIES[categoryKey]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
