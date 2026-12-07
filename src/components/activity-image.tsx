import { useState } from "react";
import { ImageOff } from "lucide-react";

export function ActivityImage({
  src,
  alt,
  className,
  lazy = true,
}: {
  src?: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <div
        className={`image-fallback ${className ?? ""}`}
        role="img"
        aria-label="Activity photo unavailable"
      >
        <ImageOff size={28} />
        <span>Activity photo unavailable</span>
      </div>
    );
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={lazy ? "lazy" : "eager"}
      fetchPriority={lazy ? "auto" : "high"}
      width="1200"
      height="800"
      onError={() => setFailed(true)}
    />
  );
}
