"""
audio_fx.py
Modul post-processing audio horor berbasis FFmpeg (100% offline).
Menyediakan preset:
  - "narrator": pitch turun ~10%, tempo sedikit melambat, subtle dark room reverb + warm low-end.
  - "ghost": efek bisikan berlapis (dual pitch shift + echo panjang + hollow bandpass).
"""

from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path
from typing import Literal

PresetType = Literal["narrator", "ghost", "demon", "none"]


def find_ffmpeg() -> str:
    """Cari binary ffmpeg dari PATH sistem atau ffmpeg-static di folder induk."""
    env_ff = os.environ.get("FFMPEG_PATH")
    if env_ff and Path(env_ff).exists():
        return env_ff

    sys_ff = shutil.which("ffmpeg")
    if sys_ff:
        return sys_ff

    # Fallback otomatis ke ffmpeg-static milik workspace induk jika tersedia
    local_static = Path(__file__).resolve().parent.parent / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"
    if local_static.exists():
        return str(local_static)

    raise FileNotFoundError(
        "FFmpeg tidak ditemukan! Install lewat PowerShell: winget install Gyan.FFmpeg "
        "atau set environment variable FFMPEG_PATH."
    )


def build_filter_graph(preset: PresetType, sample_rate: int = 44100) -> str:
    """Bangun filter complex FFmpeg sesuai preset horor yang lebih gelap & mencekam."""
    if preset == "narrator":
        # Narator horor sinematik & natural (tanpa pitch ekstrem agar tidak jadi meme):
        # Pitch turun halus -4%, EQ hangat gelap + subtle dark room reverb.
        pitched_sr = int(sample_rate * 0.96)
        return (
            f"[0:a]aresample={sample_rate},"
            f"asetrate={pitched_sr},aresample={sample_rate},"
            f"atempo=1.02,"
            f"highpass=f=70,lowpass=f=11000,"
            f"equalizer=f=125:t=q:w=1.2:g=2.5,"
            f"aecho=0.85:0.80:32|68:0.16|0.08,"
            f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
        )

    if preset == "ghost":
        # Bisikan entitas natural & merinding (echo gelap + lapisan tipis tanpa jadi meme):
        sr_main = int(sample_rate * 0.95)
        sr_shadow = int(sample_rate * 0.88)
        return (
            f"[0:a]aresample={sample_rate},asplit=2[a1][a2];"
            f"[a1]asetrate={sr_main},aresample={sample_rate},atempo=1.03,"
            f"highpass=f=220,lowpass=f=4800,"
            f"aecho=0.80:0.75:110|240:0.34|0.18,volume=0.92[l1];"
            f"[a2]asetrate={sr_shadow},aresample={sample_rate},atempo=1.10,"
            f"lowpass=f=1800,adelay=45|45,"
            f"aecho=0.82:0.78:190|390:0.40|0.22,volume=0.38[l2];"
            f"[l1][l2]amix=inputs=2:duration=longest:normalize=0,"
            f"loudnorm=I=-15:TP=-1.5:LRA=10[out]"
        )

    if preset == "demon":
        # Suara entitas sangat berat & merasuk (untuk klimaks horor):
        sr_d1 = int(sample_rate * 0.66)
        sr_d2 = int(sample_rate * 0.54)
        return (
            f"[0:a]aresample={sample_rate},asplit=2[a1][a2];"
            f"[a1]asetrate={sr_d1},aresample={sample_rate},atempo=1.35,"
            f"tremolo=f=18:d=0.35,lowpass=f=2800,"
            f"aecho=0.85:0.80:120|280|520:0.45|0.30|0.18,volume=0.95[l1];"
            f"[a2]asetrate={sr_d2},aresample={sample_rate},atempo=1.60,"
            f"lowpass=f=750,adelay=45|45,"
            f"aecho=0.85:0.82:200|440:0.55|0.32,volume=0.85[l2];"
            f"[l1][l2]amix=inputs=2:duration=longest:normalize=0,"
            f"loudnorm=I=-14:TP=-1.5:LRA=10[out]"
        )

    # Preset "none": hanya normalisasi bersih tanpa efek horor
    return f"[0:a]aresample={sample_rate},loudnorm=I=-15:TP=-1.5:LRA=9[out]"


def apply_horror_fx(
    input_wav: str | Path,
    output_wav: str | Path,
    preset: PresetType = "narrator",
    sample_rate: int = 44100,
) -> Path:
    """Terapkan efek suara horor FFmpeg ke file WAV dan simpan ke output_wav."""
    in_path = Path(input_wav).resolve()
    out_path = Path(output_wav).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if not in_path.exists():
        raise FileNotFoundError(f"File input audio tidak ditemukan: {in_path}")

    ffmpeg_bin = find_ffmpeg()
    filter_graph = build_filter_graph(preset, sample_rate=sample_rate)

    cmd = [
        ffmpeg_bin,
        "-y",
        "-i",
        str(in_path),
        "-filter_complex",
        filter_graph,
        "-map",
        "[out]",
        "-c:a",
        "pcm_s16le",
        "-ar",
        str(sample_rate),
        str(out_path),
    ]

    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg gagal memproses preset '{preset}':\n{result.stderr[-1200:]}")

    return out_path


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Terapkan preset SFX horor FFmpeg ke file WAV.")
    parser.add_argument("input_wav", help="Path file WAV mentah (misal: output/raw_tts.wav)")
    parser.add_argument("output_wav", nargs="?", default="output/final_horror.wav", help="Path output WAV")
    parser.add_argument("--preset", choices=["narrator", "ghost", "demon", "none"], default="narrator")
    args = parser.parse_args()

    out = apply_horror_fx(args.input_wav, args.output_wav, preset=args.preset)
    print(f"[audio_fx] Berhasil disimpan ke: {out} (preset={args.preset})")
