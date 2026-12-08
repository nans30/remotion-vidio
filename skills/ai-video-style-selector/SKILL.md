---
name: ai-video-style-selector
description: >-
  Router skill untuk membuat video animasi AI vertikal (Remotion + Three.js / React Three Fiber)
  dari koleksi skill di D:\gawean. Gunakan skill ini setiap kali user ingin membuat video AI/shorts
  atau menyebut style "RobMotion / Ridwan Tamami / Roblox / avatar balok", "Claude Animated /
  cartoon 3D / claude-animated-shorts", atau "Toxic Style / style toxic / low-poly chibi".
---

# AI Video Style Selector (`D:\gawean`)

Skill ini memilih dan mengaktifkan workflow pembuatan video animasi AI berdasarkan style yang diminta user.

## Pilihan Style

| Style | Kata Kunci User | File Skill Utama | Ciri Visual |
| :--- | :--- | :--- | :--- |
| **RobMotion (Ridwan Tamami)** | `robmotion`, `romotion`, `ridwan tamami`, `roblox`, `avatar balok`, `blocky`, `game showcase` | `D:\gawean\robmotion-by-ridwan-tamami\SKILL.md` + `C:\Users\hitam\.gemini\config\skills\roblox-in-this-town\SKILL.md` | Avatar balok plastik 3D berwajah stiker, set 3D khusus cerita, player-camera + hard-cut + punch-in twist, caption safe-zone sinkron VO (Remotion + R3F). |
| **Roblox Studio MCP ("In This Town")** | `in this town`, `roblox studio`, `mcp roblox` | `C:\Users\hitam\.gemini\config\skills\roblox-in-this-town\SKILL.md` | Workflow viral Roblox story Shorts via Roblox Studio MCP (player-camera FOV 55–70, tempat hidup & ramai, contact sheet QA). |
| **Claude Animated (Cartoon 3D)** | `claude animated`, `claude-animated-shorts`, `cartoon 3d`, `kartun 2d di 3d`, `bean head`, `bridge` | `D:\gawean\claude-animated-shorts\SKILL.md` | Karakter kartun 2D (bean-head + garis tinta) di dalam dunia 3D (Three.js + Remotion), gliding camera, lighting atmosferik / storybook. |
| **Toxic Style** | `toxic style`, `style toxic`, `low-poly chibi`, `chibi toxic`, `sitcom low-poly` | `C:\Users\hitam\.gemini\config\skills\toxic-style\SKILL.md` | Low-Poly Flat-Shaded Chibi 3D berwajah 3D fisik, lighting golden-hour hangat kontras cerita sarkas/komedi, sitcom hard-cut, subtitle center-frame. |
| **Toon2D Shorts (2D Parallax)** | `toon2d`, `toon 2d`, `kartun 2d penuh`, `parallax 2d`, `skia` | `C:\Users\hitam\.gemini\config\skills\toon2d-shorts\SKILL.md` | 100% 2D kartun bergaris tinta + set lukisan parallax 4–6 depth planes, lighting per babak cerita, CPU-only Python (`skia-python` + ffmpeg). |
| **Claude Hand-Drawn 2D** | `hand-drawn`, `storybook 2d`, `watercolour`, `brush ink`, `animasi semut`, `claude-animation`, `low-poly 2d` | `C:\Users\hitam\.gemini\config\skills\claude-animation\SKILL.md` | Animasi 2D gambar tangan berbasis JS Canvas (`@napi-rs/canvas`): brush-ink, watercolour, paper grain, rig chibi/ant/critter, atau action game hit-stop. |
| **2D Stickman Explainer ("What If")** | `stickman`, `what if`, `stick figure`, `explainer 2d` | Adaptasi Remotion/Canvas atau Google Flow Prompt Pack | Flat 2D vector stickman sinematik (kepala hitam bulat, mata oval putih, hoodie biru + warm rim light, diagram papan tulis bercahaya). |
| **Reverse Video (Bedah Referensi)** | `reverse`, `reverse engineer`, `bedah video`, `teardown`, `tirukan gaya channel` | `C:\Users\hitam\.gemini\config\skills\reverse-video\SKILL.md` | Alat analisis otomatis (yt-dlp + OpenCV + Whisper + Demucs) untuk membedah pacing, cut rate, kamera, warna, audio & caption video kompetitor menjadi `teardown.md` + `style.json`. |
| **Style Short (Clone Structure + Auto-Loop)** | `style short`, `overnight loop`, `tirukan style channel`, `compare loop` | `C:\Users\hitam\.gemini\config\skills\style-short\SKILL.md` | Mengambil 3 link channel referensi → bedah via `reverse-video` → pisahkan aturan viral (Keep) vs identitas orisinal (Yours) → bangun & skor otomatis berulang di Remotion + Three.js. |

## Prosedur

1. **Deteksi style dari perintah user:**
   - Jika user menyebut style **RobMotion / Ridwan Tamami** → segera baca `D:\gawean\robmotion-by-ridwan-tamami\SKILL.md` dan ikuti seluruh alur kerjanya (jangan mengubah isi folder `D:\gawean\robmotion-by-ridwan-tamami`).
   - Jika user menyebut style **Claude Animated** → segera baca `D:\gawean\claude-animated-shorts\SKILL.md` dan ikuti seluruh alur kerjanya.
   - Jika user menyebut **Toxic Style / style toxic** → segera baca `C:\Users\hitam\.gemini\config\skills\toxic-style\SKILL.md` dan ikuti seluruh alur kerjanya.
   - Jika user meminta buat video AI tapi **belum menyebut style**, tanyakan singkat dalam 1 pertanyaan: mau pakai **RobMotion**, **Claude Animated**, atau **Toxic Style**?
2. **Jangan mencampur aturan kedua style** kecuali user secara eksplisit meminta gabungan.

## Catatan Render Lokal & Struktur Folder (Mesin User)

- **SATU folder kerja untuk semua video baru:** Selalu kerjakan semua video baru (baik style **RobMotion** maupun **Claude Animated**) di dalam **`D:\gawean\claude-animated-shorts`** — **JANGAN** membuat folder proyek baru terpisah di `D:\gawean\`.
  - Pisahkan kode tiap video di `D:\gawean\claude-animated-shorts\src\videos\<slug-video>\` dan daftarkan `<Composition>` baru di `src\Root.tsx`.
  - Simpan audio tiap video di `D:\gawean\claude-animated-shorts\public\audio\<slug-video>\`.
  - Untuk style **RobMotion**, gunakan/salin engine avatar balok dari `D:\gawean\robmotion-by-ridwan-tamami\template\src\engine\` ke `src\robmotion-engine\` di dalam `claude-animated-shorts` (jangan ubah folder asli `robmotion-by-ridwan-tamami`).
- **Folder output video default:** `D:\vid gawean\` (simpan hasil `.mp4` final di sini bila user menyebut "folder vidio gawe" / "vid gawean" atau tidak menentukan lokasi lain).
- **Browser Remotion:** Jika `chrome-headless-shell` error (`EFTYPE`), gunakan Microsoft Edge:
  `--browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`
- **Optimasi RAM & GPU (12 GB RAM, RTX 4050):**
  - Gunakan `--gl=angle --concurrency=1` untuk render Three.js/WebGL (lebih cepat dan mencegah Chrome OOM).
  - Untuk video panjang (>1.500 frame), pecah render per chunk (±500–1.000 frame) dengan `--muted`, lalu gabungkan video + audio memakai `ffmpeg` agar tidak kehabisan RAM.

## Standar Kualitas YouTube Shorts (Wajib Otomatis di Semua Batch)

1. **Subtitle Safe Zone YouTube Shorts:**
   - Posisi vertikal wajib di **68%–74% dari atas kanvas** (`top: "71%"`, `transform: translateY(-50%)`, atau `y ≈ 1300–1420px` pada `1080×1920`) agar aman dari judul/deskripsi kiri bawah dan scrub bar.
   - Margin kanan wajib **`>= 148px`** (skala `1080px`, `right: Math.round(148 * sc)`) agar tidak tertutup tombol interaksi kanan YouTube Shorts (Like, Comment, Share, Remix).
   - **Maksimal 2 baris pendek** per cue (pecah kalimat panjang menjadi cue terpisah), font tebal (`fontWeight: 900`), outline gelap tajam (`WebkitTextStroke`) + drop shadow pekat.
2. **Pacing Rapat & Variasi Shot (Anti-Statis):**
   - Ganti sudut kamera / cut setiap **2–4 detik** (variasi wide, close-up, reaction cut, slow push-in/pull-back). Hindari shot diam >4 detik.
   - Hook 0–4 detik pertama harus langsung masuk ke aturan/kejanggalan utama tanpa basa-basi.
   - Saat suara karakter lain / gangguan masuk, selipkan **reaction cut** tokoh utama agar kontras emosinya terasa.
   - Pada klimaks/twist: pakai **punch-in cepat + micro-shake tipis + rim light tajam** pada sosok/petunjuk utama, lalu tutup cepat dengan rewatch hook.
3. **Audio Rapat & Bersih:**
   - Pangkas jeda mati (dead air) antar track VO (gap natural ~0.15–0.35 detik), sinkronkan SFX tepat di cut/punch-in, dan jaga BGM tipis agar VO selalu jernih.
4. **Approval Gate & Visual QA:**
   - Selalu render preview (`540×960`) terlebih dahulu, inspeksi frame QA (posisi subtitle safe-zone, wajah karakter, klimaks, dan pastikan tidak ada kamera yang terhalang punggung/badan tokoh), dan tunggu approval user sebelum render Full HD `1080×1920` ke `D:\vid gawean\`.
5. **Gore & Bercak Darah Aman YouTube:**
   - Untuk horor/thriller, gunakan hanya **bercak/noda merah gelap tipis** di tepi properti/lantai remang serta bayangan/siluet ganjil; **dilarang** menampilkan luka terbuka/menganga, mutilasi, organ, atau genangan/muncratan darah grafis.
6. **Penutup CTA `SUBSCRIBE @ronsquarter`:**
   - Tampilkan pill/badge **`SUBSCRIBE @ronsquarter`** di zona aman atas-tengah (`top: 22%`, tidak menabrak subtitle `71%` maupun tombol kanan Shorts) pada 2–3 detik terakhir bersamaan dengan penutup rewatch/spoken CTA tanpa memperpanjang durasi kosong.
7. **Thriller Psikologis, Framing Anti-Overzoom & Tekstur Organik:**
   - Tanam petunjuk visual rewatch sejak detik 0–5 (misal usapan tipis di kusen atau pergerakan halus properti) agar kalimat rewatch di akhir benar-benar terbukti saat penonton memutar ulang dari awal.
   - **Base Camera = Player-Camera / Medium Framing (bukan interview close-up terus-terusan):** Default jarak kamera cukup lebar agar ruangan, properti, dan konteks cerita terlihat penuh (`FOV 46–60` untuk medium/wide); batasi close-up ketat hanya **10–15% durasi** khusus shock/twist (maks 1–1,5 detik, jangan 2 close-up berturut-turut!).
   - **3-Layer Surface Rule (`base → texture → edge`):** Gunakan **CanvasTexture organik** untuk noda usapan jari, bayangan cakar, jam dinding, atau detail permukaan (hindari kotak merah/hitam flat polos), dan pakai wajah `scpHorror` untuk sosok horor utama agar lebih menyeramkan.
   - **Sound 0,03s sebelum impact & Light = Act Structure:** Tempatkan stinger/SFX tepat `~0,03 detik` sebelum contact/twist, dan ubah mood cahaya jelas antar babak (setup → ketegangan redup/kedip → klimaks kontras merah-biru).
   - **Standar Rules Horror `@ronsquarter` (Update Evaluasi Gagang Pintu 8.2k & Kolong Kasur v3):**
     - **Durasi Sweet Spot:** `65–78 detik` (`1:05–1:18`) untuk retensi tinggi & *auto-loop rewatch*.
     - **Transisi Pose Natural di Awal:** Jika latar malam/tidur, mulai dari pose rebahan/tidur natural (`rotX ≈ -Math.PI * 0.44`) dengan ekspresi `uneasy` (bukan berdiri tegak tersenyum), lalu transisi *jolt* bangun kaget saat pemicu terjadi.
     - **Anti Shot Statis:** Di fase ketegangan/investigasi, WAJIB pecah hard-cut / punch-in setiap **`2–3 detik`** (berganti antara detail objek, bayangan gelap/kilatan mata, dan *cut-back* ekspresi waspada/panik karakter).
     - **Clue Rewatch Nyata:** Setiap ada kalimat ajakan *rewatch* (*"ada dari detik ke berapa?"*), WAJIB tanam siluet/mata samar yang benar-benar terlihat sejak detik `00:03`.
     - **Impact Twist & CTA Cepat:** Momen twist wajib disertai gerakan entitas mendekat/menoleh langsung ke wajah karakter + *rapid punch-in* + *micro-shake* + lampu kamar meredup kontras. Setelah pertanyaan rewatch, langsung tampilkan badge tegas `SUBSCRIBE @RONSQUARTER` (ringkas ≤3.5 detik, tanpa silence kosong di belakang).
     - **Aturan Aman YouTube & Safe Zone:** Dilarang luka terbuka, mutilasi, organ, atau darah muncrat; pertahankan creepy/thriller aman. Subtitle wajib 2 baris pendek di safe zone `y ~1300–1420px` (`top: 70%`) dengan outline gelap tajam + shadow.
