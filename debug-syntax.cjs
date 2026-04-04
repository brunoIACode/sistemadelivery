const fs = require('fs');
const text = fs.readFileSync('src/pages/AdminDashboard.tsx', 'utf8');
let stack = [];
let inSingle = false;
let inDouble = false;
let inBack = false;
let escaped = false;
let inLineComment = false;
let inBlockComment = false;
const pairs = { '(': ')', '[': ']', '{': '}' };
for (let i = 0; i < text.length; i++) {
  const c = text[i];
  const next = text[i + 1] || '';
  if (inLineComment) {
    if (c === '\n') inLineComment = false;
  } else if (inBlockComment) {
    if (c === '*' && next === '/') {
      inBlockComment = false;
      i++;
    }
  } else if (!inSingle && !inDouble && !inBack && c === '/' && next === '/') {
    inLineComment = true;
    i++;
  } else if (!inSingle && !inDouble && !inBack && c === '/' && next === '*') {
    inBlockComment = true;
    i++;
  } else if (!escaped && !inDouble && !inBack && c === "'") {
    inSingle = !inSingle;
  } else if (!escaped && !inSingle && !inBack && c === '"') {
    inDouble = !inDouble;
  } else if (!escaped && !inSingle && !inDouble && c === '`') {
    inBack = !inBack;
  } else if (!inSingle && !inDouble && !inBack) {
    if (c === '(' || c === '[' || c === '{') stack.push({ c, i });
    else if (c === ')' || c === ']' || c === '}') {
      const last = stack.pop();
      if (!last || pairs[last.c] !== c) {
        console.log('Mismatch at char', i, c, 'expected', last ? pairs[last.c] : 'none');
        break;
      }
    }
  }
  escaped = !escaped && c === '\\';
}
console.log('stack len', stack.length);
if (stack.length) {
  stack.forEach(item => {
    console.log('unclosed', item.c, 'at', item.i, 'line', text.slice(0, item.i).split(/\r?\n/).length);
  });
}
