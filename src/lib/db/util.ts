import { TPageParams } from "./types";

export function toRange({ page, pageSize }: TPageParams): [number, number] {
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;
  return [start, end];
}