export type OracleMode = "oracledb" | "ords" | "none";

export interface OracleConfigStatus {
  configured: boolean;
  mode: OracleMode;
}

export type OracleFetchResult =
  | { configured: false; mode: "none" }
  | { configured: true; mode: "oracledb" | "ords"; items: Record<string, unknown> };

export type OracleUpsertResult =
  | { configured: false; mode: "none" }
  | { configured: true; mode: "oracledb" | "ords"; ok: true };

interface OracleDriver {
  OUT_FORMAT_OBJECT: number;
  getConnection(config: Record<string, unknown>): Promise<{
    execute(
      sql: string,
      binds?: Record<string, unknown>,
      options?: Record<string, unknown>,
    ): Promise<{ rows?: Array<Record<string, unknown>> }>;
    close(): Promise<void>;
  }>;
}

const dynamicImport = new Function("m", "return import(m)") as (
  mod: string,
) => Promise<Record<string, unknown>>;

export function getOracleConfigStatus(): OracleConfigStatus {
  const hasDriverCreds = Boolean(
    process.env.ORACLE_USER &&
      process.env.ORACLE_PASSWORD &&
      process.env.ORACLE_CONNECTION_STRING,
  );
  if (hasDriverCreds) {
    return { configured: true, mode: "oracledb" };
  }

  if (process.env.ORACLE_ORDS_URL) {
    return { configured: true, mode: "ords" };
  }

  return { configured: false, mode: "none" };
}

async function getConnection() {
  const mod = await dynamicImport("oracledb");
  const oracledb = (mod.default ?? mod) as unknown as OracleDriver;

  const config: Record<string, unknown> = {
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECTION_STRING,
  };

  if (process.env.ORACLE_WALLET_DIR) {
    config.configDir = process.env.ORACLE_WALLET_DIR;
    config.walletLocation = process.env.ORACLE_WALLET_DIR;
  }
  if (process.env.ORACLE_WALLET_PASSWORD) {
    config.walletPassword = process.env.ORACLE_WALLET_PASSWORD;
  }

  const conn = await oracledb.getConnection(config);
  return { conn, oracledb };
}

function getOrdsHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (process.env.ORACLE_USER && process.env.ORACLE_PASSWORD) {
    const token = Buffer.from(
      `${process.env.ORACLE_USER}:${process.env.ORACLE_PASSWORD}`,
    ).toString("base64");
    headers.Authorization = `Basic ${token}`;
  }

  return headers;
}

export async function fetchPlannerState(
  userId: string,
  key?: string,
): Promise<OracleFetchResult> {
  const status = getOracleConfigStatus();
  if (!status.configured || status.mode === "none") {
    return { configured: false, mode: "none" };
  }

  if (status.mode === "ords") {
    const baseUrl = process.env.ORACLE_ORDS_URL!.replace(/\/+$/, "");
    const params = new URLSearchParams({ userId });
    if (key) params.set("key", key);

    const res = await fetch(`${baseUrl}?${params.toString()}`, {
      method: "GET",
      headers: getOrdsHeaders(),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`ORDS GET failed with status ${res.status}`);
    }
    const json = (await res.json()) as { items?: Record<string, unknown> };
    return { configured: true, mode: "ords", items: json.items ?? {} };
  }

  const { conn, oracledb } = await getConnection();
  try {
    const sql = key
      ? `SELECT STORE_KEY, PAYLOAD FROM PLANNER_STATE WHERE USER_ID = :userId AND STORE_KEY = :storeKey`
      : `SELECT STORE_KEY, PAYLOAD FROM PLANNER_STATE WHERE USER_ID = :userId`;
    const binds = key ? { userId, storeKey: key } : { userId };
    const result = await conn.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    const items: Record<string, unknown> = {};
    for (const row of result.rows ?? []) {
      const storeKey = String(row.STORE_KEY ?? "");
      const rawPayload = row.PAYLOAD;
      if (!storeKey) continue;
      if (typeof rawPayload === "string") {
        try {
          items[storeKey] = JSON.parse(rawPayload);
        } catch {
          items[storeKey] = rawPayload;
        }
      } else {
        items[storeKey] = rawPayload;
      }
    }

    return { configured: true, mode: "oracledb", items };
  } finally {
    await conn.close();
  }
}

export async function upsertPlannerState(
  userId: string,
  key: string,
  data: unknown,
): Promise<OracleUpsertResult> {
  const status = getOracleConfigStatus();
  if (!status.configured || status.mode === "none") {
    return { configured: false, mode: "none" };
  }

  if (status.mode === "ords") {
    const baseUrl = process.env.ORACLE_ORDS_URL!.replace(/\/+$/, "");
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: getOrdsHeaders(),
      body: JSON.stringify({ userId, key, data }),
    });
    if (!res.ok) {
      throw new Error(`ORDS POST failed with status ${res.status}`);
    }
    return { configured: true, mode: "ords", ok: true };
  }

  const { conn } = await getConnection();
  try {
    const sql = `
      MERGE INTO PLANNER_STATE t
      USING (SELECT :userId AS USER_ID, :storeKey AS STORE_KEY, :payload AS PAYLOAD FROM DUAL) s
      ON (t.USER_ID = s.USER_ID AND t.STORE_KEY = s.STORE_KEY)
      WHEN MATCHED THEN
        UPDATE SET t.PAYLOAD = s.PAYLOAD, t.UPDATED_AT = SYSTIMESTAMP
      WHEN NOT MATCHED THEN
        INSERT (USER_ID, STORE_KEY, PAYLOAD, UPDATED_AT)
        VALUES (s.USER_ID, s.STORE_KEY, s.PAYLOAD, SYSTIMESTAMP)
    `;
    await conn.execute(
      sql,
      {
        userId,
        storeKey: key,
        payload: JSON.stringify(data),
      },
      { autoCommit: true },
    );
    return { configured: true, mode: "oracledb", ok: true };
  } finally {
    await conn.close();
  }
}
