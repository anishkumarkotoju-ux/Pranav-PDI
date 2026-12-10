import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Search } from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '../data/pdiCatalog.ts';

export function KnowledgeBaseView() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(KNOWLEDGE_ARTICLES.map((a) => a.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_ARTICLES.filter((a) => {
      if (selectedCategory !== 'All' && a.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.points.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Workshop Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0B1F3A]">
        <img
          src="/src/assets/images/pdi_service_bay_1796318548951.jpg"
          alt="Modern automotive service and pre-delivery inspection bay"
          referrerPolicy="no-referrer"
          className="w-full h-44 sm:h-52 object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/75 to-transparent p-6 sm:p-8 flex flex-col justify-end">
          <div className="flex items-center gap-2 text-xs text-blue-200 font-medium">
            <BookOpen className="w-4 h-4" />
            <span>Automotive Knowledge Base</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white mt-1">
            PDI Checklists, Warning Lights & Maintenance Guides
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/85 mt-1 max-w-xl">
            Search practical checklists for inspecting new or used vehicles, understanding dashboard lamps, and maintaining tyres, batteries, and fluids.
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search warning lights, tyre DOT codes, VIN check, brake noise..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl font-medium text-slate-700"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No guides match &ldquo;{query}&rdquo;</p>
          <p className="text-xs text-slate-500 mt-1">Try searching for VIN, tyres, battery, or warning lights.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#1E40AF]">{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>

              <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {article.title}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">{article.summary}</p>

              <ul className="space-y-2 pt-2 border-t border-slate-100">
                {article.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
