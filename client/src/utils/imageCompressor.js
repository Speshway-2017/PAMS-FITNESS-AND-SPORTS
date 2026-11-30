/**
 * Image Compression & Optimization Utility
 * Shrinks large camera / DSLR photos from 5-15MB to ~50-150KB in milliseconds
 * Prevents HTTP payload bloat and network timeout errors (Axios timeout of 60000ms).
 */

export const compressImageFile = (
  file,
  {
    maxWidth = 900,
    maxHeight = 900,
    quality = 0.82,
    outputType = 'image/jpeg',
  } = {}
) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided for compression'));
    }

    // If it's a PDF or non-image, read directly as data URL without canvas resizing
    if (!file.type || !file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          let { width, height } = img;

          // Compute aspect-ratio preserving dimensions
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            // If canvas context unavailable, fallback to original data URL
            return resolve(event.target.result);
          }

          // Fill white background for transparent PNG conversions to JPEG
          if (outputType === 'image/jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const compressedDataUrl = canvas.toDataURL(outputType, quality);
          resolve(compressedDataUrl);
        } catch (canvasErr) {
          console.warn('Canvas compression warning, falling back to original:', canvasErr);
          resolve(event.target.result);
        }
      };

      img.onerror = () => {
        // Fallback to raw data url if Image load failed
        resolve(event.target.result);
      };

      img.src = event.target.result;
    };

    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export default compressImageFile;
