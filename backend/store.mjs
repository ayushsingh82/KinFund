// JSON file storage. It holds payment preimages, so it is owner-only and gitignored.
import { readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";

export const fileStore = (path) => ({
  load: () => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { campaigns: {} }),
  // Write then rename, so a crash mid-write cannot lose the preimages.
  save: (db) => {
    writeFileSync(`${path}.tmp`, JSON.stringify(db, null, 2), { mode: 0o600 });
    renameSync(`${path}.tmp`, path);
  },
});
