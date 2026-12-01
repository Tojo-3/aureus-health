"""Synchro des vidéos : python3 scripts/sync_media.py <dossier_stagé>
Copie chaque fichier MoveKit/Vital présent dans le dossier vers public/media/exercises/<id>.mp4
(MoveKit : sans audio, faststart ; Vital : réencodé 540x540). N'écrit que si la source est présente."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from media_map import MK, VA
src = sys.argv[1].rstrip('/') + '/'
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'media', 'exercises') + '/'
done = []
for k, f in MK.items():
    if os.path.exists(src + f):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src + f, '-an', '-c:v', 'copy', '-movflags', '+faststart', out + k + '.mp4'], check=True); done.append(k)
for k, n in VA.items():
    f = f'{src}VitalAnimations/Free50/Free50/{n}.mp4'
    if os.path.exists(f) and not os.path.exists(out + k + '.mp4'):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-an', '-vf', 'scale=540:540', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out + k + '.mp4'], check=True); done.append(k)
print(len(done), 'vidéos synchronisées')
