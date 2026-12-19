import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const adapter = ts.createSourceFile(
  "trai-organism-v5.js",
  readFileSync(
    new URL("../client/public/trai-organism-v5.js", import.meta.url),
    "utf8"
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.JS
);
const printer = ts.createPrinter({ removeComments: true });
const print = (node: ts.Node) =>
  printer.printNode(ts.EmitHint.Unspecified, node, adapter);

function required<T>(value: T | undefined, label: string): T {
  if (value === undefined) throw new Error(`Missing ${label}`);
  return value;
}

function findFunction(name: string): ts.Block {
  let body: ts.Block | undefined;
  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name)
      body = node.body;
    if (!body) ts.forEachChild(node, visit);
  }
  visit(adapter);
  return required(body, name);
}

function binding(body: ts.Block, name: string): ts.Expression {
  for (const statement of body.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations)
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name)
        return required(declaration.initializer, name);
  }
  throw new Error(`Missing ${name} declaration`);
}

function frameBranch(node: ts.Expression, branch: "arrival" | "departure") {
  if (!ts.isConditionalExpression(node) || print(node.condition) !== "arrival")
    throw new Error("Expected arrival/departure framing");
  const frames = branch === "arrival" ? node.whenTrue : node.whenFalse;
  if (!ts.isArrayLiteralExpression(frames)) throw new Error("Expected frames");
  return frames.elements;
}

describe("public World Portal adapter", () => {
  it("uses matched outgoing and incoming geometry across all four visible fields", () => {
    const beat = findFunction("playPortalBeat");
    expect(print(binding(beat, "duration"))).toBe("arrival ? 780 : 670");
    const tracks = binding(beat, "tracks");
    if (!ts.isArrayLiteralExpression(tracks))
      throw new Error("Expected tracks");
    for (const name of ["overlay", "destination", "axis", "veil"]) {
      const call = tracks.elements
        .filter(ts.isCallExpression)
        .find(
          node =>
            print(node.expression) === "track" &&
            print(node.arguments[0]!) === name
        );
      const input = required(call?.arguments[1], name);
      const frames = ts.isIdentifier(input) ? binding(beat, input.text) : input;
      const first = required(frameBranch(frames, "arrival")[0], name);
      const last = required(frameBranch(frames, "departure").at(-1), name);
      const resolve = (node: ts.Expression) =>
        print(ts.isIdentifier(node) ? binding(beat, node.text) : node);
      expect(resolve(last)).toBe(resolve(first));
      if (name === "overlay")
        expect(resolve(first)).toBe(
          '{ opacity: 0.66, clipPath: "circle(150% at 50% 50%)" }'
        );
    }
  });

  it("assigns the registered destination before constructing a cue in reduced motion", () => {
    const gate = findFunction("canPlayPortalBeat");
    expect(print(gate)).toMatch(/return\b[\s(]*!reducedMotion\s*&&/);

    const route = findFunction("transitionToWorld");
    const gateIndex = route.statements.findIndex(
      node =>
        ts.isIfStatement(node) &&
        print(node.expression) === "!canPlayPortalBeat()"
    );
    expect(gateIndex).toBeGreaterThanOrEqual(0);
    const direct = route.statements[gateIndex]!;
    if (!ts.isIfStatement(direct) || !ts.isBlock(direct.thenStatement))
      throw new Error("Expected direct navigation branch");
    expect(direct.thenStatement.statements.map(print)).toEqual([
      "window.location.assign(href);",
      "return;",
    ]);
    expect(print(binding(route, "href"))).toBe("protocolUrl(world)");
    const overlayIndex = route.statements.findIndex(
      statement =>
        ts.isVariableStatement(statement) &&
        statement.declarationList.declarations.some(
          decl =>
            print(decl.name) === "overlay" &&
            print(decl.initializer!).startsWith("transitionNode(")
        )
    );
    expect(overlayIndex).toBeGreaterThan(gateIndex);

    const manifest = JSON.parse(
      readFileSync(
        new URL("../client/public/trai-organism-v5.json", import.meta.url),
        "utf8"
      )
    ) as { worlds: { id: string; url: string }[] };
    expect(manifest.worlds.find(world => world.id === "bluegold")?.url).toBe(
      "https://heruahmose.github.io/blue-gold-daily/layers.html"
    );
    expect(print(binding(findFunction("protocolUrl"), "url"))).toBe(
      "new URL(world.url)"
    );
  });
});
