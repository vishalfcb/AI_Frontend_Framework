import { useState } from "react";

/**
 * Manages a list of selected images with add / remove / clear / update support.
 */
export function useImageList() {
  const [images, setImages] = useState([]);

  const add = (files) => {
    if (!files) return;
    
    const newItems = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({
        file,
        url: URL.createObjectURL(file),
        name: file.name,
      }));
      
    setImages((prev) => [...prev, ...newItems]);
  };

  const remove = (index) => {
    setImages((prev) => {
      // 1. Memory Cleanup: Revoke the URL of the image being removed
      if (prev[index]) {
        URL.revokeObjectURL(prev[index].url);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const clear = () => {
    // 2. Memory Cleanup: Revoke ALL URLs before clearing state
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
  };

  // 3. Expose setImages so UploadTab can update an image after cropping
  return { images, add, remove, clear, setImages };
}