/**
 * `undici` (transitive dep of `@librechat/agents` and others) references
 * `globalThis.File` from `node:buffer`. Node 20+ exposes it as a global;
 * Node 18 / certain WSL toolchains do not, which surfaces as a
 * `ReferenceError: File is not defined` at module-load time the first
 * time a test imports `@librechat/agents`. Mirror the polyfill in
 * `packages/api/jest.setup.cjs` so this Jest suite boots on the same
 * Node versions; production code never relies on this — only Jest does.
 */
if (typeof globalThis.File === 'undefined') {
  try {
    const { File } = require('node:buffer');
    if (File != null) {
      globalThis.File = File;
    }
  } catch {
    // Older Node versions without `node:buffer.File`. LibreChat doesn't
    // support those anyway; let the test fail loudly.
  }
}

// See .env.test.example for an example of the '.env.test' file.
require('dotenv').config({ path: './test/.env.test' });

process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/dummy-uri';
process.env.BAN_VIOLATIONS = 'true';
process.env.BAN_DURATION = '7200000';
process.env.BAN_INTERVAL = '20';
process.env.CI = 'true';
process.env.JWT_SECRET = 'test';
process.env.JWT_REFRESH_SECRET = 'test';
process.env.CREDS_KEY = 'test';
process.env.CREDS_IV = 'test';
process.env.ALLOW_EMAIL_LOGIN = 'true';

// Set global test timeout to 30 seconds
// This can be overridden in individual tests if needed
jest.setTimeout(30000);
process.env.OPENAI_API_KEY = 'test';

/**
 * mongodb >= 7.6 loads `os` with dynamic import(). Jest's VM rejects that
 * import, the driver sends empty client metadata, and the server rejects the
 * handshake. Passing the adapter keeps test connections working.
 */
const os = require('os');
const mongoose = require('mongoose');

function withOsAdapter(options) {
  const next = options == null ? {} : { ...options };
  next.runtimeAdapters = { os, ...(options && options.runtimeAdapters) };
  return next;
}

const connect = mongoose.connect.bind(mongoose);
mongoose.connect = function patchedConnect(uri, options, callback) {
  if (typeof options === 'function') {
    return connect(uri, withOsAdapter(), options);
  }
  return connect(uri, withOsAdapter(options), callback);
};

const createConnection = mongoose.createConnection.bind(mongoose);
mongoose.createConnection = function patchedCreateConnection(uri, options) {
  return createConnection(uri, withOsAdapter(options));
};
