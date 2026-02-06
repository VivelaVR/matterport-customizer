import ProductCard from '@/components/ProductCard';
import {
  CATEGORIE_FIELDS,
  GAMME_FIELDS,
  MEDIA_FIELDS,
  PRODUIT_FIELDS,
  TABLES,
  fetchCategories,
  fetchGammes,
  fetchProduits,
  Media,
  MediaFields,
} from '@/lib/catalogue';
import type { AirtableAttachment } from '@/lib/airtable';
import { fetchAllRecords } from '@/lib/airtable';

type SearchParams = {
  gamme?: string;
  categorie?: string;
};

const buildMediaIndex = (medias: Media[]) => {
  const map = new Map<string, AirtableAttachment[]>();
  medias.forEach((media) => {
    const produitIds = media.fields[MEDIA_FIELDS.produits] ?? [];
    const fichiers = media.fields[MEDIA_FIELDS.fichier] ?? [];
    produitIds.forEach((id) => {
      if (!map.has(id)) {
        map.set(id, []);
      }
      map.get(id)!.push(...fichiers);
    });
  });
  return map;
};

export default async function ProduitsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [produits, gammes, categories, medias] = await Promise.all([
    fetchProduits(),
    fetchGammes(),
    fetchCategories(),
    fetchAllRecords<MediaFields>(TABLES.medias, {
      fields: [
        MEDIA_FIELDS.fichier,
        MEDIA_FIELDS.produits,
        MEDIA_FIELDS.ordre,
      ],
      sort: [{ field: MEDIA_FIELDS.ordre, direction: 'asc' }],
    }),
  ]);

  const mediaIndex = buildMediaIndex(medias);
  const selectedGamme = searchParams.gamme ?? '';
  const selectedCategorie = searchParams.categorie ?? '';

  const filteredProduits = produits.filter((produit) => {
    const gammesIds = produit.fields[PRODUIT_FIELDS.gamme] ?? [];
    const categoriesIds = produit.fields[PRODUIT_FIELDS.categorie] ?? [];
    const matchGamme = selectedGamme ? gammesIds.includes(selectedGamme) : true;
    const matchCategorie = selectedCategorie
      ? categoriesIds.includes(selectedCategorie)
      : true;
    return matchGamme && matchCategorie;
  });

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          Catalogue des équipements SANITEC
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Filtrez la sélection par gamme et catégorie pour trouver rapidement le
          produit adapté à votre projet.
        </p>
        <form className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-slate-600">
            Gamme
            <select
              name="gamme"
              defaultValue={selectedGamme}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Toutes les gammes</option>
              {gammes.map((gamme) => (
                <option key={gamme.id} value={gamme.id}>
                  {gamme.fields[GAMME_FIELDS.nom]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-600">
            Catégorie
            <select
              name="categorie"
              defaultValue={selectedCategorie}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((categorie) => (
                <option key={categorie.id} value={categorie.id}>
                  {categorie.fields[CATEGORIE_FIELDS.nom]}
                </option>
              ))}
            </select>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Appliquer les filtres
            </button>
          </div>
        </form>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Produits ({filteredProduits.length})
          </h2>
        </div>
        {filteredProduits.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Aucun produit ne correspond aux filtres sélectionnés.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProduits.map((produit) => {
              const attachments = mediaIndex.get(produit.id) ?? [];
              const cover = attachments[0];

              return (
                <ProductCard
                  key={produit.id}
                  id={produit.id}
                  name={produit.fields[PRODUIT_FIELDS.nom]}
                  description={produit.fields[PRODUIT_FIELDS.description]}
                  cover={cover}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
