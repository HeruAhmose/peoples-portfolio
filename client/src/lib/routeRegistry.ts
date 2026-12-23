import { Children, Fragment, isValidElement, type ReactNode } from "react";

/** Match the legacy route discovery contract without a third-party patch. */
export function appendRoutePaths(
  children: ReactNode,
  registered: string[]
): string[] {
  const visit = (nodes: ReactNode) => {
    Children.forEach(nodes, node => {
      if (!isValidElement<{ children?: ReactNode; path?: unknown }>(node))
        return;
      if (node.type === Fragment) {
        visit(node.props.children);
      } else if (
        typeof node.props.path === "string" &&
        node.props.path &&
        !registered.includes(node.props.path)
      ) {
        registered.push(node.props.path);
      }
    });
  };
  visit(children);
  return registered;
}
