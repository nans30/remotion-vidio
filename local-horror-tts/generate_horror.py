"""
generate_horror.py
Generator Text-to-Speech (TTS) horor 100% offline untuk Windows.
- Engine utama : Fish Speech (OpenAudio) dengan voice cloning via assets/ref_horor.wav.
- Fallback auto: piper-tts (model id_ID-news_tts-medium) jika GPU/VRAM tidak cukup
                 atau fish-speech belum terpasang.
- Pemecahan teks panjang otomatis berdasarkan baris baru & jeda elipsis ('...').
- Menyimpan output mentah ke output/raw_tts.wav & hasil efek horor ke output/final_horror.wav.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import List, Tuple

import numpy as np
import soundfile as sf

from audio_fx import PresetType, apply_horror_fx

BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets"
OUTPUT_DIR = BASE_DIR / "output"
MODELS_DIR = BASE_DIR / "models"

DEFAULT_REF_WAV = ASSETS_DIR / "ref_horor.wav"
DEFAULT_REF_TEXT = (
    "Jam 03.12, Arya kebangun gara-gara suara dari baby monitor di meja samping kasur. "
    "Ada yang nyanyi lagu nina bobo, pelan."
)
DEFAULT_RAW_WAV = OUTPUT_DIR / "raw_tts.wav"
DEFAULT_FINAL_WAV = OUTPUT_DIR / "final_horror.wav"


def split_horror_script(text: str) -> List[Tuple[str, float]]:
    """
    Pecah naskah panjang menjadi potongan (kalimat, durasi_jeda_detik)
    berdasarkan baris baru dan tanda jeda '...' agar intonasi konsisten.
    """
    segments: List[Tuple[str, float]] = []
    paragraphs = [p.strip() for p in text.replace("\r\n", "\n").split("\n") if p.strip()]

    for para in paragraphs:
        # Pisah berdasarkan '...' sambil mempertahankan jeda panjang
        parts = re.split(r"(\.{3,})", para)
        i = 0
        while i < len(parts):
            chunk = parts[i].strip()
            has_ellipsis = (i + 1 < len(parts)) and bool(re.match(r"^\.{3,}$", parts[i + 1]))
            if chunk:
                # Jika masih terlalu panjang (>180 karakter), pecah lagi per akhir kalimat
                if len(chunk) > 180:
                    sub_sentences = re.split(r"(?<=[.!?])\s+", chunk)
                    for idx, s in enumerate(sub_sentences):
                        s = s.strip()
                        if not s:
                            continue
                        pause = 0.75 if (has_ellipsis and idx == len(sub_sentences) - 1) else 0.35
                        segments.append((s, pause))
                else:
                    pause = 0.75 if has_ellipsis else 0.40
                    segments.append((chunk, pause))
            i += 2 if has_ellipsis else 1

        # Tambahkan jeda lebih panjang di akhir paragraf
        if segments:
            last_text, last_pause = segments[-1]
            segments[-1] = (last_text, max(last_pause, 0.65))

    return segments


def has_sufficient_gpu(min_vram_gb: float = 4.0) -> bool:
    """Cek apakah CUDA GPU tersedia dengan VRAM memadai untuk Fish Speech."""
    try:
        import torch  # type: ignore

        if not torch.cuda.is_available():
            return False
        props = torch.cuda.get_device_properties(0)
        vram_gb = props.total_memory / (1024**3)
        return vram_gb >= min_vram_gb
    except Exception:
        return False


def is_fish_speech_available() -> bool:
    """Cek apakah paket / CLI fish-speech tersedia dan checkpoint lokal siap."""
    ckpt = Path(os.environ.get("FISH_SPEECH_CHECKPOINT", str(MODELS_DIR / "fish-speech-1.5")))
    cli_ok = shutil.which("fish-speech") is not None or shutil.which("python") is not None
    try:
        import fish_speech  # type: ignore  # noqa: F401
        pkg_ok = True
    except Exception:
        pkg_ok = False
    return pkg_ok and cli_ok and ckpt.exists()


def synthesize_with_fish_speech(
    text: str,
    out_wav: Path,
    ref_wav: Path,
    ref_text: str = "",
) -> None:
    """
    Sintesis satu segmen menggunakan Fish Speech v1.5 pada GPU NVIDIA CUDA
    dengan voice cloning dari assets/ref_horor.wav.
    """
    repo_dir = BASE_DIR / "fish-speech-repo"
    ckpt_dir = Path(os.environ.get("FISH_SPEECH_CHECKPOINT", str(MODELS_DIR / "fish-speech-1.5"))).resolve()
    vqgan_ckpt = ckpt_dir / "firefly-gan-vq-fsq-8x1024-21hz-generator.pth"
    run_cwd = str(repo_dir) if repo_dir.exists() else str(BASE_DIR)

    sub_env = os.environ.copy()
    sub_env["OMP_NUM_THREADS"] = "4"
    sub_env["MKL_NUM_THREADS"] = "4"
    sub_env["OPENBLAS_NUM_THREADS"] = "4"
    sub_env["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        ref_out = tmp_path / "ref_recon.wav"
        prompt_tokens = tmp_path / "ref_recon.npy"
        codes_path = tmp_path / "codes_0.npy"

        # Step 1: Encode audio referensi menjadi VQ prompt tokens (voice cloning)
        if ref_wav.exists():
            r1 = subprocess.run(
                [
                    sys.executable, "-m", "fish_speech.models.vqgan.inference",
                    "-i", str(ref_wav.resolve()),
                    "--checkpoint-path", str(vqgan_ckpt),
                    "-o", str(ref_out),
                    "--device", "cuda",
                ],
                cwd=run_cwd,
                env=sub_env,
                capture_output=True,
                text=True,
            )
            if r1.returncode != 0:
                raise RuntimeError(f"Fish Speech VQGAN encode gagal:\n{r1.stderr[-1200:]}")
            if not prompt_tokens.exists() and (tmp_path / "fake.npy").exists():
                prompt_tokens = tmp_path / "fake.npy"

        # Step 2: Generate semantic tokens dari teks (FP16 di RTX 4050 — hanya ~1.5 GB VRAM!)
        llama_cmd = [
            sys.executable, "-m", "fish_speech.models.text2semantic.inference",
            "--text", text,
            "--checkpoint-path", str(ckpt_dir),
            "--num-samples", "1",
            "--max-new-tokens", "1024",
            "--output-dir", str(tmp_path),
            "--device", "cuda",
            "--half",
        ]
        if prompt_tokens.exists():
            llama_cmd.extend(["--prompt-tokens", str(prompt_tokens)])
            effective_ref_text = ref_text.strip() or DEFAULT_REF_TEXT
            llama_cmd.extend(["--prompt-text", effective_ref_text])

        r2 = subprocess.run(llama_cmd, cwd=run_cwd, env=sub_env, capture_output=True, text=True)
        if r2.returncode != 0 or not codes_path.exists():
            raise RuntimeError(f"Fish Speech LLaMA generate gagal:\n{r2.stderr[-1400:]}\n{r2.stdout[-400:]}")

        # Step 3: Decode semantic tokens menjadi WAV
        r3 = subprocess.run(
            [
                sys.executable, "-m", "fish_speech.models.vqgan.inference",
                "-i", str(codes_path),
                "--checkpoint-path", str(vqgan_ckpt),
                "-o", str(out_wav.resolve()),
                "--device", "cuda",
            ],
            cwd=run_cwd,
            env=sub_env,
            capture_output=True,
            text=True,
        )
        if r3.returncode != 0 or not out_wav.exists():
            raise RuntimeError(f"Fish Speech VQGAN decode gagal:\n{r3.stderr[-1200:]}")


def synthesize_with_piper(text: str, out_wav: Path) -> None:
    """
    Fallback 100% offline & ringan di CPU menggunakan piper-tts
    dengan model Bahasa Indonesia: id_ID-news_tts-medium.
    """
    model_path = Path(
        os.environ.get("PIPER_MODEL_PATH", str(MODELS_DIR / "id_ID-news_tts-medium.onnx"))
    )
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model Piper tidak ditemukan di: {model_path}\n"
            "Jalankan perintah download di README.md untuk mengunduh id_ID-news_tts-medium.onnx + .json."
        )

    piper_bin = shutil.which("piper")
    base_cmd = [piper_bin] if piper_bin else [sys.executable, "-m", "piper"]
    # length_scale=1.22 memperlambat ritme newsreader agar lebih pelan & mencekam
    cmd = [
        *base_cmd,
        "--model", str(model_path),
        "--length_scale", "1.22",
        "--noise_scale", "0.78",
        "--noise_w_scale", "0.9",
        "--output_file", str(out_wav),
    ]

    result = subprocess.run(cmd, input=text, text=True, capture_output=True, encoding="utf-8")
    if result.returncode != 0:
        raise RuntimeError(f"Piper TTS gagal:\n{result.stderr[-1000:]}")


def concat_wavs_with_pauses(chunk_files: List[Tuple[Path, float]], out_wav: Path) -> Path:
    """Gabungkan semua potongan WAV dengan jeda hening alami di antara kalimat."""
    arrays: List[np.ndarray] = []
    target_sr: int | None = None

    for wav_path, pause_sec in chunk_files:
        audio, sr = sf.read(str(wav_path), dtype="float32")
        if audio.ndim > 1:
            audio = np.mean(audio, axis=1)
        if target_sr is None:
            target_sr = sr
        elif sr != target_sr:
            # Resample linear sederhana bila sample rate antar potongan berbeda
            x_old = np.linspace(0, 1, len(audio))
            x_new = np.linspace(0, 1, int(len(audio) * target_sr / sr))
            audio = np.interp(x_new, x_old, audio).astype(np.float32)

        arrays.append(audio)
        if pause_sec > 0:
            arrays.append(np.zeros(int(target_sr * pause_sec), dtype=np.float32))

    if not arrays or target_sr is None:
        raise ValueError("Tidak ada teks valid untuk disintesis.")

    combined = np.concatenate(arrays)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), combined, target_sr, subtype="PCM_16")
    return out_wav


def generate_horror_tts(
    text: str,
    preset: PresetType = "narrator",
    ref_wav: Path = DEFAULT_REF_WAV,
    ref_text: str = "",
    raw_out: Path = DEFAULT_RAW_WAV,
    final_out: Path = DEFAULT_FINAL_WAV,
    engine: str = "auto",
) -> Tuple[Path, Path, str]:
    """
    Pipeline lengkap:
    1. Pecah naskah berdasarkan jeda ('...' & newline).
    2. Pilih engine (Fish Speech jika GPU >= 4GB & checkpoint siap, selain itu fallback Piper TTS).
    3. Gabungkan potongan ke output/raw_tts.wav.
    4. Terapkan preset FFmpeg ke output/final_horror.wav.
    """
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    segments = split_horror_script(text)
    if not segments:
        raise ValueError("Teks naskah kosong.")

    if engine == "auto":
        use_fish = has_sufficient_gpu() and is_fish_speech_available()
        chosen_engine = "fish-speech" if use_fish else "piper"
    else:
        chosen_engine = engine

    print(f"[generate_horror] Engine: {chosen_engine} | Segmen: {len(segments)} | Preset: {preset}")

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        chunk_files: List[Tuple[Path, float]] = []

        for idx, (seg_text, pause_sec) in enumerate(segments):
            seg_wav = tmp_dir / f"seg_{idx:03d}.wav"
            print(f"  -> [{idx + 1}/{len(segments)}] {seg_text[:65]}{'...' if len(seg_text) > 65 else ''}")
            if chosen_engine == "fish-speech":
                synthesize_with_fish_speech(seg_text, seg_wav, ref_wav=ref_wav, ref_text=ref_text)
            else:
                synthesize_with_piper(seg_text, seg_wav)
            chunk_files.append((seg_wav, pause_sec))

        concat_wavs_with_pauses(chunk_files, raw_out)

    apply_horror_fx(raw_out, final_out, preset=preset)
    print(f"[generate_horror] Raw WAV  : {raw_out}")
    print(f"[generate_horror] Final WAV: {final_out}")
    return raw_out, final_out, chosen_engine


def main() -> None:
    parser = argparse.ArgumentParser(description="Local Offline Horror TTS (Fish Speech + Piper + FFmpeg)")
    parser.add_argument("--text", type=str, help="Teks horor langsung via argumen")
    parser.add_argument("--file", type=str, help="Path file .txt berisi naskah horor panjang")
    parser.add_argument("--preset", choices=["narrator", "ghost", "demon", "none"], default="narrator")
    parser.add_argument("--engine", choices=["auto", "fish-speech", "piper"], default="auto")
    parser.add_argument("--ref", type=str, default=str(DEFAULT_REF_WAV), help="File referensi voice cloning")
    parser.add_argument("--ref-text", type=str, default="", help="Transkrip singkat dari ref_horor.wav")
    parser.add_argument("--out", type=str, default=str(DEFAULT_FINAL_WAV), help="Path file WAV hasil akhir")
    args = parser.parse_args()

    if args.file:
        script_text = Path(args.file).read_text(encoding="utf-8")
    elif args.text:
        script_text = args.text
    else:
        script_text = (
            "Jam tiga lewat dua belas malam... lampu kamar tiba-tiba berkedip.\n"
            "Dari balik pintu yang tertutup, seseorang memanggil namamu pelan...\n"
            "Jangan pernah menoleh ke belakang."
        )

    generate_horror_tts(
        text=script_text,
        preset=args.preset,
        ref_wav=Path(args.ref),
        ref_text=args.ref_text,
        final_out=Path(args.out),
        engine=args.engine,
    )


if __name__ == "__main__":
    main()
