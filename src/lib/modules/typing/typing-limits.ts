// Ranges for typing results, shared by server validation
// (the result schemas) and database CHECK constraints (shared/server/database/schema.ts).
// Changing them needs a migration for the CHECKs too.
export const MAX_WPM = 300;
export const MAX_ACCURACY = 100;
