import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Rendered instead of the image when the source cannot be loaded. */
  fallback: ReactNode;
}

/**
 * Product photos can point at dead URLs (placeholder data or assets removed from
 * Cloudinary). A failed load degrades to the surface's existing empty tile
 * instead of the browser's broken-image glyph.
 */
export function SafeImage({ fallback, onError, ...props }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return <>{fallback}</>;

  return (
    <img
      {...props}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
