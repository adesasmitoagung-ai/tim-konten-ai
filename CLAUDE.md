@AGENTS.md

# serahin.ai

Platform SaaS multi-tenant karyawan AI (Next.js 16 + Supabase RLS). Komunikasi dan teks UI dalam Bahasa Indonesia.

- Setiap karyawan AI punya agent Claude Code sendiri di `.claude/agents/<id>.md`. Kerjakan fitur seorang
  karyawan lewat agent-nya. Aturan bersama, peta tim, dan cara menambah karyawan: `docs/WORKFORCE.md`.
- Sumber kebenaran karyawan: `src/lib/workforce/catalog.ts`. Jalankan `npm run check:workforce` setelah
  mengubah katalog, registry agent, atau job kind.
- Sebelum deploy atau menambah layanan: `docs/INFRA-CHECKLIST.md`.
