import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  label?: string;
}

export function ResilientImage({ src, alt, className = '', label }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE6] text-[#52525B] select-none p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full border border-[#D4CFC5] flex items-center justify-center mb-3 text-[#14233C]">
          <Shirt className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <span className="text-xs tracking-wide text-[#52525B] max-w-[16rem] truncate">
          {label || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
