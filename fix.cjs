const fs = require('fs');

const files = ['backend/index.ts', 'src/Dashboard.tsx', 'src/Editor.tsx', 'src/BranchView.tsx'];

for (const f of files) {
  let content = fs.readFileSync(f, 'utf8');
  // Remove backslash before backticks
  content = content.replace(/\\`/g, '`');
  // Remove backslash before dollars
  content = content.replace(/\\\$/g, '$');
  // Replace double backslash n with single backslash n
  content = content.replace(/\\\\n/g, '\\n');
  fs.writeFileSync(f, content);
}
console.log('Fixed');