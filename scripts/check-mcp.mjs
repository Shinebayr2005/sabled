import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const bin = process.argv[2] ?? resolve("packages/sabled/bin/sabled.mjs");
const version = JSON.parse(
  readFileSync(new URL("../packages/sabled/package.json", import.meta.url), "utf8"),
).version;
const client = new Client({ name: "sabled-integration", version: "1.0.0" });
const transport = new StdioClientTransport({ command: process.execPath, args: [bin, "mcp"] });
async function query(name, args = {}, error = false) {
  const response = await client.callTool({ name, arguments: args });
  assert.equal(response.isError, error, JSON.stringify(response).slice(0, 180));
  const body = JSON.parse(response.content[0].text);
  if (!error) assert.deepEqual(response.structuredContent, body);
  return body;
}
try {
  await client.connect(transport);
  assert.equal(client.getServerVersion().version, version);
  const { tools } = await client.listTools();
  assert.equal(tools.length, 4);
  assert(tools.every((t) => t.annotations.readOnlyHint && !t.annotations.openWorldHint));
  const app = await query("sabled_info");
  assert(!("root" in app));
  assert.equal(app.sabled, version);
  if (!process.argv[2]) {
    const reference = JSON.parse(readFileSync("skills/sabled/references/sabled-api.json", "utf8"));
    for (const name of reference.exports) {
      const result = await query("sabled_api", { name });
      assert.equal(result.name, name);
      assert.equal(result.version, version);
      assert.deepEqual(result.props, reference.props[name], name);
      assert.equal(result.example, reference.standalone[name], name);
    }
    console.log(
      "Verified",
      reference.exports.length,
      "exports and",
      Object.keys(reference.standalone).length,
      "examples over MCP",
    );
  }
  const [mn, en, api] = await Promise.all([
    query("sabled_search", { query: "захиалга батлах" }),
    query("sabled_search", { query: "multi select" }),
    query("sabled_api", { name: "DataTable" }),
  ]);
  assert(mn.top.includes("confirm"));
  assert(en.top.includes("Select"));
  assert.deepEqual(
    api,
    JSON.parse(
      execFileSync(process.execPath, [bin, "api", "DataTable", "--json"], { encoding: "utf8" }),
    ),
  );
  assert.match((await query("sabled_api", { name: "DataQuery" })).declaration, /DataQuery/);
  const report = await query("sabled_check_props", {
    name: "DataTable",
    props: ["columns", "loadpage", "fake"],
  });
  assert.deepEqual(report.missing, ["loadPage"]);
  assert.deepEqual(report.unlisted, ["loadpage", "fake"]);
  assert.deepEqual(report.suggestions.loadpage, ["loadPage"]);
  const typo = await query("sabled_api", { name: "DataTalbe" }, true);
  assert(typo.suggestions.includes("DataTable"));
  const keys = await query("sabled_check_props", { name: "Select", props: ["optinos"] });
  assert(keys.suggestions.optinos.includes("options"));
  for (const args of [
    { name: "../package.json" },
    { name: "--api" },
    { name: "Select", path: "file" },
    { name: 42 },
    {},
  ])
    assert.equal((await query("sabled_api", args, true)).code, "INVALID_ARGUMENT");
  assert.equal((await query("sabled_api", { name: "Selectzz" }, true)).code, "UNKNOWN_EXPORT");
  await assert.rejects(client.callTool({ name: "install", arguments: {} }));
  await client.ping();
  assert((await query("sabled_api", { name: "Select" })).example);
} finally {
  await client.close();
}
const request = (id, method, params) => JSON.stringify({ jsonrpc: "2.0", id, method, params });
const input =
  [
    "{",
    "x".repeat(66000),
    request(1, "tools/list"),
    request(2, "initialize", {
      protocolVersion: "2025-03-26",
      clientInfo: { name: "test", version: "1" },
      capabilities: {},
    }),
    request(undefined, "notifications/initialized"),
    request("three", "tools/call", { name: "sabled_info" }),
    request(4, "bad"),
    request(5, "ping"),
  ].join("\r\n") + "\n";
const replies = execFileSync(process.execPath, [bin, "mcp"], {
  input,
  encoding: "utf8",
  timeout: 10000,
})
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
assert.deepEqual(
  replies.map((r) => r.error?.code ?? r.id),
  [-32700, -32600, -32002, 2, "three", -32601, 5],
);
assert.equal(replies[3].result.protocolVersion, "2025-03-26");
assert(!("structuredContent" in replies[4].result));
console.log(
  "Sabled MCP passed SDK client, bilingual search, CLI parity, props and protocol recovery",
);
