# SubYourVid

[![CI](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml/badge.svg)](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Subtitle AI yang beneran di komputer kamu — gratis, privat, tanpa langganan.**

SubYourVid bikin subtitle otomatis dari video kamu pakai AI (Whisper) yang jalan di laptop/PC kamu sendiri, bukan di server orang. Edit subtitle frame-by-frame di browser, kasih style/efek/transisi, lalu render langsung jadi video siap upload — Shorts (9:16) atau landscape (16:9). Gratis, open source, videomu gak pernah keluar dari komputermu.

![SubYourVid — editor subtitle](docs/qa/ui-refresh/editor-chrome-dark.png)

## Kenapa SubYourVid?

- **Auto-subtitle, akselerasi GPU** — transkrip otomatis pakai Whisper, jalan di komputer sendiri; GPU dipakai otomatis kalau terdeteksi.
- **Deteksi pembicara** — bedain siapa ngomong apa secara otomatis.
- **Avatar atau nama pembicara di video** — tampilan vtuber-style (avatar + nama), posisi digeser bebas; atau cukup nama, atau subtitle saja — pilih per proyek.
- **Geser & ukur subtitle langsung di preview** — drag posisi (panduan snap), tarik sudut buat skala, angka X/Y presisi.
- **Potong video per-frame** — trim, split, susun ulang, tanpa render ulang berkali-kali.
- **Timeline dua mode** — tampilan baris per pembicara, atau 4 lajur tetap (Subjudul/Pembicara/Video/Audio) lengkap dengan filmstrip video dan waveform audio — tinggal toggle di header timeline.
- **Efek, transisi & template subtitle** — gaya ala software editing profesional: highlight kata, bounce, glow, plus preset populer (MrBeast, Karaoke Pop, Neon Glow); simpan gaya sendiri jadi template lewat "Simpan sebagai templat".
- **Speaker library lintas proyek** — simpan nama/warna/avatar pembicara, pakai lagi di proyek lain, atau ganti nama langsung dari halaman Pembicara.
- **Export Shorts (9:16), landscape (16:9), atau square (1:1)** — plus kontrol resolusi, fps, encoder (CPU/NVENC), kualitas (CRF), dan toggle burn-subtitle/avatar/SRT terpisah.
- **Export langsung ke folder** — hasil render masuk ke `Videos\SubYourVid` (bisa diganti), tombol "Buka folder" langsung ke Explorer.
- **Kelola model Whisper** — unduh/lihat model lewat halaman Model AI di dashboard, tanpa command line.
- **Tur pemandu** — tur interaktif buat yang baru pertama kali pakai.
- **Dark/light theme, Bahasa Indonesia & English** — pilih sendiri, satu klik di header.

## Tampilan Aplikasi

| Dashboard | Export | Avatar Pembicara |
| --- | --- | --- |
| ![Dashboard proyek](docs/qa/ui-refresh/dashboard-dark.png) | ![Dialog export](docs/qa/ui-refresh/export-dialog-dark.png) | ![Avatar di video](docs/qa/avatar-display/probe-avatar-mode-avatar-dark.png) |

> **Jujur soal screenshot:** ketiganya diambil sebelum beberapa perubahan UI terbaru, jadi gak 100% pas lagi —
> Dashboard belum pakai type-scale/theme-toggle hasil perbaikan token terbaru, dan Export belum nunjukkin
> layout Square 1:1 serta kontrol resolusi/fps/encoder/kualitas yang sekarang ada. Avatar Pembicara masih akurat.
> Belum di-regenerate (opsional): `node scripts/fidelity-round.mjs` bikin ulang proof pixel-fidelity terbaru di
> `docs/qa/fidelity-proof/`, butuh `npm run make:portable` dulu.

## Cara Pakai

### Windows — 30 detik, tanpa terminal

1. **Unduh** `SubYourVid-win64.zip` dari halaman [Releases](https://github.com/IfuuIbad/subyourvid/releases/latest).
2. **Ekstrak** (klik kanan file zip → *Extract All*).
3. **Klik dua kali `SubYourVid Launcher.exe`.** — jendela kecil muncul dengan progress bar (unduhan pertama ~150 MB), selesai → browser kebuka otomatis → splash → pakai. Gak ada jendela terminal sama sekali.
4. Selesai. Launcher bisa ditutup kapan saja (server tetap jalan), atau tombol *Stop* buat benar-benar berhenti.

> **Windows bilang "Windows protected your PC"?** → klik **More info → Run anyway**. Itu normal untuk aplikasi yang belum bersertifikat. Mau lihat terminal ala lama? `start.bat` tetap ada sebagai opsi power-user.

![Layar awal SubYourVid](docs/qa/firstrun/01-first-screen-welcome-splash.png)

Butuh Windows 10 atau lebih baru, RAM ~2 GB. GPU opsional — driver GPU biasa udah cukup, **tidak perlu** install Vulkan SDK.

> whisper-cli (transkripsi, dengan akselerasi GPU/Vulkan) sudah ada di dalam paket. Pertama kali jalan, SubYourVid mengunduh ffmpeg (~150 MB, sekali saja, butuh internet). Setelah itu, jalan tanpa koneksi internet.

**Cara uninstall?** Jalankan `Uninstall SubYourVid.bat` di folder instalasi — ini menghentikan SubYourVid yang sedang berjalan dan menawarkan untuk menghapus folder data di `%LOCALAPPDATA%\SubYourVid` (ada opsi cadangkan video proyek ke Desktop dulu). Setelah itu, hapus saja folder instalasinya — tidak ada entri di "Apps & Features" karena ini aplikasi portable tanpa installer.

Ingin berkontribusi? Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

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
- Minimum: CPU 4-core, RAM 8 GB (pakai model `tiny`/`base`/`small` kalau RAM terbatas)
- Disarankan: RAM 16 GB — default aplikasi (`large-v3`) butuh ini untuk akurasi terbaik
- GPU: opsional, bukan syarat. Kalau whisper-cli-nya dibangun dengan dukungan Vulkan dan GPU
  terdeteksi, transkripsi otomatis pakai GPU (lebih cepat); tanpa itu, CPU tetap jalan normal.
  VRAM yang terpakai kira-kira sama dengan RAM di tabel model — kartu 8 GB (misalnya RX 6600 XT)
  aman untuk model `small`–`large-v3`.
- RAM/VRAM per model (dipakai saat transkripsi berjalan):

  | Model | RAM/VRAM | Catatan |
  | --- | --- | --- |
  | `tiny` | ~1 GB | Tercepat, akurasi terendah |
  | `base` | ~1 GB | Draf cepat |
  | `small` | ~2 GB | Lebih cepat, akurasi lebih rendah |
  | `medium` | ~5 GB | Lebih akurat, lebih lambat |
  | `large-v3` | ~8 GB | **Default yang disarankan** — akurasi terbaik |

  Angka kasar, tergantung panjang audio dan CPU/GPU — lihat [docs/development.md](docs/development.md#whisper-models-approximate).
- whisper-cli: sudah dibundel di paket Windows; ffmpeg: diunduh otomatis saat pertama kali jalan, gak perlu install manual

## FAQ

**Perlu internet?**
Cuma sekali, saat pertama kali jalan (unduh ffmpeg + model AI, ~150 MB — whisper-cli sudah dibundel, gak perlu diunduh). Setelah itu bisa dipakai tanpa internet.

**Data video & subtitle aku disimpan di mana?**
Di komputer kamu sendiri, folder `%LOCALAPPDATA%\SubYourVid`. Gak pernah diupload ke server mana pun.

**Hasil export video-nya ke mana?**
Langsung ke folder `Videos\SubYourVid` di komputer kamu (bisa diganti di dialog Export) — gak perlu diunduh lagi, tombol "Buka folder" langsung buka Explorer ke file-nya.

**Beneran gratis?**
Ya. Open source, lisensi MIT, gak ada biaya tersembunyi atau langganan.

**Model Whisper-nya bisa diganti?**
Bisa — pilih `tiny` / `base` / `small` / `medium` / `large-v3` sesuai kecepatan vs akurasi yang kamu mau.

**Jalan di Mac/Linux?**
Belum ada paket siap-pakai untuk itu. Panduan developer ada di [docs/development.md](docs/development.md).

**Butuh GPU?**
Enggak. GPU itu opsional — kalau ada dan whisper-cli-nya mendukung Vulkan, transkripsi otomatis lebih cepat pakai GPU; tanpa GPU, CPU tetap jalan normal. Kalau komputer kamu gak punya driver dengan dukungan Vulkan sama sekali, SubYourVid otomatis pindah ke CPU sendiri dan kasih tahu lewat notifikasi di dialog transkripsi — bukan error atau macet. Dialog transkripsi (bagian "Lanjutan") menunjukkan perangkat yang bakal dipakai, dan kamu bisa pindah ke CPU secara manual kapan saja.

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE) — disediakan apa adanya ("as-is"), tanpa garansi dalam bentuk apa pun. SubYourVid adalah perangkat lunak open source; penggunaannya menjadi tanggung jawab kamu sendiri.

Untuk arsitektur, struktur proyek, dan referensi API: lihat folder [docs/](docs/). Evaluasi akurasi
Whisper Bahasa Indonesia (model, VAD, prompt) ada di [docs/eval/whisper-id-accuracy.md](docs/eval/whisper-id-accuracy.md).

---

## English (brief)

SubYourVid is a free, open-source, local-first subtitle studio: it transcribes your video with Whisper running on your own machine (no cloud upload), lets you edit subtitles frame-accurately in a dual-mode timeline (per-speaker rows, or Subtitle/Speaker/Video/Audio lanes with filmstrip + waveform), apply styles/effects/templates, then burns them into a Shorts (9:16), landscape (16:9), or square (1:1) export with resolution/fps/encoder/quality controls.

- **Windows:** download `SubYourVid-win64.zip` from [Releases](https://github.com/IfuuIbad/subyourvid/releases/latest), extract, double-click `start.bat`. No terminal needed.
- **Contributing?** See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, and [docs/development.md](docs/development.md) for developer setup ([architecture.md](docs/architecture.md) / [structure.md](docs/structure.md) / [api.md](docs/api.md) for deeper reference).
- **System requirements:** 4-core CPU, 8 GB RAM minimum (use `tiny`/`base`/`small` on limited RAM), 16 GB recommended — the app's default model (`large-v3`) needs it for best accuracy. A GPU is optional — if whisper-cli is built with Vulkan support and a GPU is detected, transcription defaults to it and runs faster; otherwise CPU works fine. If a machine has no Vulkan-capable driver at all, SubYourVid falls back to CPU on its own and shows a notice in the transcribe dialog instead of failing. VRAM use tracks the RAM figures below (an 8 GB card covers `small`-`large-v3`).
- **Exports land directly in `Videos\SubYourVid`** (editable in the Export dialog) — no download step; "Open folder" jumps straight to the file in Explorer.
- **Uninstalling:** run `Uninstall SubYourVid.bat` in the install folder — it stops any running SubYourVid and offers to delete the data folder at `%LOCALAPPDATA%\SubYourVid` (with an option to back up your project videos to the Desktop first), then just delete the install folder yourself. No "Apps & Features" entry — it's a portable app with no installer.

  | Model | RAM/VRAM while transcribing | Notes |
  | --- | --- | --- |
  | `tiny` | ~1 GB | Fastest, least accurate |
  | `base` | ~1 GB | Quick drafts |
  | `small` | ~2 GB | Faster, less accurate |
  | `medium` | ~5 GB | More accurate, slower |
  | `large-v3` | ~8 GB | **Recommended default** — best accuracy |

Licensed under [MIT](LICENSE), provided as-is.
