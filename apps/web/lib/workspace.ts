const WORKSPACE_KEY = 'wa-crm-workspace-id';

export function getWorkspaceId() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(WORKSPACE_KEY);
}

export function setWorkspaceId(value: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(WORKSPACE_KEY, value);
}
