# SubYourVid

[![CI](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml/badge.svg)](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Subtitle AI yang beneran di komputer kamu — gratis, privat, tanpa langganan.**

SubYourVid bikin subtitle otomatis dari video kamu pakai AI (Whisper) yang jalan di laptop/PC kamu sendiri, bukan di server orang. Edit subtitle frame-by-frame di browser, kasih style/efek/transisi, lalu render langsung jadi video siap upload — Shorts (9:16) atau landscape (16:9). Gratis, open source, videomu gak pernah keluar dari komputermu.

![SubYourVid — editor subtitle](docs/qa/baseline/editor-default-dark.png)

## Kenapa SubYourVid?

- **Auto-subtitle lokal** — transkrip otomatis pakai Whisper, jalan di komputer sendiri.
- **Deteksi pembicara** — bedain siapa ngomong apa secara otomatis.
- **Potong video per-frame** — trim, split, susun ulang, tanpa render ulang berkali-kali.
- **Efek, transisi & template subtitle** — gaya ala software editing profesional, tinggal pilih.
- **Export Shorts (9:16) atau landscape (16:9)** — subtitle langsung di-burn ke video.
- **Dark/light theme, Bahasa Indonesia & English** — pilih sendiri.

## Tampilan Aplikasi

| Dashboard | Export |
| --- | --- |
| ![Dashboard proyek](docs/qa/baseline/dashboard-withprojects-dark.png) | ![Dialog export](docs/qa/baseline/editor-export-dialog-dark.png) |

## Cara Pakai

### Windows — 30 detik, tanpa terminal

1. **Unduh** `SubYourVid-win64.zip` dari halaman [Releases](https://github.com/IfuuIbad/subyourvid/releases/latest).
2. **Ekstrak** ke folder mana saja (Desktop, Downloads, dll).
3. **Klik dua kali `start.bat`.**

Browser terbuka otomatis ke SubYourVid. Gak perlu install Docker, gak perlu buka terminal.

> Pertama kali jalan, SubYourVid mengunduh ffmpeg + whisper-cli (~200 MB total, sekali saja, butuh internet). Setelah itu, jalan tanpa koneksi internet.

### Developer

```sh
git clone https://github.com/IfuuIbad/subyourvid.git
cd subyourvid
docker compose up --build
```

Panduan lengkap (requirement, setup tanpa Docker, konfigurasi `.env`, command development): [docs/development.md](docs/development.md).

## Perbandingan

| | SubYourVid | Tool subtitle cloud pada umumnya |
| --- | --- | --- |
| Tempat proses | Lokal, di komputer kamu | Server milik perusahaan lain |
| Biaya | Gratis, selamanya | Umumnya langganan bulanan |
| Video/audio kamu | Gak pernah keluar dari komputer | Diupload ke server mereka |
| Bahasa UI | Indonesia & English | Umumnya English saja |
| Efek/transisi/template | Bawaan, gratis | Sering jadi fitur premium |
| Kode sumber | Terbuka (lisensi MIT) | Tertutup |

## Kebutuhan Sistem

- Windows 10 atau lebih baru (64-bit)
- RAM: ~2 GB untuk model Whisper `small` (model lain bisa lebih kecil/besar — lihat [docs/development.md](docs/development.md#whisper-models-approximate))
- ffmpeg & whisper-cli: diunduh otomatis saat pertama kali jalan, gak perlu install manual

## FAQ

**Perlu internet?**
Cuma sekali, saat pertama kali jalan (unduh ffmpeg + model AI, ~200 MB). Setelah itu bisa dipakai tanpa internet.

**Data video & subtitle aku disimpan di mana?**
Di komputer kamu sendiri, folder `%LOCALAPPDATA%\SubYourVid`. Gak pernah diupload ke server mana pun.

**Beneran gratis?**
Ya. Open source, lisensi MIT, gak ada biaya tersembunyi atau langganan.

**Model Whisper-nya bisa diganti?**
Bisa — pilih `tiny` / `base` / `small` / `medium` / `large-v3` sesuai kecepatan vs akurasi yang kamu mau.

**Jalan di Mac/Linux?**
Belum ada paket siap-pakai untuk itu; pakai jalur developer (Docker atau `cargo run`) di [docs/development.md](docs/development.md).

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE) — disediakan apa adanya ("as-is"), tanpa garansi dalam bentuk apa pun. SubYourVid adalah perangkat lunak open source; penggunaannya menjadi tanggung jawab kamu sendiri.

Untuk arsitektur, struktur proyek, dan referensi API: lihat folder [docs/](docs/).

---

## English (brief)

SubYourVid is a free, open-source, local-first subtitle studio: it transcribes your video with Whisper running on your own machine (no cloud upload), lets you edit subtitles frame-accurately, apply styles/effects/templates, then burns them into a Shorts (9:16) or landscape (16:9) export.

- **Windows:** download `SubYourVid-win64.zip` from [Releases](https://github.com/IfuuIbad/subyourvid/releases/latest), extract, double-click `start.bat`. No terminal, no Docker.
- **Developer:** `git clone` + `docker compose up --build` (or run locally with `cargo run`) — see [docs/development.md](docs/development.md) for full setup, and [docs/architecture.md](docs/architecture.md) / [docs/structure.md](docs/structure.md) / [docs/api.md](docs/api.md) for the deeper reference.

Licensed under [MIT](LICENSE), provided as-is.
