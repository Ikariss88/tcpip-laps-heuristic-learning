import fs from 'fs';

let content = fs.readFileSync('src/data/modulesData.js', 'utf8');

// Replace all \\` and \` with single quote '
// except the template literal delimiters!

// Let's split by lines
const lines = content.split('\n');
let inBody = false;
let inSvg = false;

const output = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];

  if (line.includes('svgDiagram: `')) {
    inSvg = true;
    output.push(line);
    continue;
  }
  if (inSvg) {
    if (line.trim() === '</svg>`') {
      inSvg = false;
    }
    output.push(line);
    continue;
  }

  if (line.includes('body: `')) {
    inBody = true;
    // Replace any backticks in this first line after `body: ``
    const idx = line.indexOf('body: `') + 7;
    const prefix = line.slice(0, idx);
    let rest = line.slice(idx);
    rest = rest.replace(/\\`/g, "'").replace(/`/g, "'");
    output.push(prefix + rest);
    continue;
  }

  if (inBody) {
    // Check if this line is closing body
    const nextLine = lines[i + 1] ? lines[i + 1].trim() : '';
    if (line.trim().endsWith('`') || line.trim().endsWith('`,') || line.trim().endsWith('\\`') || nextLine.startsWith('},') || nextLine.startsWith('svgDiagram:')) {
      inBody = false;
      // Clean up end of line to be `
      let clean = line.replace(/\\`/g, "'").replace(/`/g, "'").trimEnd();
      if (clean.endsWith(',')) clean = clean.slice(0, -1);
      output.push(clean + '`');
    } else {
      // Internal line of body: replace all backticks with single quotes
      let clean = line.replace(/\\`/g, "'").replace(/`/g, "'");
      output.push(clean);
    }
    continue;
  }

  output.push(line);
}

fs.writeFileSync('src/data/modulesData.js', output.join('\n'));
console.log('Replaced all markdown backticks with single quotes in body');
