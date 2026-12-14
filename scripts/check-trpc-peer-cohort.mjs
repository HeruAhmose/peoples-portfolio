import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const names = ["client", "server", "react-query"];

function verify(packages) {
  for (const name of names) {
    const pkg = packages[name];
    assert.equal(pkg.name, `@trpc/${name}`, "unexpected package identity");
    assert.match(pkg.version, /^\d+\.\d+\.\d+$/, "stable version required");
    assert.equal(pkg.version, packages.server.version, "tRPC cohort mismatch");
  }
  assert.equal(
    packages.client.peerDependencies?.["@trpc/server"],
    packages.server.version,
    "tRPC client/server peer mismatch"
  );
  for (const name of ["client", "server"]) {
    assert.equal(
      packages["react-query"].peerDependencies?.[`@trpc/${name}`],
      packages[name].version,
      `tRPC React Query/${name} peer mismatch`
    );
  }
}

const fixture = {
  client: {
    name: "@trpc/client",
    version: "11.28.5",
    peerDependencies: { "@trpc/server": "11.28.5" },
  },
  server: { name: "@trpc/server", version: "11.28.5" },
  "react-query": {
    name: "@trpc/react-query",
    version: "11.28.5",
    peerDependencies: {
      "@trpc/client": "11.28.5",
      "@trpc/server": "11.28.5",
    },
  },
};
verify(fixture);
assert.throws(() =>
  verify({ ...fixture, client: { ...fixture.client, version: "11.36.7" } })
);
assert.throws(() =>
  verify({
    ...fixture,
    "react-query": { ...fixture["react-query"], peerDependencies: {} },
  })
);
assert.throws(() =>
  verify({ ...fixture, server: { ...fixture.server, name: "unexpected" } })
);
console.log("TRPC_PEER_REGRESSION=PASS");

if (process.argv[2] !== "--self-test") {
  const installed = Object.fromEntries(
    names.map(name => [
      name,
      JSON.parse(
        readFileSync(
          new URL(
            `../node_modules/@trpc/${name}/package.json`,
            import.meta.url
          ),
          "utf8"
        )
      ),
    ])
  );
  verify(installed);
  console.log("TRPC_PEER_COHORT=PASS");
}
