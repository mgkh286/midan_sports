import { config } from "dotenv";

// quiet: true suppresses dotenv's promotional console tips in test output
config({ path: ".env", quiet: true });
config({ path: ".env.local", override: true, quiet: true });
