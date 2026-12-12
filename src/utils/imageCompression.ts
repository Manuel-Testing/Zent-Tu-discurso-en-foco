/**
 * Compresión local de imágenes del cliente antes de guardarlas en el deck.
 * Reduce a un borde máximo de 1280 px y codifica WebP (o JPEG como respaldo)
 * para que el localStorage aguante logos y capturas reales sin saturarse.
 */

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 1280;
const QUALITY = 0.82;

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Continúa con el respaldo por <img>.
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen. Intenta con otro archivo.'));
    };
    img.src = url;
  });
}

/** Convierte un archivo de imagen en data URL comprimida. Lanza Error en español. */
export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('El archivo no es una imagen (usa PNG, JPG o WebP).');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('La imagen supera los 15 MB. Usa una captura más ligera.');
  }

  const source = await loadImage(file);
  const width0 = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const height0 = 'naturalHeight' in source ? source.naturalHeight : source.height;
  if (!width0 || !height0) {
    throw new Error('La imagen tiene un formato no reconocido.');
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(width0, height0));
  const width = Math.max(1, Math.round(width0 * scale));
  const height = Math.max(1, Math.round(height0 * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo procesar la imagen en este navegador.');
  }
  ctx.drawImage(source, 0, 0, width, height);

  // WebP pesa menos y conserva transparencia; JPEG como respaldo universal.
  const webp = canvas.toDataURL('image/webp', QUALITY);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', QUALITY);
}
