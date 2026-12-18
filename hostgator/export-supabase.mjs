import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Run locally with an admin-only service role key in the environment, never VITE_*.
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !url.startsWith("https://")) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY locally. Never paste the key into chat or commit it.");
}
const records = [];
for (let offset = 0; ; offset += 500) {
  const endpoint = new URL("/rest/v1/patient_forms", url);
  endpoint.search = new URLSearchParams({ select: "*", order: "id.asc", offset: String(offset), limit: "500" }).toString();
  const response = await fetch(endpoint, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error(`Export failed (${response.status}); no output written. Resume Supabase and verify credentials.`);
  const page = await response.json();
  if (!Array.isArray(page)) throw new Error("Unexpected export response; no output written.");
  records.push(...page);
  if (page.length < 500) break;
}
const folder = new URL("./migration-data/", import.meta.url);
await mkdir(folder, { recursive: true, mode: 0o700 });
const output = new URL(`patient-forms-${Date.now()}.json`, folder);
await writeFile(output, JSON.stringify(records), { mode: 0o600, flag: "wx" });
console.log(`Exported ${records.length} forms to ${fileURLToPath(output)}. Keep this private.`);
