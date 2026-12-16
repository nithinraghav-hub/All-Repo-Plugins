#!/bin/sh
# usage: dl.sh name stamp_jobid ...   (Higgsfield result → art_hf/raw/<name>.png)
U=https://d8j0ntlcm91z4.cloudfront.net/user_3H5Qy7aZ1az7lmUVEFMRu8uy3cG
D=$(dirname "$0")/raw; mkdir -p "$D"
while [ $# -gt 1 ]; do curl -s -o "$D/$1.png" "$U/hf_20261216_$2.png"; echo "$1 $2" >> "$(dirname "$0")/jobs.txt"; shift 2; done
