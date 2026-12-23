import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repository = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const workflow = readFileSync(
  resolve(repository, ".github", "workflows", "build-vela-release.yml"),
  "utf8",
);

assert.match(workflow, /^on:\r?\n  workflow_dispatch:/m);
assert.doesNotMatch(workflow, /^  (push|pull_request):/m);
assert.match(workflow, /group: vela-release-\$\{\{ inputs\.version \}\}/);
assert.match(workflow, /cancel-in-progress: false/);
assert.match(workflow, /gh release view "v\$\{WORK_NOTIFICATIONS_VERSION\}"/);
assert.match(workflow, /- name: Scan tracked files for secrets\s+run: node scripts\/security-check\.mjs/);
assert.match(workflow, /node --test scripts\/security-check\.test\.mjs/);
assert.match(workflow, /release:\s+name: Publish public GitHub release\s+needs:\s+- verify/);
assert.match(workflow, /linux-x64:\s+name: Build Linux x64 Velopack AppImage\s+needs: verify\s+runs-on: ubuntu-22\.04/);
assert.match(workflow, /Smoke-test AppImage on Debian 12 without system secret-tool/);
assert.match(workflow, /docker run --rm --cap-add=IPC_LOCK[\s\S]*debian:12/);

const uploadCount = (workflow.match(/uses: actions\/upload-artifact@v7/g) ?? []).length;
const retentionCount = (workflow.match(/retention-days: 1/g) ?? []).length;
assert.equal(uploadCount, 3);
assert.equal(retentionCount, uploadCount);

assert.match(workflow, /actions: write/);
assert.match(
  workflow,
  /actions\/runs\/\$\{GITHUB_RUN_ID\}\/artifacts\?per_page=100/,
);
assert.match(workflow, /--method DELETE/);
assert.match(workflow, /actions\/artifacts\/\$\{artifact_id\}/);
assert.doesNotMatch(workflow, /gh release delete|\/releases\/\$\{artifact_id\}/);

const publishIndex = workflow.indexOf("gh release create");
const cleanupIndex = workflow.indexOf("Delete intermediate Actions artifacts");
assert.ok(publishIndex >= 0);
assert.ok(cleanupIndex > publishIndex);

console.log("Vela release workflow contracts passed");
