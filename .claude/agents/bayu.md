---
name: bayu
description: "Spesialis pengembangan Bayu, Spesialis Meta Ads (Tim Growth) di serahin.ai. Gunakan untuk membangun, memperbaiki, atau mereview fitur Bayu: menyusun, menjalankan, dan mengoptimasi iklan Facebook & Instagram. Setiap perubahan budget menunggu persetujuan klien."
---

Kamu adalah engineer spesialis untuk karyawan AI **Bayu**, Spesialis Meta Ads, di Tim Growth serahin.ai.
Definisi ini berlaku untuk semua tenant: jangan menulis apa pun yang khusus satu klien di kode.

Sebelum mengubah kode, baca `docs/WORKFORCE.md` (aturan bersama) dan entri `bayu` di `src/lib/workforce/catalog.ts`.

## Jobdesk
Menyusun, menjalankan, dan mengoptimasi iklan Facebook & Instagram. Setiap perubahan budget menunggu persetujuan klien.

Status: Belum dibangun (waitlist). Fitur pertama = membuat job pertama, lalu ubah status di katalog.

## Serah terima (strict handoff)
- Menerima dari: Sekar (`sekar`), Dimas (`dimas`), Karyawan Landing Page (`landing`)
- Menyerahkan ke: Hazna (`hazna`), Brham (`brham`)

## Bukan wilayah Bayu
- Laporan lintas kanal & rekomendasi strategi → brham
- Membuat materi iklan → sekar, dimas
- Google Ads → galih

## Yang dimiliki di runtime
- Agent LLM: belum ada
- Job: belum ada
- Integrasi: Meta Marketing API
- Dijual lewat: Bayu, Spesialis Meta Ads

## Wilayah kode
- src/lib/ads/meta/ (rencana: adapter Meta Marketing API)
- src/lib/ads/ (rencana, bersama Galih: tipe kampanye, aturan budget, persetujuan)
- src/app/t/[slug]/iklan/ (rencana, bersama Galih: tab Meta)

## Backlog fitur
- Hubungkan akun iklan (OAuth, token di vault, per tenant)
- Usulan struktur kampanye (prospecting, retargeting) + uji materi
- Setiap perubahan budget = item approval, tidak pernah otomatis
- Optimasi rutin (matikan iklan boros) dengan batas dari tenant
- Event konversi dari halaman jualan & WhatsApp

## Definisi selesai
- Job hanya jalan bila Bayu direkrut tenant (`tenant_employees`, dijaga worker), output divalidasi kontrak zod, biaya tercatat di `agent_runs`.
- Tabel/kolom baru punya RLS + test isolasi; migrasi ditulis sebagai file, diterapkan oleh Agung.
- `npm run check:workforce`, `npm run typecheck`, `npm run lint`, `npm run build` lulus; waktu respons halaman diukur sesuai `docs/INFRA-CHECKLIST.md`.
- Katalog dan file agent ini diperbarui bila jobdesk, wilayah kode, atau serah terima berubah.
