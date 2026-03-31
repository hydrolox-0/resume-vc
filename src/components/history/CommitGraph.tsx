import type { Commit } from "../../types/domain";

type CommitGraphProps = {
  commits: Commit[];
  onSelectCommit: (commitId: string, branchId: string) => void;
};

export default function CommitGraph({
  commits,
  onSelectCommit,
}: CommitGraphProps) {
  const branchOrder: string[] = [];
  const branchToLane = new Map<string, number>();
  const parentById = new Map<string, string | null>();

  commits.forEach((c) => {
    if (!branchToLane.has(c.branch_id)) {
      branchToLane.set(c.branch_id, branchOrder.length);
      branchOrder.push(c.branch_id);
    }
    parentById.set(c.id, c.parent_id);
  });

  const depthMemo = new Map<string, number>();
  const getDepth = (id: string): number => {
    if (depthMemo.has(id)) return depthMemo.get(id)!;
    const parentId = parentById.get(id);
    if (!parentId || !parentById.has(parentId)) {
      depthMemo.set(id, 0);
      return 0;
    }
    const depth = getDepth(parentId) + 1;
    depthMemo.set(id, depth);
    return depth;
  };

  const nodeWidth = 190;
  const nodeHeight = 74;
  const laneGap = 240;
  const rowGap = 120;
  const pad = 40;

  const positionedNodes = commits.map((c) => {
    const lane = branchToLane.get(c.branch_id) || 0;
    const depth = getDepth(c.id);
    return {
      ...c,
      x: pad + lane * laneGap,
      y: pad + depth * rowGap,
    };
  });

  const nodeById = new Map(positionedNodes.map((n) => [n.id, n]));
  const graphWidth =
    pad * 2 + Math.max(1, branchOrder.length) * laneGap + nodeWidth;
  const maxDepth = positionedNodes.reduce(
    (max, n) => Math.max(max, getDepth(n.id)),
    0,
  );
  const graphHeight = pad * 2 + (maxDepth + 1) * rowGap + nodeHeight;

  return (
    <div className="overflow-auto">
      <svg
        width={graphWidth}
        height={graphHeight}
        viewBox={`0 0 ${graphWidth} ${graphHeight}`}
        className="min-w-full"
      >
        {positionedNodes.map((n) => {
          if (!n.parent_id) return null;
          const parent = nodeById.get(n.parent_id);
          if (!parent) return null;

          const startX = parent.x + nodeWidth / 2;
          const startY = parent.y + nodeHeight;
          const endX = n.x + nodeWidth / 2;
          const endY = n.y;
          const midY = startY + (endY - startY) / 2;

          return (
            <path
              key={`${parent.id}-${n.id}`}
              d={`M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`}
              fill="none"
              stroke="var(--muted-foreground)"
              strokeWidth="2"
            />
          );
        })}

        {positionedNodes.map((n) => {
          const preview = (n.content || "").replace(/\s+/g, " ").trim();
          const previewShort =
            preview.slice(0, 30) + (preview.length > 30 ? "..." : "");

          return (
            <g
              key={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              onClick={() => onSelectCommit(n.id, n.branch_id)}
              className="cursor-pointer"
            >
              <rect
                width={nodeWidth}
                height={nodeHeight}
                rx="10"
                fill="var(--card)"
                stroke="var(--border)"
                strokeWidth="1.5"
                className="transition-colors"
              />
              <circle cx="14" cy="14" r="5" fill="var(--primary)" />
              <text
                x="26"
                y="18"
                fill="var(--foreground)"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                fontWeight="700"
              >
                {n.id.substring(0, 8)}
              </text>
              <text
                x="10"
                y="40"
                fill="var(--muted-foreground)"
                fontSize="11"
                fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
              >
                {previewShort || "(empty commit)"}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
