export function preview<T>(fn: (url: string) => Promise<T>, port?: number): Promise<T>;
