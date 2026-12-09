import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { readCover } from "@/lib/covers";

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
  const [failedSrc, setFailedSrc] = useState("");
  const [storedUrl, setStoredUrl] = useState<{ key: string; url: string }>();
  const uploaded = src?.startsWith("upload:");
  useEffect(() => {
    if (!src || !uploaded) return;
    let active = true;
    let url = "";
    readCover(src)
      .then((blob) => {
        if (!active || !blob) return;
        url = URL.createObjectURL(blob);
        setStoredUrl({ key: src, url });
      })
      .catch(() => {
        if (active) setFailedSrc(src);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, uploaded]);
  const url = uploaded
    ? storedUrl?.key === src
      ? storedUrl?.url
      : undefined
    : src;
  if (!url || failedSrc === url)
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
      src={url}
      alt={alt}
      className={className}
      loading={lazy ? "lazy" : "eager"}
      fetchPriority={lazy ? "auto" : "high"}
      width="1200"
      height="800"
      onError={() => setFailedSrc(url)}
    />
  );
}
