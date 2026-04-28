import { User, Session } from "@/types/auth";
import { getUsers, saveUsers, saveSession, clearSession } from "./storage";

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function signup(
  email: string,
  password: string
): { success: boolean; error?: string; session?: Session } {
  const users = getUsers();
  const exists = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (exists) {
    return { success: false, error: "User already exists" };
  }

  const newUser: User = {
    id: generateId(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);

  const session: Session = { userId: newUser.id, email: newUser.email };
  saveSession(session);

  return { success: true, session };
}

export function login(
  email: string,
  password: string
): { success: boolean; error?: string; session?: Session } {
  const users = getUsers();
  const user = users.find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return { success: false, error: "Invalid email or password" };
  }

  const session: Session = { userId: user.id, email: user.email };
  saveSession(session);

  return { success: true, session };
}

export function logout(): void {
  clearSession();
}
