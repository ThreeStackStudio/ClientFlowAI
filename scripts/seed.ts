import { readFileSync } from "node:fs";
import { resolve } from "node:path";

console.log("LocalFlowAI seed uses SQL migrations.");
console.log("Run these commands:");
console.log("1) supabase start");
console.log("2) supabase db reset");

const seedPath = resolve(process.cwd(), "supabase/migrations/002_seed.sql");
const seedPreview = readFileSync(seedPath, "utf8").split("\n").slice(0, 12).join("\n");
console.log("Seed preview:\n");
console.log(seedPreview);
