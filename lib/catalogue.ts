import {
  AirtableAttachment,
  AirtableRecord,
  buildRecordIdFilter,
  fetchAllRecords,
  fetchRecordById,
} from './airtable';

export const TABLES = {
  produits: 'Produits',
  coloris: 'Coloris',
  gamme: 'Nom gamme',
  categorie: 'Nom catégorie',
  medias: 'Médias',
} as const;

export const PRODUIT_FIELDS = {
  nom: 'Nom produit',
  description: 'Description courte',
  gamme: 'Gamme',
  categorie: 'Catégorie',
  medias: 'Produits (relation from Médias table)',
  colorisDisponibles: 'Coloris disponibles',
  colorisDefaut: 'Coloris par défaut',
} as const;

export const COLORIS_FIELDS = {
  nom: 'Nom coloris',
  hex: 'Couleur HEX',
  texture: 'Texture / Image',
} as const;

export const GAMME_FIELDS = {
  nom: 'Name',
} as const;

export const CATEGORIE_FIELDS = {
  nom: 'Name',
} as const;

export const MEDIA_FIELDS = {
  fichier: 'Fichier',
  produits: 'Produits',
  ordre: 'Ordre affichage',
  type: 'Type média',
} as const;

export type ProduitFields = {
  [PRODUIT_FIELDS.nom]: string;
  [PRODUIT_FIELDS.description]?: string;
  [PRODUIT_FIELDS.gamme]?: string[];
  [PRODUIT_FIELDS.categorie]?: string[];
  [PRODUIT_FIELDS.medias]?: string[];
  [PRODUIT_FIELDS.colorisDisponibles]?: string[];
  [PRODUIT_FIELDS.colorisDefaut]?: string[];
};

export type ColorisFields = {
  [COLORIS_FIELDS.nom]: string;
  [COLORIS_FIELDS.hex]?: string;
  [COLORIS_FIELDS.texture]?: AirtableAttachment[];
};

export type GammeFields = {
  [GAMME_FIELDS.nom]: string;
};

export type CategorieFields = {
  [CATEGORIE_FIELDS.nom]: string;
};

export type MediaFields = {
  [MEDIA_FIELDS.fichier]?: AirtableAttachment[];
  [MEDIA_FIELDS.produits]?: string[];
  [MEDIA_FIELDS.ordre]?: number;
  [MEDIA_FIELDS.type]?: string;
};

export type Produit = AirtableRecord<ProduitFields>;
export type Coloris = AirtableRecord<ColorisFields>;
export type Gamme = AirtableRecord<GammeFields>;
export type Categorie = AirtableRecord<CategorieFields>;
export type Media = AirtableRecord<MediaFields>;

export const fetchGammes = async (): Promise<Gamme[]> =>
  fetchAllRecords<GammeFields>(TABLES.gamme, {
    fields: [GAMME_FIELDS.nom],
    sort: [{ field: GAMME_FIELDS.nom, direction: 'asc' }],
  });

export const fetchCategories = async (): Promise<Categorie[]> =>
  fetchAllRecords<CategorieFields>(TABLES.categorie, {
    fields: [CATEGORIE_FIELDS.nom],
    sort: [{ field: CATEGORIE_FIELDS.nom, direction: 'asc' }],
  });

export const fetchProduits = async (): Promise<Produit[]> =>
  fetchAllRecords<ProduitFields>(TABLES.produits, {
    fields: [
      PRODUIT_FIELDS.nom,
      PRODUIT_FIELDS.description,
      PRODUIT_FIELDS.gamme,
      PRODUIT_FIELDS.categorie,
      PRODUIT_FIELDS.medias,
      PRODUIT_FIELDS.colorisDisponibles,
      PRODUIT_FIELDS.colorisDefaut,
    ],
    sort: [{ field: PRODUIT_FIELDS.nom, direction: 'asc' }],
  });

export const fetchProduit = async (id: string): Promise<Produit> =>
  fetchRecordById<ProduitFields>(TABLES.produits, id, [
    PRODUIT_FIELDS.nom,
    PRODUIT_FIELDS.description,
    PRODUIT_FIELDS.gamme,
    PRODUIT_FIELDS.categorie,
    PRODUIT_FIELDS.medias,
    PRODUIT_FIELDS.colorisDisponibles,
    PRODUIT_FIELDS.colorisDefaut,
  ]);

export const fetchColorisByIds = async (
  recordIds: string[]
): Promise<Coloris[]> => {
  const filterByFormula = buildRecordIdFilter(recordIds);
  if (!filterByFormula) {
    return [];
  }

  return fetchAllRecords<ColorisFields>(TABLES.coloris, {
    fields: [COLORIS_FIELDS.nom, COLORIS_FIELDS.hex, COLORIS_FIELDS.texture],
    filterByFormula,
  });
};

export const fetchMediasByProduit = async (
  produitId: string
): Promise<Media[]> =>
  fetchAllRecords<MediaFields>(TABLES.medias, {
    fields: [
      MEDIA_FIELDS.fichier,
      MEDIA_FIELDS.produits,
      MEDIA_FIELDS.ordre,
      MEDIA_FIELDS.type,
    ],
    filterByFormula: `FIND("${produitId}", ARRAYJOIN({${MEDIA_FIELDS.produits}}))`,
    sort: [{ field: MEDIA_FIELDS.ordre, direction: 'asc' }],
  });

export const getColorisDefaut = (
  produit: Produit,
  coloris: Coloris[]
): Coloris | undefined => {
  const defaultIds = produit.fields[PRODUIT_FIELDS.colorisDefaut] ?? [];
  if (defaultIds.length === 0) {
    return undefined;
  }

  return coloris.find((item) => defaultIds.includes(item.id));
};

export const getColorisDisponibles = (
  produit: Produit,
  coloris: Coloris[]
): Coloris[] => {
  const availableIds = produit.fields[PRODUIT_FIELDS.colorisDisponibles] ?? [];
  if (availableIds.length === 0) {
    return [];
  }

  return coloris.filter((item) => availableIds.includes(item.id));
};

export const getProduitMedias = (medias: Media[]): AirtableAttachment[] =>
  medias
    .flatMap((media) => media.fields[MEDIA_FIELDS.fichier] ?? [])
    .filter((file) => Boolean(file.url));
