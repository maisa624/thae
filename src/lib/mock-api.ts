/**
 * Data access layer for the prototype: an in-browser store persisted to localStorage.
 * UI code reads through useStore() and writes through api.*. To move to production,
 * replace this module with server-backed implementations of the same calls.
 */
import { createSeed } from "@/mocks/seed";
import type { Database, User } from "@/types";
import * as domain from "./domain";

const DB_KEY = "thae.prototype.db.v1";
const SESSION_KEY = "thae.prototype.session.v1";

export interface Snapshot {
  db: Database;
  user: User | null;
}

let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function loadDatabase(): Database {
  const seed = createSeed();
  const raw = read(DB_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Database;
      if (Object.keys(seed).every((k) => Array.isArray(parsed[k as keyof Database]))) return parsed;
    } catch {
      // Corrupt data falls back to the seed.
    }
  }
  return seed;
}

function load(): Snapshot {
  const db = loadDatabase();
  return { db, user: db.users.find((u) => u.id === read(SESSION_KEY)) ?? null };
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function getSnapshot(): Snapshot {
  return (snapshot ??= load());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps other open tabs in step, e.g. a customer tab beside a provider tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key === DB_KEY || event.key === SESSION_KEY) {
      snapshot = load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function save(db: Database) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new domain.DomainError("Browser storage is full or unavailable, so the change was not saved.");
  }
  snapshot = { db, user: getSnapshot().user };
  emit();
}

function actor(): User {
  const { user } = getSnapshot();
  if (!user) throw new domain.DomainError("Choose a demo account first.");
  return user;
}

function command<A extends unknown[]>(action: (db: Database, user: User, ...args: A) => Database) {
  return async (...args: A): Promise<void> => save(action(getSnapshot().db, actor(), ...args));
}

function creator<A extends unknown[]>(action: (db: Database, user: User, ...args: A) => { db: Database; id: string }) {
  return async (...args: A): Promise<string> => {
    const result = action(getSnapshot().db, actor(), ...args);
    save(result.db);
    return result.id;
  };
}

export const api = {
  createRequest: creator(domain.createRequest),
  cancelRequest: command(domain.cancelRequest),
  submitReview: command(domain.submitReview),
  acceptRequest: creator(domain.acceptRequest),
  declineRequest: command(domain.declineRequest),
  assignTechnician: command(domain.assignTechnician),
  addTechnician: command(domain.addTechnician),
  setTechnicianActive: command(domain.setTechnicianActive),
  saveService: command(domain.saveService),
  setServiceActive: command(domain.setServiceActive),
  updateProfile: command(domain.updateProfile),
  respondToAssignment: command(domain.respondToAssignment),
  advanceWorkOrder: command(domain.advanceWorkOrder),
  addPhoto: command(domain.addPhoto),
  removePhoto: command(domain.removePhoto),
  submitReport: command(domain.submitReport),
  setVerification: command(domain.setVerification),
};

export const session = {
  signIn(userId: string | null) {
    const { db } = getSnapshot();
    const user = db.users.find((u) => u.id === userId) ?? null;
    try {
      if (user) window.localStorage.setItem(SESSION_KEY, user.id);
      else window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // The session then lasts until the page is reloaded.
    }
    snapshot = { db, user };
    emit();
  },
  resetData() {
    save(createSeed());
  },
};
