#!/bin/bash
# ./mezclar_voz.sh video.mp4 voz.wav final.mp4 : solo la voz, sin música ni efectos
set -e
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "[1:a]aresample=44100,highpass=f=65,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=180:makeup=1.5,loudnorm=I=-15:TP=-2,aresample=44100,aformat=channel_layouts=stereo,apad[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 24 -maxrate 5M -bufsize 10M -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
