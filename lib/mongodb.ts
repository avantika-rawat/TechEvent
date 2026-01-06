import mongoose, { Connection, ConnectOptions, Mongoose } from 'mongoose';

/**
 * Shape of the cached mongoose connection stored on the Node.js global object.
 * This prevents creating multiple connections in development when modules are
 * hot-reloaded by Next.js.
 */
interface MongooseCache {
  conn: Connection | null;
  promise: Promise<Mongoose> | null;
}

/**
 * Extend the global type definition to include our mongoose cache.
 * This is safe because `global` is shared across server-side Next.js requests
 * within the same Node.js runtime.
 */
declare global {
  // `var` is required here because of how TypeScript merges global declarations.
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Initialize the cache on the global object (or reuse an existing one).
const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * MongoDB connection URI.
 *
 * IMPORTANT: Ensure `MONGODB_URI` is defined in your environment variables
 * (e.g. in `.env.local` for Next.js). Do NOT hard-code secrets in source code.
 */
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Invalid configuration: MONGODB_URI is not set. Add it to your environment variables.',
  );
}

/**
 * Default options passed to `mongoose.connect`. You can customize pool size,
 * timeouts, etc. here to meet your production requirements.
 */
const mongooseOptions: ConnectOptions = {
  // Example options (uncomment and adjust as needed):
  // maxPoolSize: 10,
  // serverSelectionTimeoutMS: 30_000,
};

/**
 * Establishes a connection to MongoDB using Mongoose.
 *
 * - Reuses an existing cached connection if available.
 * - Caches the initial connection promise to avoid duplicate connection
 *   attempts during startup or hot reloads.
 *
 * Usage (in a Next.js route handler or server component):
 *   await connectToDatabase();
 */
export async function connectToDatabase(): Promise<Connection> {
  // If a connection is already established, reuse it.
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection attempt is already in progress, wait for it to finish.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, mongooseOptions);
  }

  const mongooseInstance = await cached.promise;

  // Store the resolved connection for future reuse.
  cached.conn = mongooseInstance.connection;

  return cached.conn;
}

/**
 * Helper getter if you ever need direct access to the underlying Mongoose
 * instance (e.g. for managing models dynamically).
 */
export function getMongooseInstance(): Mongoose | null {
  return cached.conn ? cached.conn.base : null;
}
