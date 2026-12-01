import jsep from 'jsep';

const expressions = new Map();
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);

function evaluate(node, scope) {
  const run = (child) => evaluate(child, scope);
  switch (node.type) {
    case 'Literal': return node.value;
    case 'ArrayExpression': return node.elements.map(run);
    case 'Identifier':
      if (Object.hasOwn(scope, node.name)) return scope[node.name];
      throw new Error(`Unsupported Bases identifier: ${node.name}`);
    case 'MemberExpression': {
      const key = node.computed ? run(node.property) : node.property.name;
      if (forbidden.has(String(key))) throw new Error(`Unsupported Bases property: ${key}`);
      const object = run(node.object);
      if (object == null) return null;
      return Object.hasOwn(object, key) || key === 'length' ? object[key] : null;
    }
    case 'UnaryExpression': {
      const value = run(node.argument);
      if (node.operator === '!') return !value;
      if (node.operator === '-') return -value;
      if (node.operator === '+') return +value;
      break;
    }
    case 'BinaryExpression': {
      const left = run(node.left);
      if (node.operator === '&&') return left && run(node.right);
      if (node.operator === '||') return left || run(node.right);
      const right = run(node.right);
      switch (node.operator) {
        case '==': case '===': return left === right;
        case '!=': case '!==': return left !== right;
        case '<': return left < right;
        case '<=': return left <= right;
        case '>': return left > right;
        case '>=': return left >= right;
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return left / right;
        case '%': return left % right;
      }
      break;
    }
    case 'CallExpression': {
      if (node.callee.type === 'Identifier' && node.callee.name === 'if') {
        return run(node.arguments[0]) ? run(node.arguments[1]) : run(node.arguments[2]);
      }
      if (node.callee.type !== 'MemberExpression') break;
      const method = node.callee.computed ? run(node.callee.property) : node.callee.property.name;
      const object = run(node.callee.object);
      if (Array.isArray(object) && ['reduce', 'filter', 'map'].includes(method)) {
        const callback = (value, index, acc) => evaluate(node.arguments[0], { ...scope, value, index, acc });
        if (method === 'reduce') return object.reduce((acc, value, index) => callback(value, index, acc), run(node.arguments[1]));
        if (method === 'filter') return object.filter((value, index) => callback(value, index));
        return object.map((value, index) => callback(value, index));
      }
      const args = node.arguments.map(run);
      if (method === 'hasTag' && object === scope.file) {
        const wanted = String(args[0]).replace(/^#/, '');
        return scope.tags.some((tag) => tag === wanted || tag.startsWith(`${wanted}/`));
      }
      if (typeof object === 'string') {
        if (method === 'startsWith') return object.startsWith(...args);
        if (method === 'endsWith') return object.endsWith(...args);
        if (method === 'contains' || method === 'includes') return object.includes(...args);
        if (method === 'lower') return object.toLowerCase();
        if (method === 'upper') return object.toUpperCase();
      }
      if (Array.isArray(object) && ['contains', 'includes'].includes(method)) return object.includes(args[0]);
      throw new Error(`Unsupported Bases method: ${method}`);
    }
  }
  throw new Error(`Unsupported Bases expression: ${node.type} ${node.operator ?? ''}`);
}

function expression(source, scope) {
  if (!expressions.has(source)) expressions.set(source, jsep(source));
  return evaluate(expressions.get(source), scope);
}

function matches(filter, scope) {
  if (!filter) return true;
  if (typeof filter === 'string') return Boolean(expression(filter, scope));
  const keys = Object.keys(filter);
  if (keys.length !== 1 || !['and', 'or', 'not'].includes(keys[0])) throw new Error('Unsupported Bases filter');
  const [operator] = keys;
  const children = Array.isArray(filter[operator]) ? filter[operator] : [filter[operator]];
  if (operator === 'and') return children.every((child) => matches(child, scope));
  if (operator === 'or') return children.some((child) => matches(child, scope));
  return !children.every((child) => matches(child, scope));
}

export function selectBase(notes, base, viewName, language) {
  const view = viewName ? base.views?.find((item) => item.name === viewName) : base.views?.[0];
  if (!view) throw new Error(`Bases view not found: ${viewName ?? '(first)'}`);
  const collator = new Intl.Collator(language, { numeric: true });
  const rows = notes.map((note) => {
    const tags = [note.fields.tags ?? []].flat().map((tag) => String(tag).replace(/^#/, ''));
    const file = { path: note.path, folder: note.path.slice(0, note.path.lastIndexOf('/')),
      name: note.basename, basename: note.basename, ext: 'md' };
    const cache = new Map();
    const active = new Set();
    const formula = new Proxy({}, { getOwnPropertyDescriptor: () => ({ configurable: true, enumerable: true }),
      get: (_, name) => {
        if (cache.has(name)) return cache.get(name);
        if (!Object.hasOwn(base.formulas ?? {}, name)) throw new Error(`Bases formula not found: ${String(name)}`);
        if (active.has(name)) throw new Error(`Circular Bases formula: ${String(name)}`);
        active.add(name);
        const value = expression(base.formulas[name], scope);
        active.delete(name);
        cache.set(name, value);
        return value;
      } });
    const scope = { note: note.fields, file, tags, formula };
    const value = (property) => {
      if (property.startsWith('formula.')) return formula[property.slice(8)];
      if (property.startsWith('file.')) {
        const key = property.slice(5);
        if (!Object.hasOwn(file, key)) throw new Error(`Unsupported Bases file property: ${key}`);
        return file[key];
      }
      return note.fields[property.replace(/^note\./, '')] ?? null;
    };
    return { note, scope, value };
  }).filter((row) => matches(base.filters, row.scope) && matches(view.filters, row.scope));
  const compare = (a, b) => typeof a === 'number' && typeof b === 'number'
    ? a - b : a == null ? (b == null ? 0 : 1) : b == null ? -1 : collator.compare(String(a), String(b));
  const groupOrder = view.groupOrder ?? [];
  const compareGroups = (a, b) => {
    const ai = groupOrder.indexOf(a), bi = groupOrder.indexOf(b);
    if (ai !== -1 || bi !== -1) return (ai === -1 ? Infinity : ai) - (bi === -1 ? Infinity : bi);
    return collator.compare(a, b) * (view.groupBy?.direction === 'DESC' ? -1 : 1);
  };
  rows.sort((a, b) => {
    if (view.groupBy) {
      const groupA = String(a.value(view.groupBy.property) ?? '');
      const groupB = String(b.value(view.groupBy.property) ?? '');
      const result = compareGroups(groupA, groupB);
      if (result) return result;
    }
    for (const sort of view.sort ?? []) {
      const result = compare(a.value(sort.property), b.value(sort.property));
      if (result) return result * (sort.direction === 'DESC' ? -1 : 1);
    }
    return collator.compare(a.note.path, b.note.path);
  });
  return { view, rows };
}
