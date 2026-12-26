export default function KnowledgeBasePage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <h1 className="text-xl font-semibold text-[var(--color-text)]">
          Knowledge Base
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Manage your store catalog, pricing, shipping policies, and FAQs for
          Gemini Hybrid Search. (Full CRUD coming in Step 4.)
        </p>
      </section>
    </div>
  );
}
