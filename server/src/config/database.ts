import mongoose from "mongoose";
import { getEnvConfig } from "./env.js";

const READY_STATE_LABELS: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

let listenersAttached = false;

function attachConnectionListeners(): void {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("connected", () => {
    console.log(`[db] MongoDB connected (db: ${mongoose.connection.name || "default"})`);
  });

  mongoose.connection.on("error", (err) => {
    console.error("[db] MongoDB connection error:", err instanceof Error ? err.message : err);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[db] MongoDB disconnected");
  });
}

export async function connectDatabase(overrideUri?: string): Promise<typeof mongoose> {
  const { mongoUri } = getEnvConfig();
  const uri = (overrideUri ?? mongoUri).trim();

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Set MONGODB_URI in server/.env before starting the server.",
    );
  }

  attachConnectionListeners();

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  return mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth() {
  const state = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[state] ?? "unknown",
    connected: state === 1,
    databaseName: state === 1 ? mongoose.connection.name || "motobond" : null,
  };
}
