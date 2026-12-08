---
name: giant-dark-style
description: Style horor Roblox "In This Town" ala OddlyBlox (referensi "The GIANT Only Moves in the DARK", 3.2M views) - avatar Roblox ramah di dunia 3D sinematik cozy-siang vs biru-malam, monster raksasa organik realistis (kontras dengan avatar balok), caption putih 1 kata + kuning kata kunci, cut rapat ~2.6 dtk. Dibangun dengan Remotion + three.js (geometri prosedural via threejs-geometry). Gunakan saat user minta "style video horor kayak OddlyBlox / giant only moves in the dark / In this town horor".
---

# Giant-in-the-Dark Style (hasil bedah /watch)

Referensi: https://youtube.com/shorts/HwSX4fLgFJQ  (OddlyBlox, 144 dtk, 3.2M views, 66k like, 30fps, 55 cut = 1 cut / ~2.6 dtk).

## 1. Resep (apa yang bikin viral)
1. **Hook di frame 0**: wajah monster raksasa mulut menganga + avatar kecil di depannya, caption langsung jalan. Tidak ada intro.
2. **Kontras skala & gaya**: avatar Roblox balok kecil, ekspresi kartun (senyum/panik, keringat) vs monster raksasa organik realistis (kulit berlumut, mata melotot, jari panjang kurus). Kontras inilah "uncanny"-nya.
3. **Aturan satu kalimat** ("Giant hanya bergerak di GELAP"): dunia punya 1 aturan sederhana; visual membuktikannya: siang = monster membeku jadi "pulau/batu", malam = bergerak. Footprints/jejak sebagai bukti.
4. **Dua palet cahaya**: SIANG cerah biru-langit + hangat; MALAM biru tua + titik hangat kuning (lampu rumah, mercusuar, senter). Selalu ada 1 sumber cahaya hangat di adegan gelap.
5. **Interior cozy**: kayu, wallpaper, lampu meja, cat mengelupas - detail kecil bikin dunia terasa nyata.
6. **Kamera**: selalu bergerak (push-in, orbit, low-angle ke atas ke monster, close-up mata raksasa di jendela). Extreme close-up wajah (mata + gigi) saat klimaks.
7. **Twist/closing**: monster ke-2 (kurus hitam tinggi) + sorot senter menyingkap makhluk lain; kalimat penutup memutar aturan.
8. **Caption**: 1 kata per cut, putih tebal outline hitam, **kata kunci kuning** (DARK, THREE, LIGHT). Di tengah-bawah (~y 66-72%).

## 2. Spek angka
| Hal | Nilai |
|---|---|
| Format | 1080x1920, 30fps |
| Cut | rata-rata 2.6 dtk, jangan >4 dtk statis |
| Durasi | Short 60-75 dtk (versi ref 144 dtk; untuk @ronsquarter pakai 65-78) |
| Audio | VO + ambient laut/angin + drone rendah; stinger saat monster muncul. Mean ~-20 dB, peak -3 dB |
| Struktur | Hook monster 0-3s, aturan 3-15s, bukti siang 15-35s, malam/bahaya 35-60s, twist 60-70s |

## 3. Cara bangun di three.js (threejs-geometry)
- **Raksasa organik** (tanpa model luar): badan = `TubeGeometry` sepanjang `CatmullRomCurve3` (leher/lengan/kaki), kepala = `SphereGeometry` + displacement vertex (noise di `position` attribute, lalu `computeVertexNormals()`), rahang = `LatheGeometry` atau 2 `CapsuleGeometry`, jari = 5 `TubeGeometry` tipis memanjang, mata = `SphereGeometry` putih + pupil kecil (mata melotot). Lumut = `InstancedMesh` ikosahedron kecil hijau di permukaan. Gunakan morph target untuk buka-tutup mulut.
- **Bentuk membeku siang hari**: monster yang sama dibuat berpose lengkung seperti batu/jembatan (pakai kurva berbeda), skala sangat besar, warna tanah.
- **Dunia**: `InstancedMesh` untuk batu kerikil, bunga, bintang, bendera segitiga; `BatchedMesh`/`mergeGeometries` untuk rumah kota; `PlaneGeometry` bersegmen banyak + displacement untuk lumpur & jejak kaki; `ExtrudeGeometry` untuk atap/tangga.
- **Mercusuar**: `LatheGeometry` badan merah-putih (strip via 2 material group) + kerucut `ConeGeometry` sorot + `SpotLight` yang berputar.
- **Avatar Roblox**: kotak (`BoxGeometry`) + kepala `CapsuleGeometry`/Box + rambut `ExtrudeGeometry`; wajah stiker bisa ganti ekspresi (CanvasTexture).
- **Lighting**: fog biru malam, `HemisphereLight` rendah, `PointLight` hangat, rim light biru dari belakang monster. Postprocessing: vignette + sedikit DoF + grain.
- Hemat performa: share geometry, dispose, instancing (lihat threejs-performance).

## 4. Aturan aman YouTube
Tanpa darah/luka/organ. Monster boleh menyeramkan (gigi, mata), tapi korban tidak digambarkan terluka. Caption zona aman bawah-tengah, max 1-2 baris.

## 5. Checklist QA sebelum render final
- [ ] Frame 0 sudah punya monster + caption
- [ ] Tidak ada shot statis >4 dtk
- [ ] Ada 2 palet cahaya (siang/malam) + 1 sumber hangat di gelap
- [ ] Kata kunci kuning min. 1 per kalimat
- [ ] Ada bukti visual untuk setiap "aturan" yang disebut VO
- [ ] Twist di 85-95% durasi
- [ ] Preview 540x960 disetujui user sebelum Full HD ke D:\vid gawean
