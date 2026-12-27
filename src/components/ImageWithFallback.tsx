import { useState } from 'react';
import { Home } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'eager',
  fetchPriority = 'auto',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEFF3] to-[#DFE5EC] text-[#475569] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Home className="w-8 h-8 stroke-[1.5] text-[#1B4D7E] mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-center text-[#171C22]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
