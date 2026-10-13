// lib/outboxImage.ts
// バナー画像の読み込み・リサイズ（元HTML onBnImage の FileReader + canvas 処理）。
// DOM/Canvas を使う副作用はコンポーネント外のこの関数に閉じ込める。
// 横幅を最大 1200px に縮小し、JPEG(dataURL) で返す。

// 画像ファイルを読み込み、最大幅 1200px に縮小した JPEG dataURL を返す。
// 失敗時は reject。
export function resizeImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode-failed"));
      img.onload = () => {
        const w = Math.min(maxWidth, img.width);
        const h = Math.round((img.height * w) / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("no-context"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
