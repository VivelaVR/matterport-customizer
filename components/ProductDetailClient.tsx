'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import type { AirtableAttachment } from '@/lib/airtable';

type ColorOption = {
  id: string;
  name: string;
  hex?: string;
  texture?: AirtableAttachment;
};

type ProductDetailClientProps = {
  nom: string;
  description?: string;
  medias: AirtableAttachment[];
  colors: ColorOption[];
  defaultColorId?: string;
};

const getFirstMedia = (medias: AirtableAttachment[]): AirtableAttachment | undefined =>
  medias.find((media) => Boolean(media.url));

export default function ProductDetailClient({
  nom,
  description,
  medias,
  colors,
  defaultColorId,
}: ProductDetailClientProps) {
  const defaultColor = useMemo(
    () => colors.find((color) => color.id === defaultColorId) ?? colors[0],
    [colors, defaultColorId]
  );
  const [selectedColorId, setSelectedColorId] = useState<string | undefined>(
    defaultColor?.id
  );

  const selectedColor = colors.find((color) => color.id === selectedColorId);
  const selectedTexture = selectedColor?.texture;
  const displayMedia = selectedTexture ?? getFirstMedia(medias);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,_2fr)_minmax(0,_1fr)]">
      <div className="space-y-4">
        <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {displayMedia ? (
            <Image
              src={displayMedia.url}
              alt={displayMedia.filename || nom}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Aucun média disponible
            </div>
          )}
        </div>
        {medias.length > 1 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {medias.map((media) => (
              <div
                key={media.id}
                className="relative h-28 w-full overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <Image
                  src={media.url}
                  alt={media.filename || nom}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{nom}</h1>
          {description && (
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          )}
        </div>

        {colors.length > 0 && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Coloris disponibles
              </p>
              {selectedColor && (
                <p className="text-xs text-slate-500">
                  Sélectionné : {selectedColor.name}
                </p>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedColorId(color.id)}
                  className={`flex flex-col items-center gap-2 rounded-lg border p-2 text-xs transition ${
                    selectedColorId === color.id
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="h-10 w-10 rounded-full border"
                    style={{ backgroundColor: color.hex || '#e2e8f0' }}
                    aria-hidden
                  />
                  <span className="text-center">{color.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
