#!/usr/bin/env bash
# Cách C (chủ 24/12): tải bộ hiểu nghĩa vào public/mh/ (không lưu trong kho git: quá nặng). Chạy TRƯỚC mỗi lần wrangler deploy,
# vì deploy thiếu public/mh/ sẽ xóa nó trên web. Nguồn: npm (transformers.js, onnxruntime-web) và Hugging Face (mô hình
# paraphrase-multilingual-MiniLM-L12-v2 bản lượng tử, Apache-2.0, ghim bản). Tệp > 25 MB (giới hạn Cloudflare) cắt thành phần 24 MB.
set -euo pipefail
cd "$(dirname "$0")/.."
D=public/mh; M=$D/nova/nghia; REV=2c4055b12046f11709e9df2c122e59ffbdc2f900
HF=https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/resolve/$REV
if [ -f $M/xong-$REV ]; then echo "mh: đã có"; exit 0; fi
rm -rf $D; mkdir -p $M/onnx; T=$(mktemp -d)
(cd $T && npm pack -s @huggingface/transformers@3.8.1 >/dev/null && tar xzf huggingface-transformers-3.8.1.tgz && mv package tf)
ORT=$(node -p "require('$T/tf/package.json').dependencies['onnxruntime-web']")
(cd $T && npm pack -s onnxruntime-web@$ORT >/dev/null && mkdir ort && tar xzf onnxruntime-web-*.tgz -C ort)
cp $T/tf/dist/transformers.min.js $D/transformers.js
cp $T/ort/package/dist/ort-wasm-simd-threaded.jsep.mjs $T/ort/package/dist/ort-wasm-simd-threaded.jsep.wasm $D/
for f in config.json tokenizer.json tokenizer_config.json special_tokens_map.json; do curl -fsSL -o $M/$f $HF/$f; done
curl -fsSL -o $T/m.onnx $HF/onnx/model_quantized.onnx
split -b 24m -d -a 2 $T/m.onnx $M/onnx/phan.
node -e "const fs=require('fs');const p=fs.readdirSync('$M/onnx').filter(f=>f.startsWith('phan.')).sort();fs.writeFileSync('$M/onnx/phan.json',JSON.stringify({phan:p,co:fs.statSync('$T/m.onnx').size}))"
cp $T/tf/LICENSE $D/GIAY-PHEP-transformers.txt 2>/dev/null || true
printf 'Mô hình: sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2 (Apache-2.0), bản ONNX của Xenova.\n' > $D/GIAY-PHEP.txt
touch $M/xong-$REV; rm -rf $T; du -sh $D
