'use client'
import { useEffect, useRef, useState } from 'react';
import { Music } from 'lucide-react';

type SongSetCoverProps = {
  src?: string;
}

/*
  Capa do set, com um ícone no lugar quando não existe imagem ou ela não carrega.
  Use o src como key, para uma capa nova não herdar a falha da anterior
*/
export function SongSetCover({ src }: SongSetCoverProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // A imagem pode ter falhado antes de o React registrar o onError
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) setHasFailed(true);
  }, []);

  if (!src || hasFailed) {
    return <div className="cover"><Music size={22} aria-hidden /></div>;
  }

  return <img ref={imageRef} className="cover" src={src} alt="" onError={() => setHasFailed(true)} />;
}
