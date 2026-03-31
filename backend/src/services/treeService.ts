import pool from "../config/db.js";

export async function getResumeTree(resumeId: string) {
  const result = await pool.query(
    "SELECT id, branch_id, parent_id, content, created_at FROM commits WHERE resume_id = $1 ORDER BY created_at ASC",
    [resumeId],
  );

  const commits = result.rows;
  const tree: Record<string, any> = {};
  const rootNodes: any[] = [];

  commits.forEach((commit) => {
    tree[commit.id] = { ...commit, children: [] };
  });

  commits.forEach((commit) => {
    if (commit.parent_id && tree[commit.parent_id]) {
      tree[commit.parent_id].children.push(tree[commit.id]);
    } else {
      rootNodes.push(tree[commit.id]);
    }
  });

  // Maintained for backward compatibility with existing clients.
  const buildTextNode = (
    node: any,
    prefix: string,
    isTail: boolean,
  ): string => {
    let str =
      prefix + (isTail ? "└── " : "├── ") + node.id.substring(0, 8) + "\n";
    const children = node.children || [];

    for (let i = 0; i < children.length - 1; i += 1) {
      str += buildTextNode(
        children[i],
        prefix + (isTail ? "    " : "│   "),
        false,
      );
    }
    if (children.length > 0) {
      str += buildTextNode(
        children[children.length - 1],
        prefix + (isTail ? "    " : "│   "),
        true,
      );
    }

    return str;
  };

  let textTree = "";
  rootNodes.forEach((node, index) => {
    textTree += buildTextNode(node, "", index === rootNodes.length - 1);
  });

  return { roots: rootNodes, textTree, list: commits };
}
