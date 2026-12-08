import json,sys
from faster_whisper import WhisperModel
vo=r"C:\Users\hitam\.gemini\antigravity\brain\5911ac7f-a4cd-4c60-a316-0ad7a60d09eb\.user_uploaded\uploaded_media_1796717622649.mp3"
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,info=m.transcribe(vo,language="id",word_timestamps=True,vad_filter=False)
out=[]
for s in segs:
    out.append({"s":round(s.start,2),"e":round(s.end,2),"t":s.text.strip(),"w":[[round(w.start,2),round(w.end,2),w.word.strip()] for w in s.words]})
json.dump(out,open("vo-words.json","w",encoding="utf-8"),ensure_ascii=False,indent=0)
for o in out: print(o["s"],o["e"],o["t"])
