# Local Horror TTS (100% Offline — Windows)

Proyek Text-to-Speech horor lokal berbasis **Python**, **Fish Speech (OpenAudio)** dengan *fallback* otomatis ke **Piper TTS (`id_ID-news_tts-medium`)**, **FFmpeg** untuk post-processing audio horor, serta **FastAPI** (`http://localhost:8000/generate`).

---

## Struktur Folder
```text
local-horror-tts/
├── assets/
│   └── ref_horor.wav      # Sampel suara 8-10 detik untuk voice cloning Fish Speech
├── models/                # Tempat menyimpan model Piper (.onnx + .json) / Fish Speech
├── output/                # Hasil raw_tts.wav & final_horror.wav
├── audio_fx.py            # Modul FFmpeg (preset: narrator, ghost, none)
├── generate_horror.py     # Script utama CLI & pemecah kalimat otomatis
├── server.py              # Endpoint FastAPI http://localhost:8000/generate
├── requirements.txt
└── README.md
```

---

## 1. Persiapan Sampel Suara (`assets/ref_horor.wav`)
Untuk fitur **voice cloning** Fish Speech:
1. Rekam suara Anda (atau sampel narator) berdurasi **8–10 detik** di ruangan sunyi tanpa musik latar, bicara pelan & stabil dengan intonasi horor.
2. Simpan sebagai WAV **mono 44.1 kHz / 16-bit** di `local-horror-tts\assets\ref_horor.wav`.
3. Jika format rekaman Anda `.mp3` atau `.m4a`, konversi cepat lewat FFmpeg:
   ```powershell
   ffmpeg -y -i rekaman_anda.mp3 -ac 1 -ar 44100 -c:a pcm_s16le assets\ref_horor.wav
   ```

---

## 2. Instalasi di Windows PowerShell

Masuk ke folder proyek dan buat *virtual environment* Python (disarankan Python 3.10 atau 3.11):

```powershell
cd D:\gawean\claude-animated-shorts\local-horror-tts

# Install Python 3.11 jika belum ada:
# winget install Python.Python.3.11

# Install FFmpeg (jika belum ada di PATH):
winget install Gyan.FFmpeg

# Buat & aktifkan virtualenv
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install dependensi inti (FastAPI, Piper TTS, NumPy, SoundFile)
pip install --upgrade pip
pip install -r requirements.txt
```

### A. Download Model Fallback Offline Bahasa Indonesia (`piper-tts`) — Wajib/Disarankan
Ringan, cepat di CPU tanpa GPU:
```powershell
New-Item -ItemType Directory -Force -Path models | Out-Null

Invoke-WebRequest `
  -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/id/id_ID/news_tts/medium/id_ID-news_tts-medium.onnx" `
  -OutFile "models\id_ID-news_tts-medium.onnx"

Invoke-WebRequest `
  -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/id/id_ID/news_tts/medium/id_ID-news_tts-medium.onnx.json" `
  -OutFile "models\id_ID-news_tts-medium.onnx.json"
```

### B. (Opsional — Jika Punya GPU NVIDIA >= 4GB VRAM) Install Fish Speech (OpenAudio)
```powershell
# Install PyTorch CUDA 12.1
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# Clone & install Fish Speech
git clone https://github.com/fishaudio/fish-speech.git fish-speech-repo
pip install -e .\fish-speech-repo

# Download checkpoint Fish Speech 1.5 (butuh huggingface-cli)
pip install huggingface-hub
huggingface-cli download fishaudio/fish-speech-1.5 --local-dir models\fish-speech-1.5
```

---

## 3. Cara Menjalankan

### A. Lewat Terminal (CLI)
```powershell
# Preset narrator (pitch -10%, tempo lebih lambat, dark room reverb)
python generate_horror.py --text "Jam tiga pagi... ada yang mengetuk jendela kamarmu." --preset narrator

# Preset ghost (bisikan berlapis dual pitch shift + echo panjang)
python generate_horror.py --text "Jangan menoleh... aku tepat di belakangmu." --preset ghost

# Dari file naskah panjang (.txt)
python generate_horror.py --file naskah.txt --preset narrator
```
Hasil akan tersimpan di `output\raw_tts.wav` dan `output\final_horror.wav`.

### B. Menjalankan Server API (`http://localhost:8000/generate`)
```powershell
uvicorn server:app --host 0.0.0.0 --port 8000
```

Tes endpoint dari PowerShell:
```powershell
$body = @{
  text   = "Jam 03.12... ada yang menyanyi di baby monitor."
  preset = "narrator"
} | ConvertTo-Json

Invoke-WebRequest `
  -Uri "http://localhost:8000/generate" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body `
  -OutFile "output\api_test.wav"
```
