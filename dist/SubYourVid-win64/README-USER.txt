SubYourVid - Baca Dulu
======================

Cara menjalankan:
1. Ekstrak folder ini ke mana saja (Desktop, Downloads, dll).
2. Klik dua kali "start.bat".
3. Tunggu beberapa saat. Jendela browser akan terbuka otomatis ke SubYourVid.

Yang terjadi di belakang layar (sekali saja, saat pertama kali dijalankan):
- SubYourVid membuat folder data pribadi di %LOCALAPPDATA%\SubYourVid
  (database, video yang diunggah, dan model AI disimpan di sana, bukan di
  folder ini, jadi folder ini aman untuk dipindah atau diperbarui).
- SubYourVid mengunduh dua program pendukung yang diperlukan untuk transkrip
  dan ekspor video: ffmpeg dan whisper-cli (sekitar 200 MB total). Unduhan ini
  butuh koneksi internet dan hanya terjadi sekali.

Menjalankan lagi:
- Klik dua kali "start.bat" lagi. Kali ini akan jauh lebih cepat karena semua
  sudah terpasang.

Menutup aplikasi:
- Tutup kedua jendela hitam (command prompt) yang terbuka saat start.bat
  berjalan. Menutup tab browser saja tidak menghentikan aplikasinya.

Butuh bantuan?
- Jika start.bat menampilkan pesan error, catat pesannya dan laporkan ke tim
  pengembang beserta isi file di %LOCALAPPDATA%\SubYourVid\storage\logs.
