import wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for k in "abcd":
    w = wave.open(f"scratch/{k}16.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
    segs, info = m.transcribe(a, language="es", word_timestamps=True)
    print("==", k, round(len(a)/16000,2))
    for s in segs:
        print(f"[{s.start:.2f}-{s.end:.2f}] {s.text.strip()}")
        print("   ", " ".join(f"{x.word.strip()}@{x.start:.2f}" for x in s.words))
