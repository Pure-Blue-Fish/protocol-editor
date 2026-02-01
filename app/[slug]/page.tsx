// ABOUTME: Protocol detail page with markdown rendering
// ABOUTME: Shows checklist with interactive checkboxes, print button

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProtocol,
  getAllProtocolSlugs,
  getProtocolsByCategory,
  CATEGORIES,
} from "@/lib/protocols";
import PrintButton from "@/components/PrintButton";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = getAllProtocolSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const protocol = await getProtocol(params.slug);
  if (!protocol) return { title: "לא נמצא" };
  return { title: `${protocol.title} - Pure Blue Fish` };
}

export default async function ProtocolPage({ params }: Props) {
  const protocol = await getProtocol(params.slug);
  const protocolsByCategory = getProtocolsByCategory();
  const categoryOrder = Object.keys(CATEGORIES);

  if (!protocol) {
    notFound();
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="sidebar w-72 bg-white border-s border-gray-200 p-5 overflow-y-auto print:hidden">
        <div className="mb-6">
          <Link href="/" className="block">
            <h1 className="text-xl font-bold text-blue-600">Pure Blue Fish</h1>
            <p className="text-sm text-gray-500">פרוטוקולים לעובדי החווה</p>
          </Link>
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
                  {protocols.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/${p.slug}`}
                        className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                          p.slug === params.slug
                            ? "bg-blue-600 text-white"
                            : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        }`}
                      >
                        <span className="block">{p.title}</span>
                        {p.frequency && (
                          <span
                            className={`text-xs ${
                              p.slug === params.slug
                                ? "text-blue-200"
                                : "text-gray-400"
                            }`}
                          >
                            {p.frequency}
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
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold">{protocol.title}</h1>
              <p className="text-gray-500 text-sm mt-1">
                {protocol.protocolNumber && (
                  <span className="me-3">{protocol.protocolNumber}</span>
                )}
                {protocol.frequency && <span>{protocol.frequency}</span>}
              </p>
            </div>
            <PrintButton />
          </div>

          {/* Protocol content */}
          <div
            className="protocol-content bg-white rounded-xl p-6 shadow-sm border border-gray-100"
            dangerouslySetInnerHTML={{ __html: protocol.content }}
          />
        </div>
      </main>
    </div>
  );
}
