# Google Flow prompts — fixture akurasi whisper (slot kosong PENDING.md)

Cara pakai:
1. Buka flow.google.com (akun langganan lo) → New video → tempel SATU prompt di bawah.
2. Unduh hasilnya → taruh di `C:\Users\paimon\Videos\` dengan nama sesuai slot.
3. Bilang ke gw: "klip slot (b) ready" → worker bikin fixture: transkrip referensi =
   naskah persis di prompt ini (ground truth pasti!), verifikasi suara vs naskah.

Catatan jujur: Flow bisa menyimpang sedikit dari naskah. Kalau hasilnya beda dari
naskah, itu BUKAN ground truth — buang atau catat deviasi. Subtitle kebakar diminta
biar ada referensi visual juga (kayak klip alpi).

---

## (b) Multi-talker overlap / gaming rage — ~30 detik

Two friends rage-playing a horror co-op game at an internet cafe. Camera handheld,
shaky, close on their faces lit by monitors. BOTH talk AT THE SAME TIME, overlapping,
yelling over each other in casual Indonesian with profanity — one screams in shock,
the other talks fast over him. Loud keyboard smashes and game sound effects in the
background. Burned-in Indonesian subtitles at the bottom showing EXACTLY what each
person says, both subtitle lines stacked when they overlap.

Dialogue (read verbatim, overlapping as described):
- Speaker A (screaming): "ANJING! DIA DI BELAKANG GUE! COK, LARI! LARI!"
- Speaker B (talking over him, fast): "GUE UDAH BILANG JANGAN KE SANA, BODOH! TUH DIA, TUH DIA, TEMBAK!"
- Speaker A (yelling again): "MATI GUE, MATI GUE — NAJIS BANGET INI GAME!"

Duration ~30 seconds. Style: raw webcam-like footage, no music, only game SFX and voices.

## (c) Fast speech — ~25 detik

A single energetic Indonesian podcaster talking EXTREMELY fast, like a speed-run
commentator, close-up mic shot in a small studio. Clear voice, no background music.
Burned-in Indonesian subtitles at the bottom matching every word exactly.

Dialogue (read verbatim, at very fast pace):
"Cepetan ya dengerin ini gue cuma punya dua puluh detik jadi gue ngomong cepat banget
ya begini kalau kamu mau ekspor video kamu harus pilih dulu resolusinya terus fps-nya
baru encodernya abis itu tinggal klik ekspor deh gampang banget kan cepet kan bener kan?"

Duration ~25 seconds. Style: static camera, talking head, clean audio.

## (e) Code-switch storm (id/en mid-sentence) — ~30 detik

One Indonesian young woman vlogging outdoors, walking, talking casually to camera,
switching between Indonesian and English MID-SENTENCE every few words (Indonesian
sentence with English words embedded naturally, then reverse). Light city ambient
noise. Burned-in Indonesian subtitles at the bottom matching every word exactly.

Dialogue (read verbatim):
"Okay guys hari ini gue lagi di downtown terus gue mau try the new coffee shop yang
lagi viral banget itu sih, basically mereka serve single origin beans tapi the vibe
-nya totally aesthetic abis, so kalau kalian lagi stay di area ini recommended banget
to visit, trust me you won't regret it, karena rasanya genuinely enak banget dan
harganya juga masih affordable sih menurut gue."

Duration ~30 seconds. Style: natural daylight, handheld selfie vlog.

## (d-variant) Real loud music + voice (pengganti sintesis) — ~30 detik

Gaming montage narrator speaking Indonesian OVER loud energetic electronic music
(bass-boosted, club level) — music clearly too loud under the voice, speech partially
masked. Burned-in Indonesian subtitles at the bottom matching every word exactly.

Dialogue (read verbatim):
"Oke teman-teman welcome back ke channel gue kali ini kita bakal push rank sampe
 Mythic malam ini jadi stay terus ya jangan skip videonya karena ada banyak clutch
 gila yang bakal gue tunjukin ke kalian semua, let's go!"

Duration ~30 seconds. Style: fast game clips montage, neon overlays.

---

Urutan rekomendasi: (b) dulu (paling dibutuhkan, paling susah disintesis sendiri),
lalu (c), (e), varian (d).

---

# BATCH2 — target kelemahan terukur whisper (angles belum keuji)

## (g) Angka & harga — zone error klasik
Single Indonesian speaker, clear studio voice, no music. Reads a price/spec list
verbatim, fast enough to be natural:
"Harga paketnya seratus lima puluh ribu untuk tiga puluh hari, depositonya dua
ratus ribu, nomor hape gue nol delapan lima tiga tujuh sembilan satu dua empat
enam delapan, tanggal rilisnya dua puluh tujuh Desember dua ribu dua puluh enam,
resolusinya dua lima enam kali satu empat empat puluh, enam puluh fps, delapan
bit per channel."
Burned-in subtitles matching exactly. Duration ~25s.

## (h) Nama tempat & brand (uji hotwords)
Vlog walking through Jakarta, naming real places/brands repeatedly:
"Kita mulai dari Bundaran HI terus lewat Jalan Sudirman ke Grand Indonesia,
makan siang di Bakmi GM, beli kopi di Kopi Kenangan, abis itu naik Gojek ke
Plaza Senayan — oh iya jangan lupa mampir Tokopedia Office yang di Sudirman
Tower ya, dari sana kelihatan banget Monas-nya."
Burned-in subtitles matching exactly. Duration ~30s.

## (i) Aksen daerah (generalization)
Same script, THREE short clips by three speakers with distinct regional accents
(Javanese-accented, Sundanese-accented, Batak-accented Indonesian), each ~15s:
"Saya dari Surabaya mau berangkat jam tujuh pagi naik kereta ke Bandung,
kata ibu saya bawa oleh-oleh cireng sama keripik talas, nanti sampai sana
telepon saja bilang sudah sampai stasiun."
Burned-in subtitles matching exactly (same text all three).

## (j) Bisikan + jarak mic (VAD/no-speech stress)
Close-mic WHISPERING, very quiet, plus one take from2 meters away:
"Psst... jangan bunyikan dulu, dia lagi tidur, nanti kita kabur lewat belakang
ya, tunggu gue hitung tiga... satu... dua... tiga... lari!"
Two variants (close whisper / far quiet). Burned-in subtitles. ~15s each.

## (k) Tertawa & batuk di tengah kata (hallucination trigger)
Speaker laughing WHILE talking, coughing mid-sentence, losing breath:
"Hahahaha anjir itu lucu banget — *batuk* — ya ampun gue ketawa sampe sakit
perut, *batuk batuk* — lanjut ya, jadi tadi gue bilang apa tadi? Oh iya..."
Burned-in subtitles matching exactly. ~20s.

## (l) Lo-fi telepon (denoise path)
Phone-call quality: narrowband, compression artifacts, slight static:
"Halo halo mas, saya mau konfirmasi pesanan yang kemarin ya, yang dua puluh
liter itu, sudah dikirim belum? Kalau belum tolong hari ini dikirim ke alamat
yang di Kemang nomor lima belas ya, terima kasih."
Burned-in subtitles. ~25s.

## (m) Slang berat gen-z (kamus prompt)
Casual group chat voice-note energy, heavy slang + abbreviations:
"Gw udah di depan nih, lu keluar belum sih? Gas gas, kabarnya tempatnya rame
banget dari tadi, kepo duluan ah — btw yang kemarin itu beneran bikin ngakak
parah sih, gw sampe sakit perut, sumpah seru abis, lu gak ikut rugi deh."
Burned-in subtitles matching exactly. ~25s.

## (n) Ganti pembicara cepat tanpa tumpang-tindih
Four speakers, rapid clean turn-taking (no overlap), one sentence each:
A: "Hari apa kita berangkat?" B: "Jumat pagi." C: "Jam berapa?" D: "Jam enam
stasiun, jangan telat ya." A: "Oke gue bawa kopi." B: "Sip."
Burned-in subtitles (each line = its speaker). ~20s.


## (o) Kata kasar berat — inti akurasi umpatan (user: allow high risk)
Two guy-friends ranting at a game, NATURAL casual swearing (Indonesian + English
mixed), annoyed tone, talking over each other occasionally. This is how people
actually talk - swear words must come out clearly and UNFILTERED:
"Goblok bener anjing servernya mati lagi — fuck this shit, gue udah nunggu
lima belas menit cok! Asu banget lah, tai lo connection-nya, bangsat emang ini
provider. Bajingan, gue match-nya kalah terus karena lag, fuck fuck fuck —
anjingjingjing, males gue main. Cok, lu dengerin gue gak sih? Goblok!"
Second speaker laughing: "Hahaha tai lu emang, asu, sabar dong bangsat —
fuck it, kita makan aja lah, sialan gue lapar."
Burned-in subtitles matching EXACTLY (every swear word spelled as spoken:
anjing, cok, asu, bangsat, goblok, tai, bajingan, sialan, fuck, shit).
Duration ~30s. Style: two guys at a desk setup, raw energy, no music.

FALLBACK if Flow refuses the prompt (safety filter): record it yourself - read
the same script into your phone mic with a friend (or edge-tts may refuse too;
human voice is the guaranteed path), keep the script = ground truth.
