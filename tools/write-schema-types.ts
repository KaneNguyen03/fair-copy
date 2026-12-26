import { fileSystem, generatedTypes, typesPath } from "./schema-types.ts";

const { writeFile } = await fileSystem();
await writeFile(typesPath, await generatedTypes());
