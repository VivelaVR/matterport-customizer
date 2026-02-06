export type AirtableAttachment = {
  id: string;
  url: string;
  filename: string;
  size: number;
  type: string;
  width?: number;
  height?: number;
};

export type AirtableRecord<TFields> = {
  id: string;
  createdTime: string;
  fields: TFields;
};

type AirtableListResponse<TFields> = {
  records: AirtableRecord<TFields>[];
  offset?: string;
};

type AirtableSort = {
  field: string;
  direction?: 'asc' | 'desc';
};

type FetchOptions = {
  fields?: string[];
  filterByFormula?: string;
  sort?: AirtableSort[];
  maxRecords?: number;
};

type TableSchema = {
  id: string;
  name: string;
  fields: Array<{ id: string; name: string }>;
};

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;

if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
  throw new Error(
    'Les variables AIRTABLE_API_KEY et AIRTABLE_BASE_ID sont obligatoires pour accéder à Airtable.'
  );
}

const apiBaseUrl = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`;
const metaBaseUrl = `https://api.airtable.com/v0/meta/bases/${AIRTABLE_BASE_ID}`;

const schemaCache = new Map<string, TableSchema>();

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${AIRTABLE_API_KEY}`,
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Erreur Airtable (${response.status}) pour ${url}: ${detail}`
    );
  }

  return (await response.json()) as T;
};

const getTableSchema = async (tableName: string): Promise<TableSchema> => {
  if (schemaCache.has(tableName)) {
    return schemaCache.get(tableName)!;
  }

  const data = await fetchJson<{ tables: TableSchema[] }>(
    `${metaBaseUrl}/tables`
  );
  const table = data.tables.find((item) => item.name === tableName);

  if (!table) {
    throw new Error(`Table Airtable introuvable : "${tableName}".`);
  }

  schemaCache.set(tableName, table);
  return table;
};

const assertTableFields = async (
  tableName: string,
  requiredFields: string[]
): Promise<void> => {
  if (requiredFields.length === 0) {
    return;
  }

  const schema = await getTableSchema(tableName);
  const existingFields = new Set(schema.fields.map((field) => field.name));
  const missing = requiredFields.filter((field) => !existingFields.has(field));

  if (missing.length > 0) {
    throw new Error(
      `Champs Airtable manquants dans "${tableName}" : ${missing.join(', ')}.`
    );
  }
};

const buildQueryParams = (options: FetchOptions, offset?: string): string => {
  const params = new URLSearchParams();

  options.fields?.forEach((field) => params.append('fields[]', field));
  if (options.filterByFormula) {
    params.set('filterByFormula', options.filterByFormula);
  }
  options.sort?.forEach((sort, index) => {
    params.append(`sort[${index}][field]`, sort.field);
    if (sort.direction) {
      params.append(`sort[${index}][direction]`, sort.direction);
    }
  });
  if (options.maxRecords) {
    params.set('maxRecords', String(options.maxRecords));
  }
  if (offset) {
    params.set('offset', offset);
  }

  return params.toString();
};

export const fetchAllRecords = async <TFields>(
  tableName: string,
  options: FetchOptions = {}
): Promise<AirtableRecord<TFields>[]> => {
  await assertTableFields(tableName, options.fields ?? []);

  const records: AirtableRecord<TFields>[] = [];
  let offset: string | undefined;

  do {
    const query = buildQueryParams(options, offset);
    const url = query ? `${apiBaseUrl}/${encodeURIComponent(tableName)}?${query}` : `${apiBaseUrl}/${encodeURIComponent(tableName)}`;
    const data = await fetchJson<AirtableListResponse<TFields>>(url);
    records.push(...data.records);
    offset = data.offset;
  } while (offset);

  return records;
};

export const fetchRecordById = async <TFields>(
  tableName: string,
  recordId: string,
  fields?: string[]
): Promise<AirtableRecord<TFields>> => {
  await assertTableFields(tableName, fields ?? []);
  const url = `${apiBaseUrl}/${encodeURIComponent(tableName)}/${recordId}`;
  const record = await fetchJson<AirtableRecord<TFields>>(url);

  if (fields) {
    const missing = fields.filter((field) => !(field in record.fields));
    if (missing.length > 0) {
      throw new Error(
        `Champs attendus absents dans "${tableName}" (record ${recordId}) : ${missing.join(', ')}.`
      );
    }
  }

  return record;
};

export const buildRecordIdFilter = (recordIds: string[]): string | undefined => {
  if (recordIds.length === 0) {
    return undefined;
  }

  const fragments = recordIds.map((id) => `RECORD_ID()="${id}"`);
  return `OR(${fragments.join(',')})`;
};
