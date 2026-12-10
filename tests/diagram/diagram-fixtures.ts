export function table(id: string) {
  return Object.freeze({ id, label: id, type: 'table' });
}

export function field(id: string, parent: string) {
  return Object.freeze({ id, parent, label: id, type: 'attribute' });
}

export function connection(id: string, source: string, target: string) {
  return Object.freeze({ id, source, target });
}
