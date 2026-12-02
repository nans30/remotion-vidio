---
name: toxic-style
description: >-
  Pembuat video animasi vertikal 9:16 bergaya "Toxic Style" (Low-Poly Flat-Shaded Chibi 3D dengan
  wajah 3D fisik, lighting interior hangat/golden-hour yang kontras dengan cerita komedi/sarkas/barbar,
  kamera sitcom hard-cut, dan subtitle center-frame 1-3 kata putih + kuning kapital di punchline)
  menggunakan Remotion + React Three Fiber di workspace D:\gawean\claude-animated-shorts.
  Gunakan setiap kali user menyebut "toxic style", "style toxic", atau "low-poly chibi komedi/sarkas".
---

# Toxic Style — Low-Poly Flat-Shaded Chibi 3D Shorts

Gaya animasi cerita pendek vertikal (`9:16`, `1080×1920`, `30fps`, pratinjau `540×960`) untuk cerita POV komedi, sarkas, *unhinged*, atau *chaotic* dengan visual 3D low-poly yang hangat dan bersih.

## 1. Ciri Khas Visual & Geometri (Wajib)
- **Low-Poly Faceted (`flatShading: true`):** Seluruh mesh (kepala, badan, tangan, rambut, topi, meja, kursi, jam dinding, properti) memakai `MeshStandardMaterial({ flatShading: true, roughness: 0.85, metalness: 0 })` agar permukaan bersegi tajam dan *matte* (bukan plastik glossy seperti RobMotion).
- **Proporsi Chibi Kepala Besar:**
  - Kepala bulat low-poly (`IcosahedronGeometry` / `SphereGeometry` detail rendah 10×7) berukuran besar (hampir selebar bahu).
  - Hidung segitiga/piramida kecil menonjol di tengah wajah, telinga blok kecil di samping, kepalan tangan chunky bersegi, torso dan lengan blocky ramping.
- **Wajah 3D Fisik (Bukan Stiker Datar):**
  - Mata: oktagon/poligon hitam pekat menempel sedikit menonjol di permukaan wajah.
  - Alis: **dua balok tipis 3D** yang berubah sudut secara *snappy* (datar santai `0`, menukik tajam kesal/marah `±0.42 rad`, naik kaget).
  - Mulut: strip pendek 3D (garis datar saat *deadpan*, melengkung/terbuka saat teriak atau *punchline*).
- **Outfit & Rambut Kasual:**
  - Rambut blok bertingkat / poni kotak (*stepped fringe*), topi baseball terbalik (*backwards cap*) dengan visor datar, hoodie bertali putih, sweater polos warna hangat/kontras (oranye bata, teal, navy, abu), sepatu putih.
- **Pencahayaan & Palet Warna (*Warm Golden-Hour Interior*):**
  - Dinding krem hangat (`#e8dec8`), cahaya matahari sore miring (`directionalLight` hangat `#ffd9a0`) yang membentuk bayangan lembut di dinding, properti sederhana yang rapi (meja sekolah kayu krem, papan mading cokelat dengan kertas warna-warni, jam dinding low-poly, loker/meja kantin).
  - **Kontras komedi:** visual hangat/lucu/chill berbanding terbalik dengan dialog/monolog yang barbar, sarkas, atau emosional.

## 2. Pola Kamera & Editing (Sitcom Hard-Cut)
- **Potongan keras (*hard-cut*) cepat** tanpa transisi lebay:
  1. *Medium two-shot* (dua karakter berinteraksi di meja/koridor/kantin).
  2. *Tight deadpan close-up* ke wajah karakter saat bereaksi atau melontarkan sarkasme.
  3. *Over-the-shoulder* miring saat karakter satu mengganggu karakter lain.
  4. *Quick location cut* saat cerita pindah cepat (kelas → koridor → kantin → lokasi berikutnya).
- Gerakan *snappy* & ekspresif (menoleh cepat, gestur tangan heboh/tinju udara, alis langsung menukik tajam).

## 3. Tipografi & Animasi Subtitle (Center-Frame Rapid-Fire)
- **Posisi:** Di **tengah layar** (`top: 52%–58%`, area dada karakter) — **BUKAN** di bagian bawah layar dan **TANPA** badge nama pembicara.
- **Format:** **1–3 kata pendek per tampilan** yang sinkron rapat dengan ritme VO.
- **Styling:** Font sans-serif tebal membulat (`900`), **outline hitam pekat tebal** (`WebkitTextStroke` + `textShadow`), skala proporsional `sc = width / 1080`:
  - Kata biasa: putih bersih (`#FFFFFF`).
  - Kata *punchline* / penekanan / SFX / makian: **KUNING EMAS (`#FFC83D`) + HURUF KAPITAL** (contoh: `"HUSS!"`, `"OXYGEN."`).

## 4. Audio & Ritme
- Monolog/dialog POV yang awalnya santai lalu meledak-ledak/sarkas (bisa diberi efek *pitch-drop* suara berat saat momen dramatis/kesal).
- **BGM santai/chill/elegan** (piano/strings/lo-fi) yang kontras dengan cerita, ditambah SFX singkat *punchy* sesuai aksi.

## 5. Aturan Workspace & Render (Mesin User)
- Selalu bangun di workspace tunggal **`D:\gawean\claude-animated-shorts`**:
  - Engine low-poly reusable: `src/toxic-engine/`
  - Proyek per video: `src/videos/<slug-video>/` + daftarkan `<Composition>` (`1080×1920` & preview `540×960`) di `src/Root.tsx`.
  - Audio per video: `public/audio/<slug-video>/`.
- Render selalu memakai `--gl=angle --concurrency=1 --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` (pecah chunk bila >1.000 frame).
- Selalu render **preview `540×960`** dan verifikasi frame dengan `read_file` dulu sebelum render Full HD `1080×1920` ke `D:\vid gawean\` setelah user approve.
