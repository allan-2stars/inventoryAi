const pendingDeletions = new Map<string, NodeJS.Timeout>();

export function setPendingDeletion(id: string, timeout: NodeJS.Timeout): void {
  pendingDeletions.set(id, timeout);
}

export function clearPendingDeletion(id: string): boolean {
  const timeout = pendingDeletions.get(id);
  if (timeout) {
    clearTimeout(timeout);
    pendingDeletions.delete(id);
    return true;
  }
  return false;
}
