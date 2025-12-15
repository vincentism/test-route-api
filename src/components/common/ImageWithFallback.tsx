'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  quality?: number;
}

export default function ImageWithFallback({ 
  src, 
  alt, 
  className = '', 
  fallbackClassName = 'w-full h-full bg-gray-300',
  width,
  height,
  fill = false,
  priority = false,
  quality = 75
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleError = () => {
    setHasError(true);
  };

  // 在客户端渲染之前，始终显示图片
  if (!isClient) {
    return (
      <Image 
        src={src+`?imageMogr2/crop/${width}x${height}/gravity/center`} 
        alt={alt}
        className={className}
        width={width}
        height={height}
        fill={fill}
        priority={priority}
        quality={quality}
      />
    );
  }

  if (hasError) {
    return <div className={`${fallbackClassName} flex items-center justify-center`}>
      <span className="text-gray-500 text-sm">Image not available</span>
    </div>;
  }

  return (
    <Image 
      src={src+`?imageMogr2/crop/${width}x${height}/gravity/center`} 
      alt={alt}
      className={className}
      onError={handleError}
      width={width}
      height={height}
      fill={fill}
      priority={priority}
      quality={quality}
    />
  );
}
