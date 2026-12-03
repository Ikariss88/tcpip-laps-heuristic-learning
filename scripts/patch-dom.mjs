import fs from 'fs';

let dom = fs.readFileSync('src/utils/dom.js', 'utf8');
const target = `  if (innerAttrs && typeof innerAttrs === 'object') {
    for (const [attrName, attrValue] of Object.entries(innerAttrs)) {
      if (attrValue !== null && attrValue !== undefined) {
        element.setAttribute(attrName, String(attrValue));
      }
    }
  }`;

const replacement = `  if (innerAttrs && typeof innerAttrs === 'object') {
    for (const [attrName, attrValue] of Object.entries(innerAttrs)) {
      if (typeof attrValue === 'boolean') {
        if (attrValue) {
          element.setAttribute(attrName, '');
        } else {
          element.removeAttribute(attrName);
        }
      } else if (attrValue !== null && attrValue !== undefined) {
        element.setAttribute(attrName, String(attrValue));
      }
    }
  }`;

dom = dom.replace(/\r\n/g, '\n');
dom = dom.replace(target, replacement);
dom = dom.replace(/\n/g, '\r\n');
fs.writeFileSync('src/utils/dom.js', dom, 'utf8');
console.log('dom.js patched successfully');

