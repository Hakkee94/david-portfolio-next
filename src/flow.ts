export type Decision = 'approve' | 'reject';
export type Delivery = 'accepted' | 'delivered' | 'read';
export function decide(previous: Decision | null, event: Decision) {
  const final = previous ?? event;
  return {
    final,
    entries: final === 'approve' ? 1 : 0,
    status: previous === null ? 'first' : previous === event ? 'repeat' : 'conflict',
  } as const;
}
export function delivery(current: Delivery, event: Exclude<Delivery, 'accepted'>): Delivery {
  return current === 'read' && event === 'delivered' ? 'read' : event;
}
