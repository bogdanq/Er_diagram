export function table(id) {
  return Object.freeze({ id, label: id, type: 'table' });
}

export function field(id, parent) {
  return Object.freeze({ id, parent, label: id, type: 'attribute' });
}

export function connection(id, source, target) {
  return Object.freeze({ id, source, target });
}
