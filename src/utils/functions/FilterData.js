import { supabase_client } from "../supabaseClient";

const RANGE_DAYS = {
  today: 0,
  weekly: 7,
  monthly: 30,
  '3month': 90,
  '6month': 180,
  yearly: 365,
};

const TABLE_CONFIG = {
  register_students: { dateColumn: 'admision_date' },
  add_fee: { dateColumn: 'date' },
  installments: { dateColumn: 'due_date' },
  add_expenses: { dateColumn: 'date' },
};

function getFromDate(range) {
  if (!(range in RANGE_DAYS)) {
    throw new Error(`Invalid range. Use: ${Object.keys(RANGE_DAYS).join(', ')}`);
  }

  if (range === 'today') {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }

  const d = new Date();
  d.setDate(d.getDate() - RANGE_DAYS[range]);
  return d.toISOString();
}

export async function getFilteredData(tableName, range, extraFilters = {}) {
  const config = TABLE_CONFIG[tableName];
  if (!config) throw new Error(`Unknown table: ${tableName}`);

  const fromDate = getFromDate(range);

  let query = supabase_client
    .from(tableName)
    .select('*')
    .gte(config.dateColumn, fromDate);

  for (const [col, val] of Object.entries(extraFilters)) {
    query = query.eq(col, val);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getAllFilteredData(range, extraFilters = {}) {
  const tables = Object.keys(TABLE_CONFIG);
  const results = await Promise.all(
    tables.map(t => getFilteredData(t, range, extraFilters[t] || {}))
  );
  return tables.reduce((acc, table, i) => {
    acc[table] = results[i];
    return acc;
  }, {});
}