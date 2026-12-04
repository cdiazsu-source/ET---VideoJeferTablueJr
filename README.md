# Video Apoyos Académicos de Tableau (UIFCE)

TikTok 9:16 (1080×1920, 30 fps, ~38,8 s) hecho con Remotion, con el sistema visual del TikTok de Siigo.

- `video-jefer/` — proyecto Remotion (`src/Jefer.tsx` es la composición). Render final: `video-jefer/out/jefer.mp4`.
- `scratch/tr.py` — transcripción local con faster-whisper.

## Regenerar los insumos (no están en el repo por tamaño)
Los 4 videos originales (8K HEVC, `20261130_175530/175536/175645/175743.mp4`) van en `fuente/Videos Jeferr/`.
Cada clip se convierte a secuencia de imágenes en `video-jefer/public/seq/{a,b,c,d}/%04d.jpg` (a=175530, b=175536, c=175645, d=175743) con
`ffmpeg -i clip.mp4 -r 30 -vf scale=1080:1920 -q:v 3 %04d.jpg`, y el audio en `video-jefer/public/vo/{a,b,c,d}.wav`.

## Uso
```
cd video-jefer
npm install
npm run dev      # vista previa
npm run render   # exporta out/jefer.mp4
```
