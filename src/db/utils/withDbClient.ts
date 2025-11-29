import { PoolClient } from "pg";
import db from "../db";

/**
 * Executes a database operation with the provided client, or acquires and releases a new one.
 * 
 * @param dbClient - Optional client (reused if provided, e.g., in transactions)
 * @param operation - function that's called with the correct client.
 * @returns The operation's result
 */ export const withDbClient = async <T>(
  dbClient: PoolClient | undefined,
  operation: (client: PoolClient) => Promise<T>
) => {
  const client = dbClient ?? (await db.connect());
  try {
    return await operation(client);
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
