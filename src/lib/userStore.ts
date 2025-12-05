export type UserStatus = "active" | "inactive";

export interface AuthorizedUser {
  id: string;
  name: string;
  role: string;
  permissions: string[];
  status: UserStatus;
  lastLogin: string;
}

const STORAGE_KEY = "cbl_authorized_users";

function getStoredUsers(): AuthorizedUser[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as AuthorizedUser[]) : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users: AuthorizedUser[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function getAuthorizedUsers(): AuthorizedUser[] {
  return getStoredUsers();
}

export function addAuthorizedUser(
  user: Omit<AuthorizedUser, "id" | "lastLogin">
): AuthorizedUser {
  const users = getStoredUsers();
  const newUser: AuthorizedUser = {
    ...user,
    id: `USR-${Date.now()}`,
    lastLogin: "Never",
  };
  users.push(newUser);
  saveStoredUsers(users);
  return newUser;
}

export function updateAuthorizedUser(
  id: string,
  updates: Partial<Omit<AuthorizedUser, "id">>
): void {
  const users = getStoredUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveStoredUsers(users);
  }
}

export function deleteAuthorizedUser(id: string): void {
  const users = getStoredUsers().filter((u) => u.id !== id);
  saveStoredUsers(users);
}
