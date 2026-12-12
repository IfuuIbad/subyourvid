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

## Jalankan sebelum buka PR

```sh
cargo test                     # tes Rust
cargo clippy --all-targets     # lint Rust
npm run check                  # lint/format frontend
npm run types:check            # typecheck frontend
npm run e2e                    # end-to-end, kalau menyentuh UI/flow utama
```

Semua ini juga yang dijalankan CI (`.github/workflows/ci.yml`) — jalankan dulu secara lokal supaya PR langsung hijau.

---

## Contributing to SubYourVid (English, brief)

This project follows [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow) — `main` is never pushed to directly.

- Branch from `main`: `feat/*`, `fix/*`, `docs/*`.
- Open a PR, keep CI green, get it reviewed by the project manager, then squash-merge.
- Releases are tags, not direct pushes: `vX.Y.Z` or `vX.Y.Z-beta.N`. A pushed tag triggers a GitHub Release; the Windows portable build (`SubYourVid-win64.zip` + `.sha256` via `npm run make:portable`) is attached as a release asset.
- Branch protection (require PR, require CI to pass before merge) is configured by the manager on GitHub — this doc describes the intended rule, it doesn't set it.
- Before opening a PR, run: `cargo test`, `cargo clippy --all-targets`, `npm run check`, `npm run types:check`, and `npm run e2e` if your change touches the UI — same checks CI runs.
