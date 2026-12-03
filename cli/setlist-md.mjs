#!/usr/bin/env node
// Entry point for `npx setlist-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/setlist-md/scripts/setlist-md.mjs';

main();
