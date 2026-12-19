const os = require('os');
const mongoose = require('mongoose');

/**
 * mongodb >= 7.6 loads `os` with dynamic import(). Jest's VM rejects that
 * import, the driver sends empty client metadata, and the server rejects the
 * handshake. Passing the adapter keeps test connections working.
 */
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
