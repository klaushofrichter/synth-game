// The repository's own workflows, and none of upstream's (CLAUDE.md): two merges of upstream had taken the release's and
// the games-service pin's away with upstream's, and neither ran for eleven days (E-039).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { ROOT } from "./harness.ts";

const DIR = join(ROOT, ".github", "workflows");

it("has its own three workflows, and no other", () => {
  expect(readdirSync(DIR).sort()).toEqual(["checks.yml", "games-service-pin.yml", "release.yml"]);
  // (upstream has a release.yml as well, for its apps)
  expect(readFileSync(join(DIR, "release.yml"), "utf8")).toContain("scripts/release-notes.sh");
  expect(readFileSync(join(DIR, "games-service-pin.yml"), "utf8")).toContain(".github/scripts/games-service-pin.sh");
});
