#!/bin/bash
# ./mezclar.sh video.mp4 voz.wav ambiente.wav final.mp4 : mezcla con la música bajando cuando habla la voz
set -e
ffmpeg -v error -y -i "$1" -i "$2" -i "$3" -filter_complex "[1]aresample=44100,highpass=f=65,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=180:makeup=1.5,loudnorm=I=-15:TP=-2,aresample=44100,aformat=channel_layouts=stereo,apad,asplit[v][k];[2]volume=0.75[m];[m][k]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=450[d];[v][d]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.89:level=0,aresample=44100[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 24 -maxrate 5M -bufsize 10M -c:a aac -b:a 192k -movflags +faststart -shortest "$4"
