import { describe, expect, it } from "bun:test";
import * as path from "node:path";

const repoRoot = path.resolve(import.meta.dir, "..", "..", "..");

async function readRepoFile(...segments: string[]): Promise<string> {
	return await Bun.file(path.join(repoRoot, ...segments)).text();
}

const HEADING = "## Multiplexing many sessions in one external client";

describe("SDK multiplexing docs", () => {
	it("documents the multi-session reply-to-session client pattern", async () => {
		const sdk = await readRepoFile("docs", "sdk.md");

		expect(sdk).toContain(HEADING);
		// both routing keys are documented
		expect(sdk).toContain("Thread/topic-native");
		expect(sdk).toContain("Flat-transport registry");
		expect(sdk).toContain("outboundMessageId");
		// discovery scan + real protocol frames used for robustness
		expect(sdk).toContain(".gjc/state/sdk/*.json");
		expect(sdk).toContain("action_resolved");
		expect(sdk).toContain("reply_rejected");
		expect(sdk).toContain("idempotencyKey");
	});

	it("keeps the multiplexing section public-safe (no secrets)", async () => {
		const sdk = await readRepoFile("docs", "sdk.md");
		const start = sdk.indexOf(HEADING);
		const after = sdk.indexOf("## Managed notification adapters", start);
		expect(start).toBeGreaterThan(-1);
		expect(after).toBeGreaterThan(start);
		const section = sdk.slice(start, after);

		// the token is only ever read from the discovery file and passed as a query param
		expect(section).toContain("?token=");
		expect(section).not.toContain("https://discord.com/api/webhooks/");
		expect(section).not.toContain("WEBHOOK_URL=");
		expect(section).not.toContain("channel_id");
		expect(section).not.toMatch(/xox[bp]-/);
	});
});
