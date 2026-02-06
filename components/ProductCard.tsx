import Image from 'next/image';
import Link from 'next/link';
import type { AirtableAttachment } from '@/lib/airtable';

type ProductCardProps = {
  id: string;
  name: string;
  description?: string;
  cover?: AirtableAttachment;
};

export default function ProductCard({
  id,
  name,
  description,
  cover,
}: ProductCardProps) {
  return (
    <Link
      href={`/produits/${id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative h-48 w-full bg-slate-100">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.filename || name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Aucun média disponible
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-semibold text-slate-900">{name}</h3>
        {description && (
          <p className="text-sm text-slate-600">{description}</p>
        )}
        <span className="mt-auto text-sm font-medium text-slate-900">
          Voir la fiche produit →
        </span>
      </div>
    </Link>
  );
}
