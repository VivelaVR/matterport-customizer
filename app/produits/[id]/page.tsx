import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import {
  CATEGORIE_FIELDS,
  COLORIS_FIELDS,
  GAMME_FIELDS,
  PRODUIT_FIELDS,
  fetchCategories,
  fetchColorisByIds,
  fetchGammes,
  fetchMediasByProduit,
  fetchProduit,
  getColorisDefaut,
  getColorisDisponibles,
  getProduitMedias,
} from '@/lib/catalogue';

type Params = {
  params: { id: string };
};

export default async function ProduitDetailPage({ params }: Params) {
  const produitId = params.id;

  let produit;
  try {
    produit = await fetchProduit(produitId);
  } catch (error) {
    return notFound();
  }

  const [gammes, categories, medias, coloris] = await Promise.all([
    fetchGammes(),
    fetchCategories(),
    fetchMediasByProduit(produitId),
    fetchColorisByIds(
      Array.from(
        new Set([
          ...(produit.fields[PRODUIT_FIELDS.colorisDisponibles] ?? []),
          ...(produit.fields[PRODUIT_FIELDS.colorisDefaut] ?? []),
        ])
      )
    ),
  ]);

  const colorisDisponibles = getColorisDisponibles(produit, coloris);
  const colorisDefaut = getColorisDefaut(produit, coloris);
  const mediasProduit = getProduitMedias(medias);

  const gammeLabel = (produit.fields[PRODUIT_FIELDS.gamme] ?? [])
    .map((id) => gammes.find((gamme) => gamme.id === id)?.fields[GAMME_FIELDS.nom])
    .filter(Boolean)
    .join(', ');

  const categorieLabel = (produit.fields[PRODUIT_FIELDS.categorie] ?? [])
    .map((id) =>
      categories.find((categorie) => categorie.id === id)?.fields[CATEGORIE_FIELDS.nom]
    )
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/produits" className="text-sm text-slate-500 hover:text-slate-700">
            ← Retour au catalogue
          </Link>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
            {gammeLabel && (
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                Gamme : {gammeLabel}
              </span>
            )}
            {categorieLabel && (
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                Catégorie : {categorieLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      <ProductDetailClient
        nom={produit.fields[PRODUIT_FIELDS.nom]}
        description={produit.fields[PRODUIT_FIELDS.description]}
        medias={mediasProduit}
        colors={colorisDisponibles.map((item) => ({
          id: item.id,
          name: item.fields[COLORIS_FIELDS.nom],
          hex: item.fields[COLORIS_FIELDS.hex],
          texture: item.fields[COLORIS_FIELDS.texture]?.[0],
        }))}
        defaultColorId={colorisDefaut?.id}
      />
    </div>
  );
}
