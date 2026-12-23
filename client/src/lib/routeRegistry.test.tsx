import { Fragment } from "react";
import { Route } from "wouter";
import { describe, expect, it } from "vitest";
import { appendRoutePaths } from "./routeRegistry";

describe("first-party route discovery", () => {
  it("preserves order and skips the pathless fallback", () => {
    const paths: string[] = [];
    expect(
      appendRoutePaths(
        [
          <Route key="home" path="/" />,
          <Route key="research" path="/research" />,
          <Route key="fallback" />,
        ],
        paths
      )
    ).toBe(paths);
    expect(paths).toEqual(["/", "/research"]);
  });

  it("flattens arrays and fragments and ignores conditional children", () => {
    const paths: string[] = [];
    appendRoutePaths(
      <Fragment>
        <Route path="/" />
        {false}
        {[
          <Route key="community" path="/community" />,
          <Fragment key="nested">
            <Route path="/materials" />
          </Fragment>,
        ]}
      </Fragment>,
      paths
    );
    expect(paths).toEqual(["/", "/community", "/materials"]);
  });

  it("preserves existing identity and never duplicates a path on rerender", () => {
    const paths = ["/previous"];
    const children = (
      <Fragment>
        <Route path="/research" />
        <Route path="/research" />
      </Fragment>
    );
    appendRoutePaths(children, paths);
    const result = appendRoutePaths(children, paths);
    expect(result).toBe(paths);
    expect(paths).toEqual(["/previous", "/research"]);
  });

  it("does not traverse arbitrary component content", () => {
    const paths: string[] = [];
    appendRoutePaths(
      <div>
        <Route path="/not-a-direct-route" />
      </div>,
      paths
    );
    expect(paths).toEqual([]);
  });
});
