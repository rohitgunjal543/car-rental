// Seed records are opt-in at build time. Vite exposes only VITE_* values in
// browser bundles, so never put credentials in this configuration.
export function parseSeedDataEnabled(value) { return value === true || value === 'true' }
export const seedDataEnabled = parseSeedDataEnabled(import.meta.env?.VITE_ENABLE_SEED_DATA)

