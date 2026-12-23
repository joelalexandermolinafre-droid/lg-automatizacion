#!/bin/bash
# ./mezclar_cancion.sh video.mp4 voz.wav cancion.mp4 inicio_s duracion_s final.mp4 : voz con una canción de fondo, suave y sin tapar la voz
# SUBIR="a:b:dB" sube la canción entre los segundos a y b del video (para igualar una parte más baja)
set -e
IFS=: read -r A B D <<< "${SUBIR:-0:0:0}"
ffmpeg -v error -y -i "$1" -i "$2" -ss "$4" -t "$5" -i "$3" -filter_complex "[1:a]aresample=44100,highpass=f=65,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=180:makeup=1.5,loudnorm=I=-15:TP=-2,aresample=44100,aformat=channel_layouts=stereo,apad,asplit[v][k];
[2:a]aresample=44100,aformat=channel_layouts=stereo,volume='pow(10,($D*min(clip((t-$A)/1.5,0,1),clip(($B-t)/1.5,0,1))-${BAJAR:-10.5})/20)':eval=frame,bass=g=-4:f=110,equalizer=f=2300:t=o:w=2:g=-5,afade=t=in:d=0.6,afade=t=out:st=$(awk "BEGIN{print $5-2.2}"):d=2.2[m];
[m][k]sidechaincompress=threshold=0.03:ratio=2.2:attack=60:release=700:knee=6[d];[v][d]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.89:level=0,aresample=44100[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -t "$5" "$6"
