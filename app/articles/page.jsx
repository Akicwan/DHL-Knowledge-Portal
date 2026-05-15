"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { supabase } from "../../lib/supabase";

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const TYPE_LABELS = {
  "SOP Draft": "SOP Draft",
  "Incident Notes": "Incident Notes",
  "Chat Messages": "Chat Messages",
  "Training Material": "Training Material",
  "Operational Exceptions": "Op. Exceptions",
};

const TYPE_COLORS = {
  "SOP Draft": "bg-blue-50 text-blue-700",
  "Incident Notes": "bg-red-50 text-red-700",
  "Chat Messages": "bg-purple-50 text-purple-700",
  "Training Material": "bg-green-50 text-green-700",
  "Operational Exceptions": "bg-amber-50 text-amber-700",
};

export default function ArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("raw_inputs")
      .select("id, file_name, document_type, raw_text, generated_article, created_at, status")
      .eq("status", "completed")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Failed to load articles. " + error.message);
    } else {
      setArticles(data || []);
    }
    setLoading(false);
  };

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filtered = articles.filter((a) => {
    const q = search.toLowerCase();
    return (
      (a.generated_article || "").toLowerCase().includes(q) ||
      (a.file_name || "").toLowerCase().includes(q) ||
      (a.document_type || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">

        {/* Topbar */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-slate-900">Knowledge Base Articles</h1>
          </div>
          <div className="flex items-center gap-2">

            {/* Search */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-48"
              />
            </div>

            {/* Refresh */}
            <button
              onClick={fetchArticles}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="Refresh"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        <div className="px-6 py-6">

          {/* Subtitle + count */}
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              AI-generated operational knowledge articles from processed raw inputs.
            </p>
            {!loading && (
              <span className="text-xs text-slate-400">
                {filtered.length} article{filtered.length !== 1 ? "s" : ""}
                {search && ` matching "${search}"`}
              </span>
            )}
          </div>

          {/* Error state */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-5">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                    <div className="h-4 bg-slate-100 rounded w-16" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-3 bg-slate-100 rounded w-5/6" />
                    <div className="h-3 bg-slate-100 rounded w-4/6" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && filtered.length === 0 && !error && (
            <div className="bg-white rounded-xl border border-slate-200 px-6 py-16 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-600">
                {search ? `No articles match "${search}"` : "No completed articles yet"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {search
                  ? "Try a different search term."
                  : "Upload a raw input and let UiPath process it to generate articles."}
              </p>
            </div>
          )}

          {/* Articles table */}
{!loading && filtered.length > 0 && (
  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

    {/* Header */}
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
      }}
      className="px-5 py-3 bg-slate-50 border-b border-slate-200"
    >
      {["Title", "Category", "Source File", "Processed Date"].map((h) => (
        <span key={h} className="text-xs font-medium text-slate-500">
          {h}
        </span>
      ))}
    </div>

    {/* Rows */}
    {filtered.map((article) => {
      const isExpanded = expanded[article.id];

      return (
        <div
          key={article.id}
          className="border-b border-slate-100 last:border-0"
        >

          {/* Clickable row */}
          <button
            onClick={() => toggleExpand(article.id)}
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
            }}
            className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors items-center"
          >

            {/* Title */}
            <div className="text-sm font-medium text-slate-800 truncate">
              {article.file_name?.replace(/\.[^/.]+$/, "") || "Untitled"}
            </div>

            {/* Category */}
            <div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  TYPE_COLORS[article.document_type] ||
                  "bg-slate-100 text-slate-600"
                }`}
              >
                {TYPE_LABELS[article.document_type] ||
                  article.document_type}
              </span>
            </div>

            {/* Source file */}
            <div className="text-sm text-slate-500 truncate">
              {article.file_name}
            </div>

            {/* Date */}
            <div className="text-sm text-slate-500">
              {timeAgo(article.created_at)}
            </div>
          </button>

          {/* Expanded KB article */}
          {isExpanded && (
            <div className="px-5 pb-5 bg-slate-50 border-t border-slate-100">

              <div className="pt-4">

              <div className="mt-2 border border-slate-200 rounded-lg bg-white px-5 py-4">

  <div className="space-y-4 text-[13px] leading-7 text-slate-700">

    <div>
      <span className="font-semibold text-slate-900">Title:</span>{" "}
      {article.file_name?.replace(/\.[^/.]+$/, "") || "Untitled Article"}
    </div>

    <div>
      <span className="font-semibold text-slate-900">Category:</span>{" "}
      {article.document_type || "General"}
    </div>

    <div>
      <span className="font-semibold text-slate-900">Source File:</span>{" "}
      {article.file_name}
    </div>

    <div>
      <span className="font-semibold text-slate-900">Processed Date:</span>{" "}
      {new Date(article.created_at).toLocaleString("en-GB")}
    </div>

    <div className="pt-3 border-t border-slate-200">

      <p className="font-semibold text-slate-900 mb-3">
        Generated Knowledge Article
      </p>

      <div className="whitespace-pre-wrap text-[13px] leading-8 text-slate-700">
        {(article.generated_article || "")
          .replace(/\*\*/g, "")
          .replace(/(\d+\.)/g, "\n$1")
          .trim()}
      </div>

    </div>

  </div>

</div>

              </div>

            </div>
          )}
        </div>
      );
    })}
  </div>
)}


        </div>
      </main>
    </div>
  );
}