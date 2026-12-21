# Berkontribusi ke SubYourVid

Proyek ini pakai [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow) (dokumentasi resmi GitHub) — alur ringan berbasis branch yang jadi standar umum di proyek open source. `main` tidak pernah di-push langsung; semua perubahan lewat pull request.

## Alur kerja

1. **Branch dari `main`**, nama sesuai isinya:
   - `feat/*` — fitur baru
   - `fix/*` — perbaikan bug
   - `docs/*` — dokumentasi saja
2. **Push branch, buka pull request.** Jelaskan apa yang berubah dan kenapa.
3. **CI harus hijau** sebelum merge (lihat [checklist di bawah](#jalankan-sebelum-buka-pr) untuk menjalankannya sendiri dulu).
4. **Review oleh manager** sebelum merge.
5. **Squash merge ke `main`.** Branch dihapus setelah merge.
6. **Rilis = tag**, bukan push manual ke `main`: `vX.Y.Z` (stabil) atau `vX.Y.Z-beta.N` (pra-rilis). Tag yang di-push memicu GitHub Release otomatis; build portabel Windows (`SubYourVid-win64.zip` + `.sha256`, dari `npm run make:portable`) dilampirkan sebagai asset rilis.

Branch protection rule yang dimaksud (require pull request, require status checks lulus sebelum merge) dikonfigurasi manager langsung di GitHub — dokumen ini cuma menjelaskan aturan yang akan berlaku, bukan mengaturnya.

## Design (UI work)

- `docs/DESIGN.md` is the single source of truth for colors, spacing, type, motion — always `var(--sy-*)`, never one-off hex values.
- Changing how the app looks? Update `docs/DESIGN.md` in the same PR (both themes must stay WCAG AA).
- Visual reference mockups: `docs/design/artifact/` — checked into the repo, this is now the canonical source (`docs/qa/design/artifact/` is an old copy, don't use it). `scripts/fidelity-capture.mjs` / `scripts/fidelity-round.mjs` diff the running app against these files directly.

---

## Jalankan sebelum buka PR

```sh
cargo test                                  # tes Rust
cargo clippy --all-targets -- -D warnings   # lint Rust — WAJIB -D warnings
npm run test                                # tes frontend
npm run check                               # lint/format frontend
npm run types:check                         # typecheck frontend
npm run build                               # pastikan build frontend sukses
npm run e2e                                 # end-to-end, kalau menyentuh UI/flow utama
npm run make:portable && npm run test:regression   # WAJIB sebelum push/release (lihat di bawah)
```

### Regression gate — WAJIB sebelum push/release

`npm run test:regression` (`scripts/e2e/regression.mjs`) menjalankan fitur-fitur lama lewat
**packaged build** (`npm run make:portable` dulu), di install dir + data dir yang fresh, di port
terisolasi (`:8012`) — tidak mengganggu `npm run dev` yang sedang jalan di `:8000`. Ini ada karena
beta.2 berulang kali merilis regresi di fitur lama (halaman blank dari build dev yang basi,
diarization macet di 99%, posisi subtitle/avatar yang salah terbakar di export) yang lolos karena
tidak ada yang memverifikasinya ulang sebelum rilis.

Cakupan saat ini (Phase 1 — core flow, wajib hijau sebelum rilis): upload → auto-transcribe →
auto-diarize (VAD+diarize dalam satu job, dengan batas waktu — ini kelas bug yang sama dengan
macet-di-99%) → drag posisi subtitle → avatar mode (name + avatar) → reload tetap tersimpan →
export LANDSCAPE + SHORTS → bukti piksel bahwa subtitle dan avatar benar-benar terbakar di posisi
yang di-drag. Manager menjalankan gate ini; rilis diblokir tanpanya. Hasil: `docs/qa/regression-report.md`.
Pasangan fitur berisiko yang sudah diketahui (dan tes mana yang mengecek tiap pasangan) ada di
`docs/pairwise-interactions.md` — tambahkan baris baru di sana setiap kali menemukan pasangan baru.

Standar verifikasi — poin yang sudah pernah menjebak kita:

- **CI menjalankan clippy dengan `-D warnings`: SEMUA warning = gagal.** `cargo clippy` yang lolos lokal **bukan** bukti hijau — jalankan versi `-D warnings`-nya. (Nyata: warning "by-design" di test di-approve lokal, CI merah.)
- **Folder aset baru di root wajib masuk `COPY` di `Dockerfile`** (contoh nyata: `templates/` — build frontend lokal sukses, Docker gagal "module not found"). Local `npm run build` hijau **bukan** bukti Docker job hijau.
- **Branch protection menolak merge selama CI belum hijau** — jalankan gate yang sama secara lokal supaya PR langsung lolos.

---

## Dampak (checklist PR)

Template PR punya bagian **Dampak** — centang kalau PR menyentuh:

- Migration (`database/`)
- Config/.env (`src/config`, `.env.example`)
- Schema/serde payload (enum `CueStyle`/`TextStyle`/`Effect`)

Kalau ada yang dicentang, isi **Fitur terpengaruh** dan **Test yang dijalankan** sebelum merge —
sebutkan fitur konkret yang bisa kena dampak, dan tes yang benar-benar sudah dijalankan untuk
memverifikasinya (bukan "sudah dites", tapi nama tes/perintahnya). Migration yang menambah/ubah
kolom tambahan wajib lolos regression/upgrade gate (`feat/upgrade-gate`) sebelum rilis, bukan cuma
sebelum merge — lihat [regression gate](#regression-gate--wajib-sebelum-pushrelease) di atas.

PR yang tidak menyentuh area ini biarkan bagian ini kosong/dihapus — jangan jadi beban tambahan
untuk PR fitur biasa.

---

## Contributing to SubYourVid (English, brief)

This project follows [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow) — `main` is never pushed to directly.

- Branch from `main`: `feat/*`, `fix/*`, `docs/*`.
- Open a PR, keep CI green, get it reviewed by the project manager, then squash-merge.
- Releases are tags, not direct pushes: `vX.Y.Z` or `vX.Y.Z-beta.N`. A pushed tag triggers a GitHub Release; the Windows portable build (`SubYourVid-win64.zip` + `.sha256` via `npm run make:portable`) is attached as a release asset.
- Branch protection (require PR, require CI to pass before merge) is configured by the manager on GitHub — this doc describes the intended rule, it doesn't set it.
- Before opening a PR, run the CI-equivalent gates: `cargo test`, **`cargo clippy --all-targets -- -D warnings`** (CI denies ALL warnings — a clean plain `clippy` is NOT proof), `npm run test`, `npm run check`, `npm run types:check`, `npm run build`, and `npm run e2e` if your change touches the UI.
- New top-level asset directories (like `templates/`) must be added to the Dockerfile `COPY` list — a local green build does not prove the Docker job green.
- PR touches `database/`, `src/config`/`.env.example`, or the `CueStyle`/`TextStyle`/`Effect` enums? Check the matching box in the PR template's **Dampak** section and fill in affected features + tests run before merge. Migration changes additionally need the upgrade gate (`feat/upgrade-gate`) green before release.
