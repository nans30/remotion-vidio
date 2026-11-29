"""
server.py
FastAPI server lokal di http://localhost:8000/generate
Menerima JSON: {"text": "...", "preset": "narrator" | "ghost" | "none"}
Mengembalikan file audio .wav hasil post-processing horor.
"""

from __future__ import annotations

import uuid
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from generate_horror import DEFAULT_REF_WAV, OUTPUT_DIR, generate_horror_tts

app = FastAPI(title="Local Horror TTS API", version="1.0.0")

# Izinkan akses dari frontend lokal (HTML/Remotion/Vite/Next.js)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Naskah horor yang akan disintesis")
    preset: Literal["narrator", "ghost", "demon", "none"] = Field(
        default="narrator", description="Preset FFmpeg: narrator | ghost | demon | none"
    )
    engine: Literal["auto", "fish-speech", "piper"] = Field(
        default="auto", description="auto (Fish Speech -> fallback Piper), fish-speech, atau piper"
    )
    ref_text: str = Field(default="", description="Transkrip opsional dari assets/ref_horor.wav")


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "ref_wav_exists": DEFAULT_REF_WAV.exists(),
        "output_dir": str(OUTPUT_DIR),
    }


@app.post("/generate")
def generate_audio(req: GenerateRequest) -> FileResponse:
    job_id = uuid.uuid4().hex[:8]
    raw_wav = OUTPUT_DIR / f"raw_{job_id}.wav"
    final_wav = OUTPUT_DIR / f"horror_{req.preset}_{job_id}.wav"

    try:
        _, out_path, used_engine = generate_horror_tts(
            text=req.text,
            preset=req.preset,
            ref_wav=DEFAULT_REF_WAV,
            ref_text=req.ref_text,
            raw_out=raw_wav,
            final_out=final_wav,
            engine=req.engine,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Gagal membuat audio: {exc}") from exc

    return FileResponse(
        path=str(out_path),
        media_type="audio/wav",
        filename=out_path.name,
        headers={"X-TTS-Engine": used_engine, "X-Horror-Preset": req.preset},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=False)
