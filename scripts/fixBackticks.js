import fs from 'fs';

let code = fs.readFileSync('src/data/modulesData.js', 'utf8');

let inBody = false;
const lines = code.split('\n');
const fixedLines = lines.map(line => {
  const trimmed = line.trim();
  if (trimmed.startsWith('body: `')) {
    if (trimmed.endsWith('`,')) {
      const startIdx = line.indexOf('body: `') + 7;
      const endIdx = line.lastIndexOf('`,');
      const content = line.slice(startIdx, endIdx);
      const fixedContent = content.replace(/`/g, '\\`');
      return line.slice(0, startIdx) + fixedContent + '`,';
    } else {
      inBody = true;
      const startIdx = line.indexOf('body: `') + 7;
      const content = line.slice(startIdx);
      const fixedContent = content.replace(/`/g, '\\`');
      return line.slice(0, startIdx) + fixedContent;
    }
  } else if (inBody) {
    if (trimmed === '`' || trimmed === '`,' || trimmed.endsWith('`,')) {
      inBody = false;
      const idx = line.lastIndexOf('`');
      const content = line.slice(0, idx);
      const fixedContent = content.replace(/`/g, '\\`');
      return fixedContent + line.slice(idx);
    } else {
      return line.replace(/`/g, '\\`');
    }
  }
  return line;
});

fs.writeFileSync('src/data/modulesData.js', fixedLines.join('\n'));
console.log('Successfully fixed backticks in modulesData.js');
