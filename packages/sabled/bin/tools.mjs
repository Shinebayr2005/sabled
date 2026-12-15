import { lookup, suggest } from "../skill/scripts/lookup.mjs";
import { project } from "./project.mjs";

const name = { type: "string", pattern: "^[A-Za-z_$][A-Za-z0-9_$]*$", maxLength: 128 };
const definitions = [
  [
    "sabled_info",
    "Inspect framework, React, router and installed Sabled versions. Start here.",
    {},
  ],
  [
    "sabled_search",
    "Find exports by English or Mongolian intent, component or prop. Use top names with sabled_api.",
    { query: { type: "string", minLength: 1, maxLength: 256 } },
  ],
  [
    "sabled_api",
    "Get an exact export or related type with TypeScript props, signatures and example when available.",
    { name },
  ],
  [
    "sabled_check_props",
    "Check proposed top-level component prop names before writing JSX. Checks names and required keys only, not values, spreads or types.",
    {
      name,
      props: {
        type: "array",
        items: { type: "string", minLength: 1, maxLength: 128 },
        maxItems: 128,
        uniqueItems: true,
      },
    },
  ],
];
export const tools = definitions.map(([name, description, properties]) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  },
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
}));
function invalid(message, code = "INVALID_ARGUMENT") {
  throw Object.assign(new Error(message), { code });
}
function validate(schema, value) {
  if (schema.type === "array") {
    if (
      !Array.isArray(value) ||
      value.length > schema.maxItems ||
      new Set(value).size !== value.length
    )
      invalid("Expected a list of unique prop names");
    for (const item of value) validate(schema.items, item);
    return;
  }
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > schema.maxLength ||
    (schema.pattern && !new RegExp(schema.pattern).test(value))
  )
    invalid("Expected a non-empty string matching the tool schema");
}
export function call(tool, args, version) {
  const { properties } = tool.inputSchema;
  if (Object.keys(args).some((k) => !Object.hasOwn(properties, k))) invalid("Unexpected argument");
  for (const [key, schema] of Object.entries(properties)) validate(schema, args[key]);
  if (tool.name === "sabled_info") {
    const info = project(process.cwd(), version);
    delete info.root;
    return info;
  }
  const data = lookup(tool.name === "sabled_search" ? ["--search", args.query] : [args.name]);
  if (data.installed && data.installed !== data.version)
    invalid(
      "Installed Sabled " +
        data.installed +
        " differs from reference " +
        data.version +
        ". Restart with the matching package.",
      "VERSION_MISMATCH",
    );
  if (tool.name !== "sabled_check_props") return data;
  if (!Array.isArray(data.props) || !data.props.length)
    invalid("No component prop metadata. Use sabled_api for the declaration.", "NO_PROPS");
  const known = data.props.map((p) => p.name);
  const missing = data.required.filter((p) => !args.props.includes(p));
  const unlisted = args.props.filter((p) => !known.includes(p));
  const suggestions = Object.fromEntries(
    unlisted.map((p) => [p, suggest(p, known)]).filter(([, v]) => v.length),
  );
  return {
    version: data.version,
    name: data.name,
    missing,
    unlisted,
    suggestions,
    notes: data.notes,
    scope:
      "Declared names only. Forwarded HTML attributes may be unlisted. Verify values and unions with TypeScript.",
  };
}
