import { ENGINES } from "../src/lib/engines";
import { checkEngine } from "../src/lib/engine-check";

let failed = false;
for (const e of ENGINES) {
  const errors = checkEngine(e);
  if (errors.length) {
    failed = true;
    console.log(`✗ ${e.title}`);
    for (const m of errors) console.log(`   - ${m}`);
  } else {
    console.log(`✓ ${e.title}: one solution, ${e.players.min} to ${e.players.max} guests`);
  }
}
process.exit(failed ? 1 : 0);
