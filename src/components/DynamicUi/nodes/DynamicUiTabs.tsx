"use client";

import { useState } from "react";
import { Tab } from "../../Tabs/Tab";
import { Tabs } from "../../Tabs/Tabs";
import { getDynamicUiTitle } from "../utils";
import type { DynamicUiNode, DynamicUiNodeRendererProps } from "../types";

export function DynamicUiTabs<TNode extends DynamicUiNode>({
  title,
  childNodes,
  renderNode,
}: Pick<DynamicUiNodeRendererProps<TNode>, "title" | "childNodes" | "renderNode">) {
  const [selectedNodeId, setSelectedNodeId] = useState(childNodes[0]?.id ?? "");
  const selectedNode = childNodes.find((node) => node.id === selectedNodeId) ?? childNodes[0];

  if (childNodes.length === 0) return null;

  return (
    <div className="space-y-3">
      <Tabs ariaLabel={title} fullWidth={childNodes.length > 1}>
        {childNodes.map((node) => (
          <Tab
            key={node.id}
            selected={node.id === (selectedNode?.id ?? childNodes[0].id)}
            onClick={() => setSelectedNodeId(node.id)}
          >
            {getDynamicUiTitle(node)}
          </Tab>
        ))}
      </Tabs>
      {selectedNode ? renderNode(selectedNode) : null}
    </div>
  );
}
