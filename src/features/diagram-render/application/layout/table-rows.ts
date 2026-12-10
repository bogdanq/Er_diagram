import { HEADER_HEIGHT, ROW_HEIGHT } from '../../config/parameters';

export function attributeRowTop(index: number): number {
  return HEADER_HEIGHT + index * ROW_HEIGHT;
}

export function attributeRowCenter(index: number): number {
  return attributeRowTop(index) + ROW_HEIGHT / 2;
}

export function attributeIndexAt(localY: number): number {
  return Math.floor((localY - HEADER_HEIGHT) / ROW_HEIGHT);
}
