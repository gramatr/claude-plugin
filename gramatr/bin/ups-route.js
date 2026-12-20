#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../proof-crypto/dist/index.js
function generateEd25519KeyPair() {
  const { privateKey, publicKey } = (0, import_node_crypto.generateKeyPairSync)("ed25519");
  return { privateKey, publicKey };
}
function toPublicJwk(publicKey) {
  const jwk = publicKey.export({ format: "jwk" });
  if (!jwk.x) {
    throw new Error('proof-crypto: public key JWK export missing required "x" member');
  }
  return { kty: "OKP", crv: "Ed25519", x: jwk.x };
}
function jwkThumbprint(jwk) {
  const canonical = `{"crv":"${jwk.crv}","kty":"${jwk.kty}","x":"${jwk.x}"}`;
  return (0, import_node_crypto.createHash)("sha256").update(canonical).digest("base64url");
}
function b64url(input) {
  return Buffer.from(input).toString("base64url");
}
function buildCompactEnvelope(privateKey, publicJwk, typ, payload) {
  const header = { typ, alg: "EdDSA", jwk: publicJwk };
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const signature = (0, import_node_crypto.sign)(null, Buffer.from(signingInput, "ascii"), privateKey);
  return `${signingInput}.${b64url(signature)}`;
}
var import_node_crypto;
var init_dist = __esm({
  "../proof-crypto/dist/index.js"() {
    "use strict";
    import_node_crypto = require("node:crypto");
  }
});

// dist/hooks/lib/dpop-key.js
var init_dpop_key = __esm({
  "dist/hooks/lib/dpop-key.js"() {
    "use strict";
    init_dist();
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/polyfills.js
var require_polyfills = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/polyfills.js"(exports2, module2) {
    var constants = require("constants");
    var origCwd = process.cwd;
    var cwd = null;
    var platform = process.env.GRACEFUL_FS_PLATFORM || process.platform;
    process.cwd = function() {
      if (!cwd)
        cwd = origCwd.call(process);
      return cwd;
    };
    try {
      process.cwd();
    } catch (er) {
    }
    if (typeof process.chdir === "function") {
      chdir = process.chdir;
      process.chdir = function(d) {
        cwd = null;
        chdir.call(process, d);
      };
      if (Object.setPrototypeOf) Object.setPrototypeOf(process.chdir, chdir);
    }
    var chdir;
    module2.exports = patch;
    function patch(fs2) {
      if (constants.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./)) {
        patchLchmod(fs2);
      }
      if (!fs2.lutimes) {
        patchLutimes(fs2);
      }
      fs2.chown = chownFix(fs2.chown);
      fs2.fchown = chownFix(fs2.fchown);
      fs2.lchown = chownFix(fs2.lchown);
      fs2.chmod = chmodFix(fs2.chmod);
      fs2.fchmod = chmodFix(fs2.fchmod);
      fs2.lchmod = chmodFix(fs2.lchmod);
      fs2.chownSync = chownFixSync(fs2.chownSync);
      fs2.fchownSync = chownFixSync(fs2.fchownSync);
      fs2.lchownSync = chownFixSync(fs2.lchownSync);
      fs2.chmodSync = chmodFixSync(fs2.chmodSync);
      fs2.fchmodSync = chmodFixSync(fs2.fchmodSync);
      fs2.lchmodSync = chmodFixSync(fs2.lchmodSync);
      fs2.stat = statFix(fs2.stat);
      fs2.fstat = statFix(fs2.fstat);
      fs2.lstat = statFix(fs2.lstat);
      fs2.statSync = statFixSync(fs2.statSync);
      fs2.fstatSync = statFixSync(fs2.fstatSync);
      fs2.lstatSync = statFixSync(fs2.lstatSync);
      if (fs2.chmod && !fs2.lchmod) {
        fs2.lchmod = function(path2, mode, cb) {
          if (cb) process.nextTick(cb);
        };
        fs2.lchmodSync = function() {
        };
      }
      if (fs2.chown && !fs2.lchown) {
        fs2.lchown = function(path2, uid, gid, cb) {
          if (cb) process.nextTick(cb);
        };
        fs2.lchownSync = function() {
        };
      }
      if (platform === "win32") {
        fs2.rename = typeof fs2.rename !== "function" ? fs2.rename : (function(fs$rename) {
          function rename(from, to, cb) {
            var start = Date.now();
            var backoff = 0;
            fs$rename(from, to, function CB(er) {
              if (er && (er.code === "EACCES" || er.code === "EPERM" || er.code === "EBUSY") && Date.now() - start < 6e4) {
                setTimeout(function() {
                  fs2.stat(to, function(stater, st) {
                    if (stater && stater.code === "ENOENT")
                      fs$rename(from, to, CB);
                    else
                      cb(er);
                  });
                }, backoff);
                if (backoff < 100)
                  backoff += 10;
                return;
              }
              if (cb) cb(er);
            });
          }
          if (Object.setPrototypeOf) Object.setPrototypeOf(rename, fs$rename);
          return rename;
        })(fs2.rename);
      }
      fs2.read = typeof fs2.read !== "function" ? fs2.read : (function(fs$read) {
        function read(fd, buffer, offset, length, position, callback_) {
          var callback;
          if (callback_ && typeof callback_ === "function") {
            var eagCounter = 0;
            callback = function(er, _, __) {
              if (er && er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                return fs$read.call(fs2, fd, buffer, offset, length, position, callback);
              }
              callback_.apply(this, arguments);
            };
          }
          return fs$read.call(fs2, fd, buffer, offset, length, position, callback);
        }
        if (Object.setPrototypeOf) Object.setPrototypeOf(read, fs$read);
        return read;
      })(fs2.read);
      fs2.readSync = typeof fs2.readSync !== "function" ? fs2.readSync : /* @__PURE__ */ (function(fs$readSync) {
        return function(fd, buffer, offset, length, position) {
          var eagCounter = 0;
          while (true) {
            try {
              return fs$readSync.call(fs2, fd, buffer, offset, length, position);
            } catch (er) {
              if (er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                continue;
              }
              throw er;
            }
          }
        };
      })(fs2.readSync);
      function patchLchmod(fs3) {
        fs3.lchmod = function(path2, mode, callback) {
          fs3.open(
            path2,
            constants.O_WRONLY | constants.O_SYMLINK,
            mode,
            function(err, fd) {
              if (err) {
                if (callback) callback(err);
                return;
              }
              fs3.fchmod(fd, mode, function(err2) {
                fs3.close(fd, function(err22) {
                  if (callback) callback(err2 || err22);
                });
              });
            }
          );
        };
        fs3.lchmodSync = function(path2, mode) {
          var fd = fs3.openSync(path2, constants.O_WRONLY | constants.O_SYMLINK, mode);
          var threw = true;
          var ret;
          try {
            ret = fs3.fchmodSync(fd, mode);
            threw = false;
          } finally {
            if (threw) {
              try {
                fs3.closeSync(fd);
              } catch (er) {
              }
            } else {
              fs3.closeSync(fd);
            }
          }
          return ret;
        };
      }
      function patchLutimes(fs3) {
        if (constants.hasOwnProperty("O_SYMLINK") && fs3.futimes) {
          fs3.lutimes = function(path2, at, mt, cb) {
            fs3.open(path2, constants.O_SYMLINK, function(er, fd) {
              if (er) {
                if (cb) cb(er);
                return;
              }
              fs3.futimes(fd, at, mt, function(er2) {
                fs3.close(fd, function(er22) {
                  if (cb) cb(er2 || er22);
                });
              });
            });
          };
          fs3.lutimesSync = function(path2, at, mt) {
            var fd = fs3.openSync(path2, constants.O_SYMLINK);
            var ret;
            var threw = true;
            try {
              ret = fs3.futimesSync(fd, at, mt);
              threw = false;
            } finally {
              if (threw) {
                try {
                  fs3.closeSync(fd);
                } catch (er) {
                }
              } else {
                fs3.closeSync(fd);
              }
            }
            return ret;
          };
        } else if (fs3.futimes) {
          fs3.lutimes = function(_a, _b, _c, cb) {
            if (cb) process.nextTick(cb);
          };
          fs3.lutimesSync = function() {
          };
        }
      }
      function chmodFix(orig) {
        if (!orig) return orig;
        return function(target, mode, cb) {
          return orig.call(fs2, target, mode, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chmodFixSync(orig) {
        if (!orig) return orig;
        return function(target, mode) {
          try {
            return orig.call(fs2, target, mode);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function chownFix(orig) {
        if (!orig) return orig;
        return function(target, uid, gid, cb) {
          return orig.call(fs2, target, uid, gid, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chownFixSync(orig) {
        if (!orig) return orig;
        return function(target, uid, gid) {
          try {
            return orig.call(fs2, target, uid, gid);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function statFix(orig) {
        if (!orig) return orig;
        return function(target, options, cb) {
          if (typeof options === "function") {
            cb = options;
            options = null;
          }
          function callback(er, stats) {
            if (stats) {
              if (stats.uid < 0) stats.uid += 4294967296;
              if (stats.gid < 0) stats.gid += 4294967296;
            }
            if (cb) cb.apply(this, arguments);
          }
          return options ? orig.call(fs2, target, options, callback) : orig.call(fs2, target, callback);
        };
      }
      function statFixSync(orig) {
        if (!orig) return orig;
        return function(target, options) {
          var stats = options ? orig.call(fs2, target, options) : orig.call(fs2, target);
          if (stats) {
            if (stats.uid < 0) stats.uid += 4294967296;
            if (stats.gid < 0) stats.gid += 4294967296;
          }
          return stats;
        };
      }
      function chownErOk(er) {
        if (!er)
          return true;
        if (er.code === "ENOSYS")
          return true;
        var nonroot = !process.getuid || process.getuid() !== 0;
        if (nonroot) {
          if (er.code === "EINVAL" || er.code === "EPERM")
            return true;
        }
        return false;
      }
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/legacy-streams.js
var require_legacy_streams = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/legacy-streams.js"(exports2, module2) {
    var Stream = require("stream").Stream;
    module2.exports = legacy;
    function legacy(fs2) {
      return {
        ReadStream,
        WriteStream
      };
      function ReadStream(path2, options) {
        if (!(this instanceof ReadStream)) return new ReadStream(path2, options);
        Stream.call(this);
        var self = this;
        this.path = path2;
        this.fd = null;
        this.readable = true;
        this.paused = false;
        this.flags = "r";
        this.mode = 438;
        this.bufferSize = 64 * 1024;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.encoding) this.setEncoding(this.encoding);
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.end === void 0) {
            this.end = Infinity;
          } else if ("number" !== typeof this.end) {
            throw TypeError("end must be a Number");
          }
          if (this.start > this.end) {
            throw new Error("start must be <= end");
          }
          this.pos = this.start;
        }
        if (this.fd !== null) {
          process.nextTick(function() {
            self._read();
          });
          return;
        }
        fs2.open(this.path, this.flags, this.mode, function(err, fd) {
          if (err) {
            self.emit("error", err);
            self.readable = false;
            return;
          }
          self.fd = fd;
          self.emit("open", fd);
          self._read();
        });
      }
      function WriteStream(path2, options) {
        if (!(this instanceof WriteStream)) return new WriteStream(path2, options);
        Stream.call(this);
        this.path = path2;
        this.fd = null;
        this.writable = true;
        this.flags = "w";
        this.encoding = "binary";
        this.mode = 438;
        this.bytesWritten = 0;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.start < 0) {
            throw new Error("start must be >= zero");
          }
          this.pos = this.start;
        }
        this.busy = false;
        this._queue = [];
        if (this.fd === null) {
          this._open = fs2.open;
          this._queue.push([this._open, this.path, this.flags, this.mode, void 0]);
          this.flush();
        }
      }
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/clone.js
var require_clone = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/clone.js"(exports2, module2) {
    "use strict";
    module2.exports = clone;
    var getPrototypeOf = Object.getPrototypeOf || function(obj) {
      return obj.__proto__;
    };
    function clone(obj) {
      if (obj === null || typeof obj !== "object")
        return obj;
      if (obj instanceof Object)
        var copy = { __proto__: getPrototypeOf(obj) };
      else
        var copy = /* @__PURE__ */ Object.create(null);
      Object.getOwnPropertyNames(obj).forEach(function(key) {
        Object.defineProperty(copy, key, Object.getOwnPropertyDescriptor(obj, key));
      });
      return copy;
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/graceful-fs.js
var require_graceful_fs = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/graceful-fs.js"(exports2, module2) {
    var fs2 = require("fs");
    var polyfills = require_polyfills();
    var legacy = require_legacy_streams();
    var clone = require_clone();
    var util = require("util");
    var gracefulQueue;
    var previousSymbol;
    if (typeof Symbol === "function" && typeof Symbol.for === "function") {
      gracefulQueue = Symbol.for("graceful-fs.queue");
      previousSymbol = Symbol.for("graceful-fs.previous");
    } else {
      gracefulQueue = "___graceful-fs.queue";
      previousSymbol = "___graceful-fs.previous";
    }
    function noop() {
    }
    function publishQueue(context, queue2) {
      Object.defineProperty(context, gracefulQueue, {
        get: function() {
          return queue2;
        }
      });
    }
    var debug = noop;
    if (util.debuglog)
      debug = util.debuglog("gfs4");
    else if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || ""))
      debug = function() {
        var m = util.format.apply(util, arguments);
        m = "GFS4: " + m.split(/\n/).join("\nGFS4: ");
        console.error(m);
      };
    if (!fs2[gracefulQueue]) {
      queue = global[gracefulQueue] || [];
      publishQueue(fs2, queue);
      fs2.close = (function(fs$close) {
        function close(fd, cb) {
          return fs$close.call(fs2, fd, function(err) {
            if (!err) {
              resetQueue();
            }
            if (typeof cb === "function")
              cb.apply(this, arguments);
          });
        }
        Object.defineProperty(close, previousSymbol, {
          value: fs$close
        });
        return close;
      })(fs2.close);
      fs2.closeSync = (function(fs$closeSync) {
        function closeSync(fd) {
          fs$closeSync.apply(fs2, arguments);
          resetQueue();
        }
        Object.defineProperty(closeSync, previousSymbol, {
          value: fs$closeSync
        });
        return closeSync;
      })(fs2.closeSync);
      if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || "")) {
        process.on("exit", function() {
          debug(fs2[gracefulQueue]);
          require("assert").equal(fs2[gracefulQueue].length, 0);
        });
      }
    }
    var queue;
    if (!global[gracefulQueue]) {
      publishQueue(global, fs2[gracefulQueue]);
    }
    module2.exports = patch(clone(fs2));
    if (process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !fs2.__patched) {
      module2.exports = patch(fs2);
      fs2.__patched = true;
    }
    function patch(fs3) {
      polyfills(fs3);
      fs3.gracefulify = patch;
      fs3.createReadStream = createReadStream;
      fs3.createWriteStream = createWriteStream;
      var fs$readFile = fs3.readFile;
      fs3.readFile = readFile;
      function readFile(path2, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$readFile(path2, options, cb);
        function go$readFile(path3, options2, cb2, startTime) {
          return fs$readFile(path3, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$readFile, [path3, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$writeFile = fs3.writeFile;
      fs3.writeFile = writeFile;
      function writeFile(path2, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$writeFile(path2, data, options, cb);
        function go$writeFile(path3, data2, options2, cb2, startTime) {
          return fs$writeFile(path3, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$writeFile, [path3, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$appendFile = fs3.appendFile;
      if (fs$appendFile)
        fs3.appendFile = appendFile;
      function appendFile(path2, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$appendFile(path2, data, options, cb);
        function go$appendFile(path3, data2, options2, cb2, startTime) {
          return fs$appendFile(path3, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$appendFile, [path3, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$copyFile = fs3.copyFile;
      if (fs$copyFile)
        fs3.copyFile = copyFile;
      function copyFile(src, dest, flags, cb) {
        if (typeof flags === "function") {
          cb = flags;
          flags = 0;
        }
        return go$copyFile(src, dest, flags, cb);
        function go$copyFile(src2, dest2, flags2, cb2, startTime) {
          return fs$copyFile(src2, dest2, flags2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$copyFile, [src2, dest2, flags2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$readdir = fs3.readdir;
      fs3.readdir = readdir;
      var noReaddirOptionVersions = /^v[0-5]\./;
      function readdir(path2, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        var go$readdir = noReaddirOptionVersions.test(process.version) ? function go$readdir2(path3, options2, cb2, startTime) {
          return fs$readdir(path3, fs$readdirCallback(
            path3,
            options2,
            cb2,
            startTime
          ));
        } : function go$readdir2(path3, options2, cb2, startTime) {
          return fs$readdir(path3, options2, fs$readdirCallback(
            path3,
            options2,
            cb2,
            startTime
          ));
        };
        return go$readdir(path2, options, cb);
        function fs$readdirCallback(path3, options2, cb2, startTime) {
          return function(err, files) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([
                go$readdir,
                [path3, options2, cb2],
                err,
                startTime || Date.now(),
                Date.now()
              ]);
            else {
              if (files && files.sort)
                files.sort();
              if (typeof cb2 === "function")
                cb2.call(this, err, files);
            }
          };
        }
      }
      if (process.version.substr(0, 4) === "v0.8") {
        var legStreams = legacy(fs3);
        ReadStream = legStreams.ReadStream;
        WriteStream = legStreams.WriteStream;
      }
      var fs$ReadStream = fs3.ReadStream;
      if (fs$ReadStream) {
        ReadStream.prototype = Object.create(fs$ReadStream.prototype);
        ReadStream.prototype.open = ReadStream$open;
      }
      var fs$WriteStream = fs3.WriteStream;
      if (fs$WriteStream) {
        WriteStream.prototype = Object.create(fs$WriteStream.prototype);
        WriteStream.prototype.open = WriteStream$open;
      }
      Object.defineProperty(fs3, "ReadStream", {
        get: function() {
          return ReadStream;
        },
        set: function(val) {
          ReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      Object.defineProperty(fs3, "WriteStream", {
        get: function() {
          return WriteStream;
        },
        set: function(val) {
          WriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileReadStream = ReadStream;
      Object.defineProperty(fs3, "FileReadStream", {
        get: function() {
          return FileReadStream;
        },
        set: function(val) {
          FileReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileWriteStream = WriteStream;
      Object.defineProperty(fs3, "FileWriteStream", {
        get: function() {
          return FileWriteStream;
        },
        set: function(val) {
          FileWriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      function ReadStream(path2, options) {
        if (this instanceof ReadStream)
          return fs$ReadStream.apply(this, arguments), this;
        else
          return ReadStream.apply(Object.create(ReadStream.prototype), arguments);
      }
      function ReadStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            if (that.autoClose)
              that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
            that.read();
          }
        });
      }
      function WriteStream(path2, options) {
        if (this instanceof WriteStream)
          return fs$WriteStream.apply(this, arguments), this;
        else
          return WriteStream.apply(Object.create(WriteStream.prototype), arguments);
      }
      function WriteStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
          }
        });
      }
      function createReadStream(path2, options) {
        return new fs3.ReadStream(path2, options);
      }
      function createWriteStream(path2, options) {
        return new fs3.WriteStream(path2, options);
      }
      var fs$open = fs3.open;
      fs3.open = open;
      function open(path2, flags, mode, cb) {
        if (typeof mode === "function")
          cb = mode, mode = null;
        return go$open(path2, flags, mode, cb);
        function go$open(path3, flags2, mode2, cb2, startTime) {
          return fs$open(path3, flags2, mode2, function(err, fd) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$open, [path3, flags2, mode2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      return fs3;
    }
    function enqueue(elem) {
      debug("ENQUEUE", elem[0].name, elem[1]);
      fs2[gracefulQueue].push(elem);
      retry();
    }
    var retryTimer;
    function resetQueue() {
      var now2 = Date.now();
      for (var i = 0; i < fs2[gracefulQueue].length; ++i) {
        if (fs2[gracefulQueue][i].length > 2) {
          fs2[gracefulQueue][i][3] = now2;
          fs2[gracefulQueue][i][4] = now2;
        }
      }
      retry();
    }
    function retry() {
      clearTimeout(retryTimer);
      retryTimer = void 0;
      if (fs2[gracefulQueue].length === 0)
        return;
      var elem = fs2[gracefulQueue].shift();
      var fn = elem[0];
      var args = elem[1];
      var err = elem[2];
      var startTime = elem[3];
      var lastTime = elem[4];
      if (startTime === void 0) {
        debug("RETRY", fn.name, args);
        fn.apply(null, args);
      } else if (Date.now() - startTime >= 6e4) {
        debug("TIMEOUT", fn.name, args);
        var cb = args.pop();
        if (typeof cb === "function")
          cb.call(null, err);
      } else {
        var sinceAttempt = Date.now() - lastTime;
        var sinceStart = Math.max(lastTime - startTime, 1);
        var desiredDelay = Math.min(sinceStart * 1.2, 100);
        if (sinceAttempt >= desiredDelay) {
          debug("RETRY", fn.name, args);
          fn.apply(null, args.concat([startTime]));
        } else {
          fs2[gracefulQueue].push(elem);
        }
      }
      if (retryTimer === void 0) {
        retryTimer = setTimeout(retry, 0);
      }
    }
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry_operation.js
var require_retry_operation = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry_operation.js"(exports2, module2) {
    function RetryOperation(timeouts, options) {
      if (typeof options === "boolean") {
        options = { forever: options };
      }
      this._originalTimeouts = JSON.parse(JSON.stringify(timeouts));
      this._timeouts = timeouts;
      this._options = options || {};
      this._maxRetryTime = options && options.maxRetryTime || Infinity;
      this._fn = null;
      this._errors = [];
      this._attempts = 1;
      this._operationTimeout = null;
      this._operationTimeoutCb = null;
      this._timeout = null;
      this._operationStart = null;
      if (this._options.forever) {
        this._cachedTimeouts = this._timeouts.slice(0);
      }
    }
    module2.exports = RetryOperation;
    RetryOperation.prototype.reset = function() {
      this._attempts = 1;
      this._timeouts = this._originalTimeouts;
    };
    RetryOperation.prototype.stop = function() {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      this._timeouts = [];
      this._cachedTimeouts = null;
    };
    RetryOperation.prototype.retry = function(err) {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      if (!err) {
        return false;
      }
      var currentTime = (/* @__PURE__ */ new Date()).getTime();
      if (err && currentTime - this._operationStart >= this._maxRetryTime) {
        this._errors.unshift(new Error("RetryOperation timeout occurred"));
        return false;
      }
      this._errors.push(err);
      var timeout = this._timeouts.shift();
      if (timeout === void 0) {
        if (this._cachedTimeouts) {
          this._errors.splice(this._errors.length - 1, this._errors.length);
          this._timeouts = this._cachedTimeouts.slice(0);
          timeout = this._timeouts.shift();
        } else {
          return false;
        }
      }
      var self = this;
      var timer = setTimeout(function() {
        self._attempts++;
        if (self._operationTimeoutCb) {
          self._timeout = setTimeout(function() {
            self._operationTimeoutCb(self._attempts);
          }, self._operationTimeout);
          if (self._options.unref) {
            self._timeout.unref();
          }
        }
        self._fn(self._attempts);
      }, timeout);
      if (this._options.unref) {
        timer.unref();
      }
      return true;
    };
    RetryOperation.prototype.attempt = function(fn, timeoutOps) {
      this._fn = fn;
      if (timeoutOps) {
        if (timeoutOps.timeout) {
          this._operationTimeout = timeoutOps.timeout;
        }
        if (timeoutOps.cb) {
          this._operationTimeoutCb = timeoutOps.cb;
        }
      }
      var self = this;
      if (this._operationTimeoutCb) {
        this._timeout = setTimeout(function() {
          self._operationTimeoutCb();
        }, self._operationTimeout);
      }
      this._operationStart = (/* @__PURE__ */ new Date()).getTime();
      this._fn(this._attempts);
    };
    RetryOperation.prototype.try = function(fn) {
      console.log("Using RetryOperation.try() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = function(fn) {
      console.log("Using RetryOperation.start() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = RetryOperation.prototype.try;
    RetryOperation.prototype.errors = function() {
      return this._errors;
    };
    RetryOperation.prototype.attempts = function() {
      return this._attempts;
    };
    RetryOperation.prototype.mainError = function() {
      if (this._errors.length === 0) {
        return null;
      }
      var counts = {};
      var mainError = null;
      var mainErrorCount = 0;
      for (var i = 0; i < this._errors.length; i++) {
        var error = this._errors[i];
        var message = error.message;
        var count = (counts[message] || 0) + 1;
        counts[message] = count;
        if (count >= mainErrorCount) {
          mainError = error;
          mainErrorCount = count;
        }
      }
      return mainError;
    };
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry.js
var require_retry = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry.js"(exports2) {
    var RetryOperation = require_retry_operation();
    exports2.operation = function(options) {
      var timeouts = exports2.timeouts(options);
      return new RetryOperation(timeouts, {
        forever: options && options.forever,
        unref: options && options.unref,
        maxRetryTime: options && options.maxRetryTime
      });
    };
    exports2.timeouts = function(options) {
      if (options instanceof Array) {
        return [].concat(options);
      }
      var opts = {
        retries: 10,
        factor: 2,
        minTimeout: 1 * 1e3,
        maxTimeout: Infinity,
        randomize: false
      };
      for (var key in options) {
        opts[key] = options[key];
      }
      if (opts.minTimeout > opts.maxTimeout) {
        throw new Error("minTimeout is greater than maxTimeout");
      }
      var timeouts = [];
      for (var i = 0; i < opts.retries; i++) {
        timeouts.push(this.createTimeout(i, opts));
      }
      if (options && options.forever && !timeouts.length) {
        timeouts.push(this.createTimeout(i, opts));
      }
      timeouts.sort(function(a, b) {
        return a - b;
      });
      return timeouts;
    };
    exports2.createTimeout = function(attempt, opts) {
      var random = opts.randomize ? Math.random() + 1 : 1;
      var timeout = Math.round(random * opts.minTimeout * Math.pow(opts.factor, attempt));
      timeout = Math.min(timeout, opts.maxTimeout);
      return timeout;
    };
    exports2.wrap = function(obj, options, methods) {
      if (options instanceof Array) {
        methods = options;
        options = null;
      }
      if (!methods) {
        methods = [];
        for (var key in obj) {
          if (typeof obj[key] === "function") {
            methods.push(key);
          }
        }
      }
      for (var i = 0; i < methods.length; i++) {
        var method = methods[i];
        var original = obj[method];
        obj[method] = function retryWrapper(original2) {
          var op = exports2.operation(options);
          var args = Array.prototype.slice.call(arguments, 1);
          var callback = args.pop();
          args.push(function(err) {
            if (op.retry(err)) {
              return;
            }
            if (err) {
              arguments[0] = op.mainError();
            }
            callback.apply(this, arguments);
          });
          op.attempt(function() {
            original2.apply(obj, args);
          });
        }.bind(obj, original);
        obj[method].options = options;
      }
    };
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/index.js
var require_retry2 = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/index.js"(exports2, module2) {
    module2.exports = require_retry();
  }
});

// ../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/signals.js
var require_signals = __commonJS({
  "../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/signals.js"(exports2, module2) {
    module2.exports = [
      "SIGABRT",
      "SIGALRM",
      "SIGHUP",
      "SIGINT",
      "SIGTERM"
    ];
    if (process.platform !== "win32") {
      module2.exports.push(
        "SIGVTALRM",
        "SIGXCPU",
        "SIGXFSZ",
        "SIGUSR2",
        "SIGTRAP",
        "SIGSYS",
        "SIGQUIT",
        "SIGIOT"
        // should detect profiler and enable/disable accordingly.
        // see #21
        // 'SIGPROF'
      );
    }
    if (process.platform === "linux") {
      module2.exports.push(
        "SIGIO",
        "SIGPOLL",
        "SIGPWR",
        "SIGSTKFLT",
        "SIGUNUSED"
      );
    }
  }
});

// ../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/index.js
var require_signal_exit = __commonJS({
  "../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/index.js"(exports2, module2) {
    var process2 = global.process;
    var processOk = function(process3) {
      return process3 && typeof process3 === "object" && typeof process3.removeListener === "function" && typeof process3.emit === "function" && typeof process3.reallyExit === "function" && typeof process3.listeners === "function" && typeof process3.kill === "function" && typeof process3.pid === "number" && typeof process3.on === "function";
    };
    if (!processOk(process2)) {
      module2.exports = function() {
        return function() {
        };
      };
    } else {
      assert = require("assert");
      signals = require_signals();
      isWin = /^win/i.test(process2.platform);
      EE = require("events");
      if (typeof EE !== "function") {
        EE = EE.EventEmitter;
      }
      if (process2.__signal_exit_emitter__) {
        emitter = process2.__signal_exit_emitter__;
      } else {
        emitter = process2.__signal_exit_emitter__ = new EE();
        emitter.count = 0;
        emitter.emitted = {};
      }
      if (!emitter.infinite) {
        emitter.setMaxListeners(Infinity);
        emitter.infinite = true;
      }
      module2.exports = function(cb, opts) {
        if (!processOk(global.process)) {
          return function() {
          };
        }
        assert.equal(typeof cb, "function", "a callback must be provided for exit handler");
        if (loaded === false) {
          load2();
        }
        var ev = "exit";
        if (opts && opts.alwaysLast) {
          ev = "afterexit";
        }
        var remove = function() {
          emitter.removeListener(ev, cb);
          if (emitter.listeners("exit").length === 0 && emitter.listeners("afterexit").length === 0) {
            unload();
          }
        };
        emitter.on(ev, cb);
        return remove;
      };
      unload = function unload2() {
        if (!loaded || !processOk(global.process)) {
          return;
        }
        loaded = false;
        signals.forEach(function(sig) {
          try {
            process2.removeListener(sig, sigListeners[sig]);
          } catch (er) {
          }
        });
        process2.emit = originalProcessEmit;
        process2.reallyExit = originalProcessReallyExit;
        emitter.count -= 1;
      };
      module2.exports.unload = unload;
      emit = function emit2(event, code, signal) {
        if (emitter.emitted[event]) {
          return;
        }
        emitter.emitted[event] = true;
        emitter.emit(event, code, signal);
      };
      sigListeners = {};
      signals.forEach(function(sig) {
        sigListeners[sig] = function listener() {
          if (!processOk(global.process)) {
            return;
          }
          var listeners = process2.listeners(sig);
          if (listeners.length === emitter.count) {
            unload();
            emit("exit", null, sig);
            emit("afterexit", null, sig);
            if (isWin && sig === "SIGHUP") {
              sig = "SIGINT";
            }
            process2.kill(process2.pid, sig);
          }
        };
      });
      module2.exports.signals = function() {
        return signals;
      };
      loaded = false;
      load2 = function load3() {
        if (loaded || !processOk(global.process)) {
          return;
        }
        loaded = true;
        emitter.count += 1;
        signals = signals.filter(function(sig) {
          try {
            process2.on(sig, sigListeners[sig]);
            return true;
          } catch (er) {
            return false;
          }
        });
        process2.emit = processEmit;
        process2.reallyExit = processReallyExit;
      };
      module2.exports.load = load2;
      originalProcessReallyExit = process2.reallyExit;
      processReallyExit = function processReallyExit2(code) {
        if (!processOk(global.process)) {
          return;
        }
        process2.exitCode = code || /* istanbul ignore next */
        0;
        emit("exit", process2.exitCode, null);
        emit("afterexit", process2.exitCode, null);
        originalProcessReallyExit.call(process2, process2.exitCode);
      };
      originalProcessEmit = process2.emit;
      processEmit = function processEmit2(ev, arg) {
        if (ev === "exit" && processOk(global.process)) {
          if (arg !== void 0) {
            process2.exitCode = arg;
          }
          var ret = originalProcessEmit.apply(this, arguments);
          emit("exit", process2.exitCode, null);
          emit("afterexit", process2.exitCode, null);
          return ret;
        } else {
          return originalProcessEmit.apply(this, arguments);
        }
      };
    }
    var assert;
    var signals;
    var isWin;
    var EE;
    var emitter;
    var unload;
    var emit;
    var sigListeners;
    var loaded;
    var load2;
    var originalProcessReallyExit;
    var processReallyExit;
    var originalProcessEmit;
    var processEmit;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/mtime-precision.js
var require_mtime_precision = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/mtime-precision.js"(exports2, module2) {
    "use strict";
    var cacheSymbol = Symbol();
    function probe(file, fs2, callback) {
      const cachedPrecision = fs2[cacheSymbol];
      if (cachedPrecision) {
        return fs2.stat(file, (err, stat) => {
          if (err) {
            return callback(err);
          }
          callback(null, stat.mtime, cachedPrecision);
        });
      }
      const mtime = new Date(Math.ceil(Date.now() / 1e3) * 1e3 + 5);
      fs2.utimes(file, mtime, mtime, (err) => {
        if (err) {
          return callback(err);
        }
        fs2.stat(file, (err2, stat) => {
          if (err2) {
            return callback(err2);
          }
          const precision = stat.mtime.getTime() % 1e3 === 0 ? "s" : "ms";
          Object.defineProperty(fs2, cacheSymbol, { value: precision });
          callback(null, stat.mtime, precision);
        });
      });
    }
    function getMtime(precision) {
      let now2 = Date.now();
      if (precision === "s") {
        now2 = Math.ceil(now2 / 1e3) * 1e3;
      }
      return new Date(now2);
    }
    module2.exports.probe = probe;
    module2.exports.getMtime = getMtime;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/lockfile.js
var require_lockfile = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/lockfile.js"(exports2, module2) {
    "use strict";
    var path2 = require("path");
    var fs2 = require_graceful_fs();
    var retry = require_retry2();
    var onExit = require_signal_exit();
    var mtimePrecision = require_mtime_precision();
    var locks = {};
    function getLockFile(file, options) {
      return options.lockfilePath || `${file}.lock`;
    }
    function resolveCanonicalPath(file, options, callback) {
      if (!options.realpath) {
        return callback(null, path2.resolve(file));
      }
      options.fs.realpath(file, callback);
    }
    function acquireLock(file, options, callback) {
      const lockfilePath = getLockFile(file, options);
      options.fs.mkdir(lockfilePath, (err) => {
        if (!err) {
          return mtimePrecision.probe(lockfilePath, options.fs, (err2, mtime, mtimePrecision2) => {
            if (err2) {
              options.fs.rmdir(lockfilePath, () => {
              });
              return callback(err2);
            }
            callback(null, mtime, mtimePrecision2);
          });
        }
        if (err.code !== "EEXIST") {
          return callback(err);
        }
        if (options.stale <= 0) {
          return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
        }
        options.fs.stat(lockfilePath, (err2, stat) => {
          if (err2) {
            if (err2.code === "ENOENT") {
              return acquireLock(file, { ...options, stale: 0 }, callback);
            }
            return callback(err2);
          }
          if (!isLockStale(stat, options)) {
            return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
          }
          removeLock(file, options, (err3) => {
            if (err3) {
              return callback(err3);
            }
            acquireLock(file, { ...options, stale: 0 }, callback);
          });
        });
      });
    }
    function isLockStale(stat, options) {
      return stat.mtime.getTime() < Date.now() - options.stale;
    }
    function removeLock(file, options, callback) {
      options.fs.rmdir(getLockFile(file, options), (err) => {
        if (err && err.code !== "ENOENT") {
          return callback(err);
        }
        callback();
      });
    }
    function updateLock(file, options) {
      const lock2 = locks[file];
      if (lock2.updateTimeout) {
        return;
      }
      lock2.updateDelay = lock2.updateDelay || options.update;
      lock2.updateTimeout = setTimeout(() => {
        lock2.updateTimeout = null;
        options.fs.stat(lock2.lockfilePath, (err, stat) => {
          const isOverThreshold = lock2.lastUpdate + options.stale < Date.now();
          if (err) {
            if (err.code === "ENOENT" || isOverThreshold) {
              return setLockAsCompromised(file, lock2, Object.assign(err, { code: "ECOMPROMISED" }));
            }
            lock2.updateDelay = 1e3;
            return updateLock(file, options);
          }
          const isMtimeOurs = lock2.mtime.getTime() === stat.mtime.getTime();
          if (!isMtimeOurs) {
            return setLockAsCompromised(
              file,
              lock2,
              Object.assign(
                new Error("Unable to update lock within the stale threshold"),
                { code: "ECOMPROMISED" }
              )
            );
          }
          const mtime = mtimePrecision.getMtime(lock2.mtimePrecision);
          options.fs.utimes(lock2.lockfilePath, mtime, mtime, (err2) => {
            const isOverThreshold2 = lock2.lastUpdate + options.stale < Date.now();
            if (lock2.released) {
              return;
            }
            if (err2) {
              if (err2.code === "ENOENT" || isOverThreshold2) {
                return setLockAsCompromised(file, lock2, Object.assign(err2, { code: "ECOMPROMISED" }));
              }
              lock2.updateDelay = 1e3;
              return updateLock(file, options);
            }
            lock2.mtime = mtime;
            lock2.lastUpdate = Date.now();
            lock2.updateDelay = null;
            updateLock(file, options);
          });
        });
      }, lock2.updateDelay);
      if (lock2.updateTimeout.unref) {
        lock2.updateTimeout.unref();
      }
    }
    function setLockAsCompromised(file, lock2, err) {
      lock2.released = true;
      if (lock2.updateTimeout) {
        clearTimeout(lock2.updateTimeout);
      }
      if (locks[file] === lock2) {
        delete locks[file];
      }
      lock2.options.onCompromised(err);
    }
    function lock(file, options, callback) {
      options = {
        stale: 1e4,
        update: null,
        realpath: true,
        retries: 0,
        fs: fs2,
        onCompromised: (err) => {
          throw err;
        },
        ...options
      };
      options.retries = options.retries || 0;
      options.retries = typeof options.retries === "number" ? { retries: options.retries } : options.retries;
      options.stale = Math.max(options.stale || 0, 2e3);
      options.update = options.update == null ? options.stale / 2 : options.update || 0;
      options.update = Math.max(Math.min(options.update, options.stale / 2), 1e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const operation = retry.operation(options.retries);
        operation.attempt(() => {
          acquireLock(file2, options, (err2, mtime, mtimePrecision2) => {
            if (operation.retry(err2)) {
              return;
            }
            if (err2) {
              return callback(operation.mainError());
            }
            const lock2 = locks[file2] = {
              lockfilePath: getLockFile(file2, options),
              mtime,
              mtimePrecision: mtimePrecision2,
              options,
              lastUpdate: Date.now()
            };
            updateLock(file2, options);
            callback(null, (releasedCallback) => {
              if (lock2.released) {
                return releasedCallback && releasedCallback(Object.assign(new Error("Lock is already released"), { code: "ERELEASED" }));
              }
              unlock(file2, { ...options, realpath: false }, releasedCallback);
            });
          });
        });
      });
    }
    function unlock(file, options, callback) {
      options = {
        fs: fs2,
        realpath: true,
        ...options
      };
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const lock2 = locks[file2];
        if (!lock2) {
          return callback(Object.assign(new Error("Lock is not acquired/owned by you"), { code: "ENOTACQUIRED" }));
        }
        lock2.updateTimeout && clearTimeout(lock2.updateTimeout);
        lock2.released = true;
        delete locks[file2];
        removeLock(file2, options, callback);
      });
    }
    function check(file, options, callback) {
      options = {
        stale: 1e4,
        realpath: true,
        fs: fs2,
        ...options
      };
      options.stale = Math.max(options.stale || 0, 2e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        options.fs.stat(getLockFile(file2, options), (err2, stat) => {
          if (err2) {
            return err2.code === "ENOENT" ? callback(null, false) : callback(err2);
          }
          return callback(null, !isLockStale(stat, options));
        });
      });
    }
    function getLocks() {
      return locks;
    }
    onExit(() => {
      for (const file in locks) {
        const options = locks[file].options;
        try {
          options.fs.rmdirSync(getLockFile(file, options));
        } catch (e) {
        }
      }
    });
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.check = check;
    module2.exports.getLocks = getLocks;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/adapter.js
var require_adapter = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/adapter.js"(exports2, module2) {
    "use strict";
    var fs2 = require_graceful_fs();
    function createSyncFs(fs3) {
      const methods = ["mkdir", "realpath", "stat", "rmdir", "utimes"];
      const newFs = { ...fs3 };
      methods.forEach((method) => {
        newFs[method] = (...args) => {
          const callback = args.pop();
          let ret;
          try {
            ret = fs3[`${method}Sync`](...args);
          } catch (err) {
            return callback(err);
          }
          callback(null, ret);
        };
      });
      return newFs;
    }
    function toPromise(method) {
      return (...args) => new Promise((resolve4, reject) => {
        args.push((err, result) => {
          if (err) {
            reject(err);
          } else {
            resolve4(result);
          }
        });
        method(...args);
      });
    }
    function toSync(method) {
      return (...args) => {
        let err;
        let result;
        args.push((_err, _result) => {
          err = _err;
          result = _result;
        });
        method(...args);
        if (err) {
          throw err;
        }
        return result;
      };
    }
    function toSyncOptions(options) {
      options = { ...options };
      options.fs = createSyncFs(options.fs || fs2);
      if (typeof options.retries === "number" && options.retries > 0 || options.retries && typeof options.retries.retries === "number" && options.retries.retries > 0) {
        throw Object.assign(new Error("Cannot use retries with the sync api"), { code: "ESYNC" });
      }
      return options;
    }
    module2.exports = {
      toPromise,
      toSync,
      toSyncOptions
    };
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/index.js
var require_proper_lockfile = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/index.js"(exports2, module2) {
    "use strict";
    var lockfile = require_lockfile();
    var { toPromise, toSync, toSyncOptions } = require_adapter();
    async function lock(file, options) {
      const release = await toPromise(lockfile.lock)(file, options);
      return toPromise(release);
    }
    function lockSync(file, options) {
      const release = toSync(lockfile.lock)(file, toSyncOptions(options));
      return toSync(release);
    }
    function unlock(file, options) {
      return toPromise(lockfile.unlock)(file, options);
    }
    function unlockSync(file, options) {
      return toSync(lockfile.unlock)(file, toSyncOptions(options));
    }
    function check(file, options) {
      return toPromise(lockfile.check)(file, options);
    }
    function checkSync(file, options) {
      return toSync(lockfile.check)(file, toSyncOptions(options));
    }
    module2.exports = lock;
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.lockSync = lockSync;
    module2.exports.unlockSync = unlockSync;
    module2.exports.check = check;
    module2.exports.checkSync = checkSync;
  }
});

// dist/hooks/lib/single-flight-lock.js
function lockFragment(id) {
  return id.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 80);
}
async function withSingleFlightLock(lockPath, opts, fn) {
  let release = null;
  try {
    const dir = (0, import_node_path.dirname)(lockPath);
    if (!(0, import_node_fs.existsSync)(dir))
      (0, import_node_fs.mkdirSync)(dir, { recursive: true, mode: 448 });
    if (!(0, import_node_fs.existsSync)(lockPath))
      (0, import_node_fs.writeFileSync)(lockPath, "", { mode: 384 });
    const lockfile = await Promise.resolve().then(() => __toESM(require_proper_lockfile(), 1));
    release = await lockfile.default.lock(lockPath, {
      retries: {
        retries: 1e3,
        // bounded by maxRetryTime, not by count
        factor: 1.5,
        minTimeout: 25,
        maxTimeout: 400,
        randomize: true,
        maxRetryTime: opts.waitMs
      },
      stale: opts.staleMs
    });
  } catch {
    return { acquired: false };
  }
  try {
    return { acquired: true, value: await fn() };
  } finally {
    try {
      await release();
    } catch {
    }
  }
}
var import_node_fs, import_node_path;
var init_single_flight_lock = __esm({
  "dist/hooks/lib/single-flight-lock.js"() {
    "use strict";
    import_node_fs = require("node:fs");
    import_node_path = require("node:path");
  }
});

// dist/config-runtime.js
function sanitizeEnvToken(raw) {
  if (!raw)
    return "";
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "undefined")
    return "";
  return raw;
}
function getGramatrTokenFromEnv() {
  const current = sanitizeEnvToken(process.env.GRAMATR_TOKEN);
  if (current)
    return current;
  const legacy = sanitizeEnvToken(process.env.AIOS_MCP_TOKEN);
  if (legacy)
    return legacy;
  return null;
}
function getGramatrUrlFromEnv() {
  const url = process.env.GRAMATR_URL;
  return url && url.length > 0 ? url : null;
}
function getGramatrDirFromEnv() {
  const dir = process.env.GRAMATR_DIR;
  return dir && dir.length > 0 ? dir : null;
}
function getHomeDir() {
  const home = process.env.HOME;
  if (home && home.length > 0)
    return home;
  const userProfile = process.env.USERPROFILE;
  if (userProfile && userProfile.length > 0)
    return userProfile;
  return "";
}
function getSessionRegistryTtlDaysFromEnv(defaultDays) {
  const raw = process.env.GRAMATR_SESSION_REGISTRY_TTL_DAYS;
  if (!raw || raw.length === 0)
    return defaultDays;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : defaultDays;
}
function isKeyringFileOnlyFromEnv() {
  const raw = process.env.GRAMATR_KEYRING_FILE_ONLY;
  return raw === "1" || raw === "true";
}
function isRuntimeGitContextEnabledFromEnv() {
  return process.env.GRAMATR_RUNTIME_GIT_CONTEXT_ENABLED === "true";
}
function getClaudeModelFromEnv() {
  const anthropic = process.env.ANTHROPIC_MODEL;
  if (anthropic && anthropic.length > 0)
    return anthropic;
  const claude = process.env.CLAUDE_MODEL;
  if (claude && claude.length > 0)
    return claude;
  return null;
}
var init_config_runtime = __esm({
  "dist/config-runtime.js"() {
    "use strict";
  }
});

// dist/hooks/lib/mint-credential-store.js
function currentPlatform() {
  return platformImpl ?? process.platform;
}
function scopedKeyringService(projectId) {
  return `${KEYRING_SERVICE}:${projectId}`;
}
function scopedFileBackendName(projectId) {
  return `${FILE_BACKEND_NAME}-${projectId}`;
}
function normalizeMintCredentialBlock(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, device_id } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof device_id === "string" && device_id.length > 0) {
    return { token, expires_at, device_id };
  }
  return null;
}
function persistBootstrapMintCredential(block, projectId) {
  const record = normalizeMintCredentialBlock(block);
  if (!record)
    return false;
  writeMintCredential(record, projectId);
  return true;
}
function getFileBackendPath(projectId) {
  return (0, import_node_path2.join)(getHomeDir(), ".gramatr", scopedFileBackendName(projectId));
}
function fileBackendForced() {
  return isKeyringFileOnlyFromEnv();
}
function runKeyringCmd(cmd, args, input) {
  try {
    const res = spawnImpl(cmd, args, {
      timeout: KEYRING_CMD_TIMEOUT_MS,
      encoding: "utf8",
      input,
      // Never inherit stdio — keep secret bytes off the terminal.
      stdio: ["pipe", "pipe", "pipe"]
    });
    if (!res || res.error || res.status !== 0)
      return null;
    return { stdout: res.stdout ?? "" };
  } catch {
    return null;
  }
}
function macosWrite(secret, service) {
  const res = runKeyringCmd("security", [
    "add-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service,
    "-U",
    "-w",
    secret
  ]);
  return res !== null;
}
function macosRead(service) {
  const res = runKeyringCmd("security", [
    "find-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service,
    "-w"
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function macosDelete(service) {
  runKeyringCmd("security", [
    "delete-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service
  ]);
}
function secretToolWrite(secret, service) {
  const res = runKeyringCmd("secret-tool", ["store", "--label", service, "service", service, "account", KEYRING_ACCOUNT], secret);
  return res !== null;
}
function secretToolRead(service) {
  const res = runKeyringCmd("secret-tool", [
    "lookup",
    "service",
    service,
    "account",
    KEYRING_ACCOUNT
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function secretToolDelete(service) {
  runKeyringCmd("secret-tool", [
    "clear",
    "service",
    service,
    "account",
    KEYRING_ACCOUNT
  ]);
}
function windowsWrite(secret, service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  const res = runKeyringCmd("cmdkey", [
    `/generic:${target}`,
    `/user:${KEYRING_ACCOUNT}`,
    `/pass:${secret}`
  ]);
  return res !== null;
}
function windowsRead(service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  const script = `$ErrorActionPreference='SilentlyContinue';[void][Windows.Security.Credentials.PasswordVault,Windows.Security.Credentials,ContentType=WindowsRuntime];try{$v=New-Object Windows.Security.Credentials.PasswordVault;$c=$v.Retrieve('${target}','${KEYRING_ACCOUNT}');$c.RetrievePassword();$c.Password}catch{''}`;
  const res = runKeyringCmd("powershell", ["-NoProfile", "-Command", script]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function windowsDelete(service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  runKeyringCmd("cmdkey", [`/delete:${target}`]);
}
function fileWrite(record, dest) {
  try {
    const dir = (0, import_node_path2.join)(getHomeDir(), ".gramatr");
    if (!(0, import_node_fs2.existsSync)(dir))
      (0, import_node_fs2.mkdirSync)(dir, { recursive: true, mode: 448 });
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs2.writeFileSync)(tmp, record, { encoding: "utf8", mode: 384 });
    (0, import_node_fs2.renameSync)(tmp, dest);
    try {
      (0, import_node_fs2.chmodSync)(dest, 384);
    } catch {
    }
    return true;
  } catch {
    return false;
  }
}
function fileRead(dest) {
  try {
    if (!(0, import_node_fs2.existsSync)(dest))
      return null;
    const raw = (0, import_node_fs2.readFileSync)(dest, "utf8").trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}
function fileDelete(dest) {
  try {
    (0, import_node_fs2.rmSync)(dest, { force: true });
  } catch {
  }
}
function nativeBackend() {
  if (fileBackendForced())
    return "file";
  switch (currentPlatform()) {
    case "darwin":
      return "macos";
    case "win32":
      return "windows";
    case "linux":
      return "secret-tool";
    default:
      return "file";
  }
}
function writeMintCredentialCore(record, service, filePath) {
  const payload = JSON.stringify(record);
  const backend = nativeBackend();
  if (backend === "macos" && macosWrite(payload, service))
    return "macos";
  if (backend === "secret-tool" && secretToolWrite(payload, service))
    return "secret-tool";
  if (backend === "windows" && windowsWrite(payload, service))
    return "windows";
  return fileWrite(payload, filePath) ? "file" : "none";
}
function readMintCredentialCore(service, filePath) {
  const backend = nativeBackend();
  let raw = null;
  if (backend === "macos")
    raw = macosRead(service);
  else if (backend === "secret-tool")
    raw = secretToolRead(service);
  else if (backend === "windows")
    raw = windowsRead(service);
  if (!raw)
    raw = fileRead(filePath);
  if (!raw)
    return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.token === "string" && parsed.token.length > 0 && typeof parsed.expires_at === "string" && parsed.expires_at.length > 0 && typeof parsed.device_id === "string" && parsed.device_id.length > 0) {
      return { token: parsed.token, expires_at: parsed.expires_at, device_id: parsed.device_id };
    }
    return null;
  } catch {
    return null;
  }
}
function deleteMintCredentialCore(service, filePath) {
  try {
    macosDelete(service);
  } catch {
  }
  try {
    secretToolDelete(service);
  } catch {
  }
  try {
    windowsDelete(service);
  } catch {
  }
  fileDelete(filePath);
}
function writeMintCredential(record, projectId) {
  return writeMintCredentialCore(record, scopedKeyringService(projectId), getFileBackendPath(projectId));
}
function readMintCredential(projectId) {
  return readMintCredentialCore(scopedKeyringService(projectId), getFileBackendPath(projectId));
}
function deleteMintCredential(projectId) {
  deleteMintCredentialCore(scopedKeyringService(projectId), getFileBackendPath(projectId));
}
function isMintCredentialUsable(record, now2 = Date.now()) {
  if (!record)
    return false;
  const exp = Date.parse(record.expires_at);
  if (Number.isNaN(exp))
    return false;
  return exp - 6e4 > now2;
}
var import_node_child_process, import_node_fs2, import_node_path2, spawnImpl, platformImpl, KEYRING_SERVICE, KEYRING_ACCOUNT, FILE_BACKEND_NAME, KEYRING_CMD_TIMEOUT_MS;
var init_mint_credential_store = __esm({
  "dist/hooks/lib/mint-credential-store.js"() {
    "use strict";
    import_node_child_process = require("node:child_process");
    import_node_fs2 = require("node:fs");
    import_node_path2 = require("node:path");
    init_config_runtime();
    spawnImpl = import_node_child_process.spawnSync;
    platformImpl = null;
    KEYRING_SERVICE = "gramatr-mint-credential";
    KEYRING_ACCOUNT = "gramatr";
    FILE_BACKEND_NAME = ".mint-credential";
    KEYRING_CMD_TIMEOUT_MS = 3e3;
  }
});

// dist/hooks/lib/project-state.js
function findProjectRoot(startDir = process.cwd()) {
  let dir = startDir;
  for (; ; ) {
    if ((0, import_node_fs3.existsSync)((0, import_node_path3.join)(dir, GRAMATR_DIR)))
      return dir;
    const parent = (0, import_node_path3.dirname)(dir);
    if (parent === dir)
      return startDir;
    dir = parent;
  }
}
function canonicalizeProjectRoot(dir) {
  const gitEnv = { ...process.env };
  for (const key of [
    "GIT_DIR",
    "GIT_WORK_TREE",
    "GIT_COMMON_DIR",
    "GIT_INDEX_FILE",
    "GIT_OBJECT_DIRECTORY",
    "GIT_ALTERNATE_OBJECT_DIRECTORIES",
    "GIT_CEILING_DIRECTORIES"
  ]) {
    delete gitEnv[key];
  }
  const git = (args) => {
    try {
      return (0, import_node_child_process2.execFileSync)("git", args, {
        cwd: dir,
        env: gitEnv,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      }).trim();
    } catch {
      return null;
    }
  };
  const gitDir = git(["rev-parse", "--git-dir"]);
  const commonDir = git(["rev-parse", "--git-common-dir"]);
  if (!gitDir || !commonDir)
    return dir;
  const abs = (p) => p.startsWith("/") ? p : (0, import_node_path3.join)(dir, p);
  const absGitDir = abs(gitDir);
  const absCommonDir = abs(commonDir);
  if (absGitDir === absCommonDir)
    return dir;
  const mainRoot = (0, import_node_path3.dirname)(absCommonDir);
  if ((0, import_node_fs3.existsSync)((0, import_node_path3.join)(mainRoot, GRAMATR_DIR)))
    return mainRoot;
  return dir;
}
function resolveProjectDir(opts = {}) {
  const winner = (() => {
    if (opts.cwd && opts.cwd.length > 0)
      return opts.cwd;
    if (opts.clientType) {
      const envName = CLIENT_PROJECT_DIR_ENV[opts.clientType];
      if (envName) {
        const value = process.env[envName];
        if (value && value.length > 0)
          return value;
      }
    }
    return findProjectRoot();
  })();
  return opts.canonicalizeWorktree ? canonicalizeProjectRoot(winner) : winner;
}
function getStatePaths(projectDir) {
  const dir = (0, import_node_path3.join)(projectDir, GRAMATR_DIR);
  return {
    core: (0, import_node_path3.join)(dir, CORE_FILE),
    runtime: (0, import_node_path3.join)(dir, RUNTIME_FILE)
  };
}
function readJson(filePath) {
  try {
    if (!(0, import_node_fs3.existsSync)(filePath))
      return null;
    return JSON.parse((0, import_node_fs3.readFileSync)(filePath, "utf8"));
  } catch {
    return null;
  }
}
function migrateCore(core) {
  if (!core.schema_version || core.schema_version < SCHEMA_VERSION) {
    return { ...core, schema_version: SCHEMA_VERSION };
  }
  return core;
}
function isNewShapeCore(raw) {
  return raw !== null && typeof raw.schema_version === "number" && raw.project !== void 0 && typeof raw.project.project_id === "string";
}
function legacyCoreIdentity(projectDir) {
  const dir = (0, import_node_path3.join)(projectDir, GRAMATR_DIR);
  const legacyProject = readJson((0, import_node_path3.join)(dir, "project.json"));
  const legacySettings = readJson((0, import_node_path3.join)(dir, "settings.json"));
  const legacyGit = readJson((0, import_node_path3.join)(dir, "git-context.json"));
  const project_id = legacyProject?.project_id ?? legacySettings?.project_id ?? "";
  if (!project_id)
    return null;
  const project = {
    project_id,
    slug: legacyProject?.slug ?? legacySettings?.project_name ?? ""
  };
  if (legacySettings?.project_entity_id) {
    project.project_entity_id = legacySettings.project_entity_id;
  }
  if (legacySettings?.project_name) {
    project.display_name = legacySettings.project_name;
  }
  if (legacySettings?.previously_known_as && legacySettings.previously_known_as.length > 0) {
    project.previously_known_as = legacySettings.previously_known_as;
  }
  const git_remote = legacyProject?.git_remote ?? legacyGit?.git_remote ?? legacyGit?.remote_url ?? void 0;
  const drift = git_remote ? { git_remote } : {};
  return { project, drift };
}
function legacyActiveSession(projectDir) {
  const legacySession = readJson((0, import_node_path3.join)(projectDir, GRAMATR_DIR, "session.json"));
  if (!legacySession?.session_id)
    return void 0;
  const active = { session_id: legacySession.session_id };
  if (legacySession.client_session_id)
    active.client_session_id = legacySession.client_session_id;
  if (legacySession.interaction_id)
    active.interaction_id = legacySession.interaction_id;
  if (legacySession.client_type)
    active.client_type = legacySession.client_type;
  if (legacySession.written_at)
    active.written_at = legacySession.written_at;
  return active;
}
function synthesizeFromLegacy(projectDir) {
  const identity = legacyCoreIdentity(projectDir);
  if (!identity)
    return null;
  const state = {
    schema_version: SCHEMA_VERSION,
    project: identity.project,
    drift: identity.drift,
    recent_sessions: []
  };
  const active = legacyActiveSession(projectDir);
  if (active)
    state.active_session = active;
  return state;
}
function readProjectState(projectDir) {
  const paths2 = getStatePaths(projectDir);
  const rawCore = readJson(paths2.core);
  const runtime = readJson(paths2.runtime) ?? {};
  if (isNewShapeCore(rawCore)) {
    const core = migrateCore(rawCore);
    return {
      schema_version: core.schema_version,
      project: core.project,
      drift: core.drift ?? {},
      active_session: runtime.active_session,
      recent_sessions: runtime.recent_sessions ?? [],
      statusline_cache: runtime.statusline_cache
    };
  }
  const legacy = synthesizeFromLegacy(projectDir);
  if (!legacy)
    return null;
  return {
    ...legacy,
    active_session: runtime.active_session ?? legacy.active_session,
    recent_sessions: runtime.recent_sessions ?? legacy.recent_sessions,
    statusline_cache: runtime.statusline_cache ?? legacy.statusline_cache
  };
}
function readRuntime(projectDir) {
  return readJson(getStatePaths(projectDir).runtime) ?? {};
}
function activeSessionKeyFileName(clientSessionId, ext = "json") {
  const safe = clientSessionId.replace(/[^A-Za-z0-9._-]/g, "");
  if (!safe || safe === "." || safe === "..")
    return null;
  return `${safe}.${ext}`;
}
function readGitContext(projectDir) {
  return readRuntime(projectDir).git_context ?? null;
}
var import_node_child_process2, import_node_fs3, import_node_path3, GRAMATR_DIR, CLIENT_PROJECT_DIR_ENV, CORE_FILE, RUNTIME_FILE, SCHEMA_VERSION;
var init_project_state = __esm({
  "dist/hooks/lib/project-state.js"() {
    "use strict";
    import_node_child_process2 = require("node:child_process");
    import_node_fs3 = require("node:fs");
    import_node_path3 = require("node:path");
    GRAMATR_DIR = ".gramatr";
    CLIENT_PROJECT_DIR_ENV = {
      // gramatr-allow: c1
      "claude-code": "CLAUDE_PROJECT_DIR",
      // TODO(#3289): confirm Cursor's project-dir env var name when wiring the
      // Cursor client. Placeholder constant — not yet read by any live client.
      cursor: "CURSOR_PROJECT_DIR",
      // TODO(#3289): confirm Windsurf's project-dir env var name.
      windsurf: "WINDSURF_PROJECT_DIR",
      // TODO(#3289): confirm Codex's project-dir env var name.
      codex: "CODEX_PROJECT_DIR"
    };
    CORE_FILE = "project.json";
    RUNTIME_FILE = "runtime.json";
    SCHEMA_VERSION = 1;
  }
});

// dist/hooks/lib/device-key.js
function generateDeviceKeyPair() {
  const { privateKey, publicKey } = generateEd25519KeyPair();
  const publicJwk = toPublicJwk(publicKey);
  const thumbprint = jwkThumbprint(publicJwk);
  return { privateKey, publicKey, publicJwk, thumbprint };
}
function buildDeviceProof(keyPair, params) {
  return buildCompactEnvelope(keyPair.privateKey, keyPair.publicJwk, DEVICE_JWT_TYP, {
    nonce: params.nonce,
    iat: params.iat ?? Math.floor(Date.now() / 1e3),
    jti: params.jti ?? b64url((0, import_node_crypto2.randomBytes)(16)),
    ...params.backend ? { backend: params.backend } : {}
  });
}
var import_node_crypto2, DEVICE_JWT_TYP;
var init_device_key = __esm({
  "dist/hooks/lib/device-key.js"() {
    "use strict";
    init_dist();
    import_node_crypto2 = require("node:crypto");
    DEVICE_JWT_TYP = "device-key+jwt";
  }
});

// dist/hooks/lib/device-key-store.js
function currentPlatform2() {
  return platformImpl2 ?? process.platform;
}
function toBackendKind(backend) {
  return backend === "macos" || backend === "secret-tool" || backend === "windows" ? "keychain" : "file";
}
function runKeyringCmd2(cmd, args, input) {
  try {
    const res = spawnImpl2(cmd, args, {
      timeout: KEYRING_CMD_TIMEOUT_MS2,
      encoding: "utf8",
      input,
      // Never inherit stdio — keep secret bytes off the terminal.
      stdio: ["pipe", "pipe", "pipe"]
    });
    if (!res || res.error || res.status !== 0)
      return null;
    return { stdout: res.stdout ?? "" };
  } catch {
    return null;
  }
}
function macosWrite2(secret) {
  const res = runKeyringCmd2("security", [
    "add-generic-password",
    "-a",
    KEYRING_ACCOUNT2,
    "-s",
    KEYRING_SERVICE2,
    "-U",
    "-w",
    secret
  ]);
  return res !== null;
}
function macosRead2() {
  const res = runKeyringCmd2("security", [
    "find-generic-password",
    "-a",
    KEYRING_ACCOUNT2,
    "-s",
    KEYRING_SERVICE2,
    "-w"
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function secretToolWrite2(secret) {
  const res = runKeyringCmd2("secret-tool", ["store", "--label", KEYRING_SERVICE2, "service", KEYRING_SERVICE2, "account", KEYRING_ACCOUNT2], secret);
  return res !== null;
}
function secretToolRead2() {
  const res = runKeyringCmd2("secret-tool", [
    "lookup",
    "service",
    KEYRING_SERVICE2,
    "account",
    KEYRING_ACCOUNT2
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function windowsWrite2(secret) {
  const target = `${KEYRING_SERVICE2}:${KEYRING_ACCOUNT2}`;
  const res = runKeyringCmd2("cmdkey", [
    `/generic:${target}`,
    `/user:${KEYRING_ACCOUNT2}`,
    `/pass:${secret}`
  ]);
  return res !== null;
}
function windowsRead2() {
  const target = `${KEYRING_SERVICE2}:${KEYRING_ACCOUNT2}`;
  const script = `$ErrorActionPreference='SilentlyContinue';[void][Windows.Security.Credentials.PasswordVault,Windows.Security.Credentials,ContentType=WindowsRuntime];try{$v=New-Object Windows.Security.Credentials.PasswordVault;$c=$v.Retrieve('${target}','${KEYRING_ACCOUNT2}');$c.RetrievePassword();$c.Password}catch{''}`;
  const res = runKeyringCmd2("powershell", ["-NoProfile", "-Command", script]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function fileWrite2(record) {
  try {
    const dir = (0, import_node_path4.join)(getHomeDir(), ".gramatr");
    if (!(0, import_node_fs4.existsSync)(dir))
      (0, import_node_fs4.mkdirSync)(dir, { recursive: true, mode: 448 });
    const dest = getFileBackendPath2();
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs4.writeFileSync)(tmp, record, { encoding: "utf8", mode: 384 });
    (0, import_node_fs4.renameSync)(tmp, dest);
    try {
      (0, import_node_fs4.chmodSync)(dest, 384);
    } catch {
    }
    return true;
  } catch {
    return false;
  }
}
function fileRead2() {
  try {
    const dest = getFileBackendPath2();
    if (!(0, import_node_fs4.existsSync)(dest))
      return null;
    const raw = (0, import_node_fs4.readFileSync)(dest, "utf8").trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}
function getFileBackendPath2() {
  return (0, import_node_path4.join)(getHomeDir(), ".gramatr", FILE_BACKEND_NAME2);
}
function fileBackendForced2() {
  return isKeyringFileOnlyFromEnv();
}
function nativeBackend2() {
  if (fileBackendForced2())
    return "file";
  switch (currentPlatform2()) {
    case "darwin":
      return "macos";
    case "win32":
      return "windows";
    case "linux":
      return "secret-tool";
    default:
      return "file";
  }
}
function reconstructDeviceKeyPair(privateJwk) {
  const privateKey = (0, import_node_crypto3.createPrivateKey)({ key: privateJwk, format: "jwk" });
  const publicKey = (0, import_node_crypto3.createPublicKey)(privateKey);
  const publicJwk = toPublicJwk(publicKey);
  const thumbprint = jwkThumbprint(publicJwk);
  return { privateKey, publicKey, publicJwk, thumbprint };
}
function writeDeviceKey(keyPair) {
  const privateJwk = keyPair.privateKey.export({ format: "jwk" });
  const payload = JSON.stringify({ privateJwk });
  const backend = nativeBackend2();
  if (backend === "macos" && macosWrite2(payload))
    return "macos";
  if (backend === "secret-tool" && secretToolWrite2(payload))
    return "secret-tool";
  if (backend === "windows" && windowsWrite2(payload))
    return "windows";
  return fileWrite2(payload) ? "file" : "none";
}
function readDeviceKey() {
  const backend = nativeBackend2();
  let raw = null;
  let servedBy = "none";
  if (backend === "macos") {
    raw = macosRead2();
    if (raw)
      servedBy = "macos";
  } else if (backend === "secret-tool") {
    raw = secretToolRead2();
    if (raw)
      servedBy = "secret-tool";
  } else if (backend === "windows") {
    raw = windowsRead2();
    if (raw)
      servedBy = "windows";
  }
  if (!raw) {
    raw = fileRead2();
    if (raw)
      servedBy = "file";
  }
  if (!raw)
    return null;
  try {
    const parsed = JSON.parse(raw);
    const jwk = parsed.privateJwk;
    if (!jwk || jwk.kty !== "OKP" || jwk.crv !== "Ed25519" || typeof jwk.x !== "string" || jwk.x.length === 0 || typeof jwk.d !== "string" || jwk.d.length === 0) {
      return null;
    }
    return { keyPair: reconstructDeviceKeyPair(jwk), backend: toBackendKind(servedBy) };
  } catch {
    return null;
  }
}
function getOrCreateDeviceKeyPair() {
  const existing = readDeviceKey();
  if (existing)
    return existing;
  const keyPair = generateDeviceKeyPair();
  const backend = writeDeviceKey(keyPair);
  return { keyPair, backend: toBackendKind(backend) };
}
var import_node_child_process3, import_node_fs4, import_node_path4, import_node_crypto3, spawnImpl2, platformImpl2, KEYRING_SERVICE2, KEYRING_ACCOUNT2, FILE_BACKEND_NAME2, KEYRING_CMD_TIMEOUT_MS2;
var init_device_key_store = __esm({
  "dist/hooks/lib/device-key-store.js"() {
    "use strict";
    import_node_child_process3 = require("node:child_process");
    import_node_fs4 = require("node:fs");
    import_node_path4 = require("node:path");
    import_node_crypto3 = require("node:crypto");
    init_config_runtime();
    init_device_key();
    spawnImpl2 = import_node_child_process3.spawnSync;
    platformImpl2 = null;
    KEYRING_SERVICE2 = "gramatr-device-key";
    KEYRING_ACCOUNT2 = "gramatr";
    FILE_BACKEND_NAME2 = ".device-key";
    KEYRING_CMD_TIMEOUT_MS2 = 3e3;
  }
});

// dist/hooks/lib/mint-session-token.js
var mint_session_token_exports = {};
__export(mint_session_token_exports, {
  mintSessionRestTokenFromKeyring: () => mintSessionRestTokenFromKeyring
});
function buildMintDeviceProofHeader(url) {
  try {
    const { keyPair, backend } = getOrCreateDeviceKeyPair();
    return buildDeviceProof(keyPair, {
      nonce: url,
      backend: backend === "keychain" ? "keychain" : "file"
    });
  } catch {
    return void 0;
  }
}
function normalizeRotatedCredential(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, device_id } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof device_id === "string" && device_id.length > 0) {
    return { token, expires_at, device_id };
  }
  return null;
}
async function withMintLock(projectDir, fn) {
  const result = await withSingleFlightLock((0, import_node_path5.join)(projectDir, ".gramatr", MINT_LOCK_FILE), { staleMs: MINT_LOCK_STALE_MS, waitMs: MINT_LOCK_WAIT_MS }, fn);
  return result.acquired ? result.value : { status: "error" };
}
function resolveProjectIdForMint(projectDir) {
  try {
    return readProjectState(projectDir)?.project?.project_id ?? null;
  } catch {
    return null;
  }
}
async function mintSessionRestTokenFromKeyring(projectDir, baseUrl, fetchImpl = fetch, now2 = Date.now(), knownBadToken, clientSessionId) {
  const projectId = resolveProjectIdForMint(projectDir);
  if (!projectId) {
    return { status: "no_credential" };
  }
  if (!isMintCredentialUsable(readMintCredential(projectId), now2)) {
    return { status: "no_credential" };
  }
  return withMintLock(projectDir, async () => {
    const current = readSessionToken(projectDir, clientSessionId);
    if (isSessionTokenValid(current, now2) && (!knownBadToken || current?.token !== knownBadToken)) {
      return { status: "minted", file: current };
    }
    const record = readMintCredential(projectId);
    if (!isMintCredentialUsable(record, now2) || !record) {
      return { status: "no_credential" };
    }
    const trimmed = baseUrl.replace(/\/+$/, "");
    if (!trimmed)
      return { status: "no_credential" };
    const url = `${apiV1Base(trimmed)}/session/token/mint`;
    const deviceProof = buildMintDeviceProofHeader(url);
    let res;
    try {
      res = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${record.token}`,
          ...deviceProof ? { "X-Gramatr-Device-Proof": deviceProof } : {}
        },
        signal: AbortSignal.timeout(MINT_TIMEOUT_MS)
      });
    } catch {
      return { status: "error" };
    }
    if (res.status === 401) {
      await deleteMintCredential(projectId);
      return { status: "denied" };
    }
    if (!res.ok) {
      try {
        const body2 = await res.json();
        const rotated2 = normalizeRotatedCredential(body2.mint_credential);
        if (rotated2)
          writeMintCredential(rotated2, projectId);
      } catch {
      }
      return { status: "error" };
    }
    let body;
    try {
      body = await res.json();
    } catch {
      return { status: "error" };
    }
    const wrote = persistBootstrapRestToken(projectDir, body.rest_token, clientSessionId);
    if (!wrote) {
      return { status: "error" };
    }
    const rotated = normalizeRotatedCredential(body.mint_credential);
    if (rotated)
      writeMintCredential(rotated, projectId);
    const file = readSessionToken(projectDir, clientSessionId);
    if (!file)
      return { status: "error" };
    return { status: "minted", file };
  });
}
var import_node_path5, MINT_TIMEOUT_MS, MINT_LOCK_FILE, MINT_LOCK_STALE_MS, MINT_LOCK_WAIT_MS;
var init_mint_session_token = __esm({
  "dist/hooks/lib/mint-session-token.js"() {
    "use strict";
    init_single_flight_lock();
    import_node_path5 = require("node:path");
    init_session_rest_token();
    init_mint_credential_store();
    init_project_state();
    init_device_key();
    init_device_key_store();
    MINT_TIMEOUT_MS = 3e3;
    MINT_LOCK_FILE = ".session-mint.lock";
    MINT_LOCK_STALE_MS = 1e4;
    MINT_LOCK_WAIT_MS = 6e3;
  }
});

// dist/hooks/lib/git-remote-parser.js
function parseGitRemote(url) {
  if (!url || typeof url !== "string")
    return null;
  const trimmed = url.trim();
  if (!trimmed)
    return null;
  const hasProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const scpMatch = !hasProtocol && trimmed.match(/^[^@]+@[^:]+:(.+?)(?:\.git)?\s*$/);
  if (scpMatch) {
    const path2 = scpMatch[1];
    return extractOwnerRepo(path2);
  }
  const protoMatch = trimmed.match(/^(?:https?|ssh|git):\/\//);
  if (protoMatch) {
    try {
      let normalized = trimmed;
      const sshPortMatch = normalized.match(/^ssh:\/\/([^/]+):(\d+)\/(.+)$/);
      if (sshPortMatch) {
        normalized = `ssh://${sshPortMatch[1]}/${sshPortMatch[3]}`;
      }
      const parsed = new URL(normalized);
      let pathname = parsed.pathname;
      if (pathname.startsWith("/")) {
        pathname = pathname.slice(1);
      }
      if (pathname.endsWith(".git")) {
        pathname = pathname.slice(0, -4);
      }
      if (pathname.endsWith("/")) {
        pathname = pathname.slice(0, -1);
      }
      return extractOwnerRepo(pathname);
    } catch {
      return null;
    }
  }
  return null;
}
function extractOwnerRepo(path2) {
  if (!path2)
    return null;
  const slashIndex = path2.indexOf("/");
  if (slashIndex < 1)
    return null;
  const segments = path2.split("/");
  if (segments.some((s) => !s))
    return null;
  return path2;
}
var init_git_remote_parser = __esm({
  "dist/hooks/lib/git-remote-parser.js"() {
    "use strict";
  }
});

// dist/hooks/lib/git-config-reader.js
function readGitRemoteFromConfigSync(cwd) {
  const gitPath = path.join(cwd, ".git");
  if (!(0, import_fs.existsSync)(gitPath))
    return null;
  let configPath2 = path.join(gitPath, "config");
  if (!(0, import_fs.existsSync)(configPath2)) {
    let ptrRaw;
    try {
      ptrRaw = (0, import_fs.readFileSync)(gitPath, "utf8");
    } catch {
      return null;
    }
    const ptr = ptrRaw.match(/gitdir:\s*(.+)/)?.[1]?.trim();
    if (!ptr)
      return null;
    const resolved = path.isAbsolute(ptr) ? ptr : path.resolve(cwd, ptr);
    configPath2 = path.join(resolved, "config");
  }
  let cfg;
  try {
    cfg = (0, import_fs.readFileSync)(configPath2, "utf8");
  } catch {
    return null;
  }
  const origin = cfg.match(/\[remote\s+"origin"\][^[]*?url\s*=\s*(.+)/)?.[1]?.trim();
  if (origin)
    return origin;
  const any = cfg.match(/\[remote\s+"[^"]+"\][^[]*?url\s*=\s*(.+)/)?.[1]?.trim();
  return any ?? null;
}
var import_fs, path;
var init_git_config_reader = __esm({
  "dist/hooks/lib/git-config-reader.js"() {
    "use strict";
    import_fs = require("fs");
    path = __toESM(require("path"), 1);
  }
});

// dist/hooks/generated/hook-timeouts.js
var HOOK_INPUT_READ_TIMEOUT_MS, HEALTH_CHECK_TIMEOUT_MS;
var init_hook_timeouts = __esm({
  "dist/hooks/generated/hook-timeouts.js"() {
    "use strict";
    HOOK_INPUT_READ_TIMEOUT_MS = 500;
    HEALTH_CHECK_TIMEOUT_MS = 5e3;
  }
});

// dist/hooks/lib/gramatr-hook-utils.js
var gramatr_hook_utils_exports = {};
__export(gramatr_hook_utils_exports, {
  appendLine: () => appendLine,
  checkServerHealth: () => checkServerHealth,
  createDefaultConfig: () => createDefaultConfig,
  deriveProjectId: () => deriveProjectId,
  getCommitCountSince: () => getCommitCountSince,
  getCommitLogSince: () => getCommitLogSince,
  getCommitsSince: () => getCommitsSince,
  getConfigPath: () => getConfigPath,
  getFilesChanged: () => getFilesChanged,
  getGitContext: () => getGitContext,
  getGitStatusShort: () => getGitStatusShort,
  getRecentCommits: () => getRecentCommits,
  log: () => log,
  migrateConfig: () => migrateConfig,
  migrateSettingsJson: () => migrateSettingsJson,
  now: () => now,
  readGmtrConfig: () => readGmtrConfig,
  readHookInput: () => readHookInput,
  readJsonFile: () => readJsonFile,
  resolveAuthToken: () => resolveAuthToken,
  resolveMcpUrl: () => resolveMcpUrl,
  resolveUserId: () => resolveUserId,
  resolveUserName: () => resolveUserName,
  writeGmtrConfig: () => writeGmtrConfig,
  writeJsonFile: () => writeJsonFile
});
function log(msg) {
  process.stderr.write(msg + "\n");
}
function now() {
  return (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d{3}Z$/, "Z");
}
async function readHookInput() {
  const chunks = [];
  await new Promise((resolve4) => {
    const timeout = setTimeout(() => {
      process.stdin.destroy();
      resolve4();
    }, HOOK_INPUT_READ_TIMEOUT_MS);
    process.stdin.on("data", (chunk) => chunks.push(chunk));
    process.stdin.on("end", () => {
      clearTimeout(timeout);
      resolve4();
    });
    process.stdin.on("error", () => {
      clearTimeout(timeout);
      resolve4();
    });
    process.stdin.resume();
  });
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw.trim())
    return { session_id: "unknown" };
  return JSON.parse(raw);
}
function getGitContext() {
  try {
    const isGit = (0, import_child_process.execSync)("git rev-parse --is-inside-work-tree", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
    if (isGit !== "true")
      return null;
    const root = (0, import_child_process.execSync)("git rev-parse --show-toplevel", { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
    const remote = readGitRemoteFromConfigSync(root) ?? "no-remote";
    const branch = (0, import_child_process.execSync)("git rev-parse --abbrev-ref HEAD", { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
    const commit = (0, import_child_process.execSync)("git rev-parse --short HEAD", { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
    const projectName = (0, import_path.basename)(root);
    return { root, remote, branch, commit, projectName };
  } catch {
    return null;
  }
}
function deriveProjectId(gitRemote, fallbackName) {
  if (!gitRemote || gitRemote === "no-remote") {
    return fallbackName || "unknown";
  }
  const parsed = parseGitRemote(gitRemote);
  return parsed || fallbackName || "unknown";
}
function getConfigPath(rootDir) {
  return (0, import_path.join)(rootDir, ".gramatr", "settings.json");
}
function readGmtrConfig(rootDir) {
  try {
    const configPath2 = getConfigPath(rootDir);
    if (!(0, import_fs2.existsSync)(configPath2))
      return null;
    const raw = (0, import_fs2.readFileSync)(configPath2, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
function writeGmtrConfig(rootDir, config) {
  const configPath2 = getConfigPath(rootDir);
  const tmpPath = configPath2 + ".tmp";
  const dir = (0, import_path.join)(rootDir, ".gramatr");
  if (!(0, import_fs2.existsSync)(dir)) {
    (0, import_fs2.mkdirSync)(dir, { recursive: true, mode: 448 });
  }
  (0, import_fs2.writeFileSync)(tmpPath, JSON.stringify(config, null, 2) + "\n", { encoding: "utf8", mode: 384 });
  (0, import_fs2.renameSync)(tmpPath, configPath2);
  try {
    (0, import_fs2.chmodSync)(configPath2, 384);
  } catch {
  }
}
function migrateConfig(config, projectId) {
  const version = config.config_version || "0";
  if (version !== "0" && version !== "null") {
    config.project_id = projectId;
    return config;
  }
  log("  Migrating settings.json to v2.1...");
  const oldProjectId = config.project_id || config.project_name || "";
  const oldProjectName = config.project_name || "";
  const knownAs = new Set(config.previously_known_as || []);
  if (oldProjectId && oldProjectId !== projectId) {
    knownAs.add(oldProjectId);
  }
  if (oldProjectName && oldProjectName !== projectId && oldProjectName !== oldProjectId) {
    knownAs.add(oldProjectName);
  }
  config.config_version = "2.1";
  config.project_id = projectId;
  config.previously_known_as = Array.from(knownAs);
  config.migrated_at = now();
  log(`  Done migrating to v2.1 (project_id: ${projectId}, aliases: [${Array.from(knownAs).join(", ")}])`);
  return config;
}
function createDefaultConfig(options) {
  const ts = now();
  return {
    version: "2.0",
    config_version: "2.1",
    project_entity_id: null,
    project_id: options.projectId,
    project_name: options.projectName,
    previously_known_as: [],
    git_remote: options.gitRemote,
    related_entities: {
      databases: [],
      people: [],
      services: [],
      concepts: [],
      projects: []
    },
    metadata: {
      created: ts
    }
  };
}
function resolveAuthToken() {
  try {
    const configPath2 = (0, import_path.join)(HOME, ".gramatr.json");
    const config = JSON.parse((0, import_fs2.readFileSync)(configPath2, "utf8"));
    if (config.token)
      return config.token;
  } catch {
  }
  const envToken = getGramatrTokenFromEnv();
  if (envToken)
    return envToken;
  try {
    const gmtrDir = getGramatrDirFromEnv() || (0, import_path.join)(HOME, ".gramatr");
    const settingsPath = (0, import_path.join)(gmtrDir, "settings.json");
    const settings = JSON.parse((0, import_fs2.readFileSync)(settingsPath, "utf8"));
    if (settings.auth?.api_key && settings.auth.api_key !== "REPLACE_WITH_YOUR_API_KEY") {
      return settings.auth.api_key;
    }
  } catch {
  }
  return null;
}
function resolveUserId() {
  try {
    const configPath2 = (0, import_path.join)(HOME, ".gramatr.json");
    const config = JSON.parse((0, import_fs2.readFileSync)(configPath2, "utf8"));
    if (typeof config.user_id === "string" && config.user_id.length > 0)
      return config.user_id;
  } catch {
  }
  try {
    const gramatrDir = getGramatrDirFromEnv() || (0, import_path.join)(HOME, ".gramatr");
    const settings = JSON.parse((0, import_fs2.readFileSync)((0, import_path.join)(gramatrDir, "settings.json"), "utf8"));
    if (typeof settings?.auth?.user_id === "string" && settings.auth.user_id.length > 0)
      return settings.auth.user_id;
  } catch {
  }
  return null;
}
function resolveUserName() {
  try {
    const configPath2 = (0, import_path.join)(HOME, ".gramatr.json");
    const config = JSON.parse((0, import_fs2.readFileSync)(configPath2, "utf8"));
    if (typeof config.user?.name === "string" && config.user.name.length > 0) {
      return config.user.name;
    }
  } catch {
  }
  return void 0;
}
function migrateSettingsJson() {
  const gramatrDir = getGramatrDirFromEnv() || (0, import_path.join)(HOME, ".gramatr");
  const settingsPath = (0, import_path.join)(gramatrDir, "settings.json");
  if (!(0, import_fs2.existsSync)(settingsPath))
    return;
  let settings;
  try {
    settings = JSON.parse((0, import_fs2.readFileSync)(settingsPath, "utf8"));
  } catch {
    return;
  }
  const configPath2 = (0, import_path.join)(HOME, ".gramatr.json");
  let config = {};
  try {
    config = JSON.parse((0, import_fs2.readFileSync)(configPath2, "utf8"));
  } catch {
  }
  let changed = false;
  const token = settings?.auth?.api_key;
  if (token && token !== "REPLACE_WITH_YOUR_API_KEY" && !config.token) {
    config.token = token;
    changed = true;
  }
  const userId = settings?.auth?.user_id;
  if (userId && !config.user_id) {
    config.user_id = userId;
    changed = true;
  }
  const serverUrl = settings?.auth?.server_url;
  if (serverUrl && !config.server_url) {
    config.server_url = serverUrl;
    changed = true;
  }
  const autoCompact = settings?.auto_compact;
  if (autoCompact && !config.auto_compact) {
    config.auto_compact = autoCompact;
    changed = true;
  }
  const principalName = settings?.principal?.name;
  if (principalName && !config.user?.name) {
    if (!config.user)
      config.user = {};
    config.user.name = principalName;
    changed = true;
  }
  const principalTimezone = settings?.principal?.timezone;
  if (principalTimezone && !config.user?.timezone) {
    if (!config.user)
      config.user = {};
    config.user.timezone = principalTimezone;
    changed = true;
  }
  if (changed) {
    try {
      (0, import_fs2.writeFileSync)(configPath2, JSON.stringify(config, null, 2) + "\n");
    } catch {
      return;
    }
  }
  try {
    (0, import_fs2.unlinkSync)(settingsPath);
  } catch {
  }
}
function resolveMcpUrl() {
  try {
    const configPath2 = (0, import_path.join)(HOME, ".gramatr.json");
    const config = JSON.parse((0, import_fs2.readFileSync)(configPath2, "utf8"));
    if (config.server_url)
      return config.server_url;
  } catch {
  }
  try {
    const gmtrDir = getGramatrDirFromEnv() || (0, import_path.join)(HOME, ".gramatr");
    const settingsPath = (0, import_path.join)(gmtrDir, "settings.json");
    const settings = JSON.parse((0, import_fs2.readFileSync)(settingsPath, "utf8"));
    if (settings.auth?.server_url)
      return settings.auth.server_url;
  } catch {
  }
  const envUrl = getGramatrUrlFromEnv();
  if (envUrl)
    return envUrl;
  return "https://api.gramatr.com/mcp";
}
async function checkServerHealth(timeoutMs = HEALTH_CHECK_TIMEOUT_MS) {
  const mcpUrl = resolveMcpUrl();
  const baseUrl = mcpUrl.replace(/\/mcp$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl}/health`, {
      signal: controller.signal
    });
    if (response.ok) {
      const body = await response.text();
      return { healthy: true, detail: body };
    } else if (response.status === 404 || response.status === 405) {
      return { healthy: true, detail: "REACHABLE (no /health endpoint)" };
    } else {
      return { healthy: false, detail: `HTTP ${response.status}` };
    }
  } catch {
    return { healthy: false, detail: `Cannot reach ${baseUrl}` };
  } finally {
    clearTimeout(timeout);
  }
}
function readJsonFile(filePath) {
  try {
    if (!(0, import_fs2.existsSync)(filePath))
      return null;
    return JSON.parse((0, import_fs2.readFileSync)(filePath, "utf8"));
  } catch {
    return null;
  }
}
function writeJsonFile(filePath, data) {
  const dir = filePath.substring(0, filePath.lastIndexOf("/"));
  if (dir && !(0, import_fs2.existsSync)(dir)) {
    (0, import_fs2.mkdirSync)(dir, { recursive: true });
  }
  (0, import_fs2.writeFileSync)(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}
function appendLine(filePath, line) {
  const dir = filePath.substring(0, filePath.lastIndexOf("/"));
  if (dir && !(0, import_fs2.existsSync)(dir)) {
    (0, import_fs2.mkdirSync)(dir, { recursive: true });
  }
  (0, import_fs2.appendFileSync)(filePath, line + "\n", "utf8");
}
function getCommitCountSince(since) {
  try {
    const output = (0, import_child_process.execSync)(`git log --since="${since}" --oneline`, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
    if (!output)
      return 0;
    return output.split("\n").length;
  } catch {
    return 0;
  }
}
function getCommitLogSince(since, maxCount = 5) {
  try {
    const output = (0, import_child_process.execSync)(`git log --since="${since}" --pretty=format:"%h - %s (%ar)" -${maxCount}`, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
    if (!output)
      return [];
    return output.split("\n");
  } catch {
    return [];
  }
}
function getCommitsSince(since, maxCount = 5) {
  try {
    const output = (0, import_child_process.execSync)(`git log --since="${since}" --pretty=format:"%h %s" -${maxCount}`, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
    if (!output)
      return [];
    return output.split("\n");
  } catch {
    return [];
  }
}
function getGitStatusShort(maxLines = 10) {
  try {
    const output = (0, import_child_process.execSync)("git status --short", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
    if (!output)
      return [];
    return output.split("\n").slice(0, maxLines);
  } catch {
    return [];
  }
}
function getFilesChanged(fromRef, toRef = "HEAD", maxCount = 10) {
  try {
    const output = (0, import_child_process.execSync)(`git diff --name-only ${fromRef}..${toRef}`, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
    if (!output)
      return [];
    return output.split("\n").slice(0, maxCount);
  } catch {
    return [];
  }
}
function getRecentCommits(count = 3) {
  try {
    const output = (0, import_child_process.execSync)(`git log --oneline -${count}`, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
    if (!output)
      return [];
    return output.split("\n");
  } catch {
    return [];
  }
}
var import_child_process, import_fs2, import_path, HOME;
var init_gramatr_hook_utils = __esm({
  "dist/hooks/lib/gramatr-hook-utils.js"() {
    "use strict";
    import_child_process = require("child_process");
    import_fs2 = require("fs");
    import_path = require("path");
    init_git_remote_parser();
    init_git_config_reader();
    init_config_runtime();
    init_hook_timeouts();
    HOME = getHomeDir();
  }
});

// dist/hooks/lib/session-rest-token.js
function sanitizeClientSessionIdForFilename(clientSessionId) {
  return clientSessionId.replace(/[^a-zA-Z0-9_-]/g, "_");
}
function getSessionTokenPath(projectDir, clientSessionId) {
  if (clientSessionId) {
    return (0, import_node_path6.join)(projectDir, GRAMATR_DIR2, SESSION_TOKEN_SIDECAR_DIR, `${sanitizeClientSessionIdForFilename(clientSessionId)}.session`);
  }
  return (0, import_node_path6.join)(projectDir, GRAMATR_DIR2, SESSION_FILE);
}
function normalizeRestTokenBlock(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, base_url, aud, issued_at, written_at, session_id } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof base_url === "string" && base_url.length > 0 && typeof aud === "string" && aud.length > 0) {
    const file = { token, expires_at, base_url, aud };
    if (typeof issued_at === "string" && issued_at.length > 0)
      file.issued_at = issued_at;
    if (typeof written_at === "string" && written_at.length > 0)
      file.written_at = written_at;
    if (typeof session_id === "string" && session_id.length > 0)
      file.session_id = session_id;
    return file;
  }
  return null;
}
function writeSessionToken(projectDir, file, clientSessionId) {
  const dest = getSessionTokenPath(projectDir, clientSessionId);
  const dir = (0, import_node_path6.dirname)(dest);
  if (!(0, import_node_fs5.existsSync)(dir)) {
    (0, import_node_fs5.mkdirSync)(dir, { recursive: true, mode: 448 });
  }
  const stamped = { ...file, written_at: (/* @__PURE__ */ new Date()).toISOString() };
  const tmp = `${dest}.tmp.${process.pid}`;
  (0, import_node_fs5.writeFileSync)(tmp, JSON.stringify(stamped, null, 2) + "\n", { encoding: "utf8", mode: 384 });
  (0, import_node_fs5.renameSync)(tmp, dest);
  try {
    (0, import_node_fs5.chmodSync)(dest, 384);
  } catch {
  }
}
function persistBootstrapRestToken(projectDir, block, clientSessionId) {
  const file = normalizeRestTokenBlock(block);
  if (!file)
    return false;
  writeSessionToken(projectDir, file, clientSessionId);
  return true;
}
function readSessionToken(projectDir, clientSessionId) {
  const dest = getSessionTokenPath(projectDir, clientSessionId);
  try {
    if (!(0, import_node_fs5.existsSync)(dest))
      return null;
    const parsed = JSON.parse((0, import_node_fs5.readFileSync)(dest, "utf8"));
    return normalizeRestTokenBlock(parsed);
  } catch {
    return null;
  }
}
function isSessionTokenValid(file, now2 = Date.now()) {
  if (!file)
    return false;
  const exp = Date.parse(file.expires_at);
  if (Number.isNaN(exp))
    return false;
  return exp - SESSION_TOKEN_EXPIRY_SKEW_MS > now2;
}
function shouldProactivelyRenew(file, now2 = Date.now()) {
  if (!file)
    return false;
  const exp = Date.parse(file.expires_at);
  if (Number.isNaN(exp))
    return false;
  const startIso = file.issued_at ?? file.written_at;
  if (!startIso)
    return false;
  const start = Date.parse(startIso);
  if (Number.isNaN(start))
    return false;
  const lifetime = exp - start;
  if (lifetime <= 0)
    return false;
  const elapsed = now2 - start;
  return elapsed >= lifetime * SESSION_PROACTIVE_RENEW_AT_FRACTION;
}
function deleteSessionToken(projectDir, clientSessionId) {
  try {
    (0, import_node_fs5.rmSync)(getSessionTokenPath(projectDir, clientSessionId), { force: true });
  } catch {
  }
}
function bearerHeader(file) {
  if (!file || !file.token)
    return {};
  return { Authorization: `Bearer ${file.token}` };
}
function sessionHeader(file) {
  if (!file || !file.session_id)
    return {};
  return { "X-Gramatr-Session": file.session_id };
}
function apiV1Base(baseUrl) {
  const trimmed = baseUrl.replace(/\/+$/, "");
  return `${trimmed}/api/v1`;
}
async function renewSessionToken(projectDir, file, fetchImpl = fetch, clientSessionId) {
  const url = `${apiV1Base(file.base_url)}/session/token/renew`;
  let res;
  try {
    res = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${file.token}`,
        // The presenting (soon-to-expire) token already carries a resolvable
        // session_id server-side, so the renew call is NOT exempt from the
        // binding header (#5258 Unit 3 / #3538, scope doc Open Question 2) —
        // `sessionHeader` degrades to `{}` on an old file with no `session_id`.
        ...sessionHeader(file)
      },
      signal: AbortSignal.timeout(RENEW_TIMEOUT_MS)
    });
  } catch {
    return { status: "error" };
  }
  if (res.status === 401) {
    return { status: "denied" };
  }
  if (!res.ok) {
    return { status: "error" };
  }
  let body;
  try {
    body = await res.json();
  } catch {
    return { status: "error" };
  }
  const fresh = normalizeRestTokenBlock({
    token: body.token,
    expires_at: body.expires_at,
    // The renew response carries token + expires_at (+ issued_at on newer
    // servers); the audience and host are unchanged, so we preserve them from
    // the presenting file. issued_at, when present, RESETS the 80%-of-life clock;
    // when absent, writeSessionToken stamps a fresh written_at fallback.
    issued_at: body.issued_at,
    base_url: file.base_url,
    aud: file.aud,
    // session_id (#5258 Unit 2 / #3538): the renew response may not re-send it,
    // so preserve it from the presenting file — same treatment as aud/base_url.
    session_id: file.session_id
  });
  if (!fresh) {
    return { status: "error" };
  }
  writeSessionToken(projectDir, fresh, clientSessionId);
  return { status: "renewed", file: fresh };
}
async function attemptRung3Mint(projectDir, file, fetchImpl, now2, clientSessionId) {
  const { mintSessionRestTokenFromKeyring: mintSessionRestTokenFromKeyring2 } = await Promise.resolve().then(() => (init_mint_session_token(), mint_session_token_exports));
  return mintSessionRestTokenFromKeyring2(projectDir, file.base_url, fetchImpl, now2, file.token, clientSessionId);
}
async function handleRenewDenied(projectDir, file, fetchImpl, now2, clientSessionId) {
  const minted = await attemptRung3Mint(projectDir, file, fetchImpl, now2, clientSessionId);
  if (minted.status === "minted")
    return minted.file;
  deleteSessionToken(projectDir, clientSessionId);
  return null;
}
async function attemptColdStartRung3Mint(projectDir, fetchImpl, now2, clientSessionId) {
  const [{ mintSessionRestTokenFromKeyring: mintSessionRestTokenFromKeyring2 }, { resolveMcpUrl: resolveMcpUrl2 }] = await Promise.all([
    Promise.resolve().then(() => (init_mint_session_token(), mint_session_token_exports)),
    Promise.resolve().then(() => (init_gramatr_hook_utils(), gramatr_hook_utils_exports))
  ]);
  const baseUrl = resolveMcpUrl2().replace(/\/mcp\/?$/, "");
  const outcome = await mintSessionRestTokenFromKeyring2(projectDir, baseUrl, fetchImpl, now2, void 0, clientSessionId);
  return outcome.status === "minted" ? outcome.file : null;
}
async function resolveUsableSessionToken(projectDir, fetchImpl = fetch, now2 = Date.now(), clientSessionId) {
  const file = readSessionToken(projectDir, clientSessionId);
  if (!file)
    return attemptColdStartRung3Mint(projectDir, fetchImpl, now2, clientSessionId);
  if (isSessionTokenValid(file, now2)) {
    if (shouldProactivelyRenew(file, now2)) {
      const outcome2 = await renewSessionToken(projectDir, file, fetchImpl, clientSessionId);
      if (outcome2.status === "renewed")
        return outcome2.file;
      if (outcome2.status === "denied") {
        const minted = await attemptRung3Mint(projectDir, file, fetchImpl, now2, clientSessionId);
        if (minted.status === "minted")
          return minted.file;
      }
      return file;
    }
    return file;
  }
  const outcome = await renewSessionToken(projectDir, file, fetchImpl, clientSessionId);
  if (outcome.status === "renewed")
    return outcome.file;
  if (outcome.status === "denied")
    return handleRenewDenied(projectDir, file, fetchImpl, now2, clientSessionId);
  return file;
}
var import_node_fs5, import_node_path6, GRAMATR_DIR2, SESSION_FILE, SESSION_TOKEN_EXPIRY_SKEW_MS, SESSION_PROACTIVE_RENEW_AT_FRACTION, RENEW_TIMEOUT_MS, SESSION_TOKEN_SIDECAR_DIR;
var init_session_rest_token = __esm({
  "dist/hooks/lib/session-rest-token.js"() {
    "use strict";
    import_node_fs5 = require("node:fs");
    import_node_path6 = require("node:path");
    init_dpop_key();
    GRAMATR_DIR2 = ".gramatr";
    SESSION_FILE = ".session";
    SESSION_TOKEN_EXPIRY_SKEW_MS = 30 * 1e3;
    SESSION_PROACTIVE_RENEW_AT_FRACTION = 0.5;
    RENEW_TIMEOUT_MS = 3e3;
    SESSION_TOKEN_SIDECAR_DIR = "sessions";
  }
});

// dist/hooks/lib/hook-promotion-telemetry.js
var hook_promotion_telemetry_exports = {};
__export(hook_promotion_telemetry_exports, {
  appendHookPromotionSample: () => appendHookPromotionSample,
  buildPromotionSample: () => buildPromotionSample,
  isDegraded: () => isDegraded,
  isProjectCorrect: () => isProjectCorrect,
  packetTokenCost: () => packetTokenCost,
  projectIdFromAud: () => projectIdFromAud,
  recordBootstrapRecovered: () => recordBootstrapRecovered,
  recordProjectPinMismatch: () => recordProjectPinMismatch,
  recordTurn1Arming: () => recordTurn1Arming,
  resolvedProjectId: () => resolvedProjectId
});
function resolvedProjectId(route) {
  if (!route)
    return null;
  return route.manifest?.project_id ?? route.project_state?.project_id ?? route.packet_1?.project_state?.project_id ?? null;
}
function isProjectCorrect(route, expectedProjectId) {
  if (!route || !expectedProjectId)
    return false;
  if (route.directives?.project_correction?.canonical_id)
    return false;
  return resolvedProjectId(route) === expectedProjectId;
}
function isDegraded(route) {
  if (!route)
    return false;
  const fromSummary = (route.execution_summary?.degraded_components?.length ?? 0) > 0 || (route.execution?.summary?.degraded_components?.length ?? 0) > 0;
  if (fromSummary)
    return true;
  const completeness = route.completeness ?? route.manifest?.completeness;
  if (typeof completeness === "string" && completeness.length > 0 && completeness !== "full") {
    return true;
  }
  return false;
}
function packetTokenCost(route) {
  if (!route)
    return null;
  const v2 = route.execution?.summary?.reasoning_tokens_used;
  if (typeof v2 === "number")
    return v2;
  const flat = route.token_savings?.reasoning_tokens_used;
  return typeof flat === "number" ? flat : null;
}
function buildPromotionSample(args) {
  const route = args.route;
  return {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    path: args.path,
    session_id: args.session_id,
    project_id: resolvedProjectId(route),
    expected_project_id: args.expected_project_id,
    client_type: args.client_type,
    status: args.status,
    latency_ms: args.latency_ms,
    packet_token_cost: packetTokenCost(route),
    packet_bytes: args.packet_bytes ?? null,
    project_correct: isProjectCorrect(route, args.expected_project_id),
    degraded: isDegraded(route)
  };
}
function projectIdFromAud(aud) {
  if (typeof aud !== "string" || aud.length === 0)
    return null;
  const m = aud.match(/\/projects\/([^/?#]+)/);
  return m ? m[1] : null;
}
function debugDir() {
  const home = getHomeDir() || "/tmp";
  return (0, import_node_path15.join)(home, ".gramatr", "debug");
}
function recordTurn1Arming(args) {
  const sample = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    session_id: args.session_id,
    project_id: args.project_id,
    client_type: args.client_type,
    result: args.result,
    rest_armed: args.result === "minted" || args.result === "already_armed",
    keyring_backend: args.keyring_backend
  };
  try {
    const dir = debugDir();
    if (!(0, import_node_fs13.existsSync)(dir))
      (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
    const jsonlPath = (0, import_node_path15.join)(dir, "turn1-arming.jsonl");
    const line = JSON.stringify(sample);
    let existing = [];
    if ((0, import_node_fs13.existsSync)(jsonlPath)) {
      existing = (0, import_node_fs13.readFileSync)(jsonlPath, "utf8").split("\n").filter((l) => l.trim().length > 0);
    }
    existing.push(line);
    if (existing.length > MAX_SAMPLES) {
      existing = existing.slice(existing.length - MAX_SAMPLES);
    }
    (0, import_node_fs13.writeFileSync)(jsonlPath, existing.join("\n") + "\n", "utf8");
  } catch {
  }
}
function recordBootstrapRecovered(args) {
  const sample = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    session_id: args.session_id,
    client_type: args.client_type,
    result: args.result,
    turns_since_start: args.turns_since_start ?? null
  };
  try {
    const dir = debugDir();
    if (!(0, import_node_fs13.existsSync)(dir))
      (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
    const jsonlPath = (0, import_node_path15.join)(dir, "bootstrap-recovered.jsonl");
    const line = JSON.stringify(sample);
    let existing = [];
    if ((0, import_node_fs13.existsSync)(jsonlPath)) {
      existing = (0, import_node_fs13.readFileSync)(jsonlPath, "utf8").split("\n").filter((l) => l.trim().length > 0);
    }
    existing.push(line);
    if (existing.length > MAX_SAMPLES) {
      existing = existing.slice(existing.length - MAX_SAMPLES);
    }
    (0, import_node_fs13.writeFileSync)(jsonlPath, existing.join("\n") + "\n", "utf8");
  } catch {
  }
}
function recordProjectPinMismatch(args) {
  const sample = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    session_id: args.session_id,
    client_type: args.client_type,
    pinned_project_id: args.pinned_project_id,
    token_project_id: args.token_project_id,
    outcome: args.outcome
  };
  try {
    const dir = debugDir();
    if (!(0, import_node_fs13.existsSync)(dir))
      (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
    const jsonlPath = (0, import_node_path15.join)(dir, "project-pin-mismatch.jsonl");
    const line = JSON.stringify(sample);
    let existing = [];
    if ((0, import_node_fs13.existsSync)(jsonlPath)) {
      existing = (0, import_node_fs13.readFileSync)(jsonlPath, "utf8").split("\n").filter((l) => l.trim().length > 0);
    }
    existing.push(line);
    if (existing.length > MAX_SAMPLES) {
      existing = existing.slice(existing.length - MAX_SAMPLES);
    }
    (0, import_node_fs13.writeFileSync)(jsonlPath, existing.join("\n") + "\n", "utf8");
  } catch {
  }
}
function appendHookPromotionSample(sample) {
  try {
    const dir = debugDir();
    if (!(0, import_node_fs13.existsSync)(dir))
      (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
    const jsonlPath = (0, import_node_path15.join)(dir, "hook-promotion.jsonl");
    const lastPath = (0, import_node_path15.join)(dir, "last-sample.json");
    const line = JSON.stringify(sample);
    let existing = [];
    if ((0, import_node_fs13.existsSync)(jsonlPath)) {
      existing = (0, import_node_fs13.readFileSync)(jsonlPath, "utf8").split("\n").filter((l) => l.trim().length > 0);
    }
    existing.push(line);
    if (existing.length > MAX_SAMPLES) {
      existing = existing.slice(existing.length - MAX_SAMPLES);
    }
    (0, import_node_fs13.writeFileSync)(jsonlPath, existing.join("\n") + "\n", "utf8");
    (0, import_node_fs13.writeFileSync)(lastPath, JSON.stringify(sample, null, 2), "utf8");
  } catch {
  }
}
var import_node_fs13, import_node_path15, MAX_SAMPLES;
var init_hook_promotion_telemetry = __esm({
  "dist/hooks/lib/hook-promotion-telemetry.js"() {
    "use strict";
    import_node_fs13 = require("node:fs");
    import_node_path15 = require("node:path");
    init_config_runtime();
    MAX_SAMPLES = 200;
  }
});

// dist/bin/ups-route.js
var ups_route_exports = {};
__export(ups_route_exports, {
  computeUpsRoute: () => computeUpsRoute,
  degradedSurfaceWarning: () => degradedSurfaceWarning,
  gitRemoteDriftWarning: () => gitRemoteDriftWarning,
  loudRecoveryFailureWarning: () => loudRecoveryFailureWarning,
  main: () => main,
  projectPinMismatchWarning: () => projectPinMismatchWarning
});
module.exports = __toCommonJS(ups_route_exports);
init_session_rest_token();
init_mint_session_token();

// dist/hooks/lib/bootstrap-recovery.js
var import_node_fs10 = require("node:fs");
init_single_flight_lock();
var import_node_path12 = require("node:path");
init_config_runtime();
init_gramatr_hook_utils();
init_session_rest_token();

// dist/user-config.js
var import_node_fs6 = require("node:fs");
var import_node_path7 = require("node:path");
init_config_runtime();

// dist/hooks/generated/schema-constants.js
var EFFORT_LEVELS = ["instant", "fast", "standard", "extended", "deep", "advanced", "comprehensive"];
var INTENT_TYPES = ["search", "retrieve", "create", "update", "analyze", "generate"];
var ENTITY_TYPES = ["profile", "voice", "craft", "work_style", "memory", "relationship", "preference", "access_grant", "team_identity", "org_identity", "task", "milestone", "prd", "decision", "quality_gate", "qg_criterion", "steering_rule", "directive", "skill", "agent_definition", "agent", "playbook", "workflow", "standard", "guideline", "principle", "runbook", "reference", "blog_idea", "strategy", "pattern", "tool", "example", "template", "atom_knowledge", "agent_diary", "session", "conversation", "turn", "classification_record", "classification_telemetry", "reasoning_usage", "agent_execution", "intelligence_packet", "learning_signal", "learning_reflection", "usage_pattern", "learning_correction", "attachment", "execution_record", "model_evaluation", "benchmark", "external_connection", "infrastructure", "audit_log", "brand", "presentation", "slide_template", "email_template", "social_campaign", "content_asset", "cluster_label", "taxonomy_proposal"];
var WORK_STATUSES = ["open", "in_progress", "blocked", "review", "done"];
var CLIENT_DELIVERY_OUTCOMES = ["delivered", "timeout", "error"];
var CLIENT_DELIVERY_BUCKETS = ["lt_2s", "2s_to_4s", "4s_to_6s", "6s_to_8s", "ge_8s"];
var EFFORT_LEVEL_SET = new Set(EFFORT_LEVELS);
var INTENT_TYPE_SET = new Set(INTENT_TYPES);
var ENTITY_TYPE_SET = new Set(ENTITY_TYPES);
var WORK_STATUS_SET = new Set(WORK_STATUSES);

// dist/user-config.js
var DEFAULT_TTL_SECONDS = 3600;
var LOCALLY_UNTRUSTED_IDENTITY_FIELDS = [
  "system_roles",
  "org_memberships",
  "team_memberships"
];
function configPath() {
  return (0, import_node_path7.join)(getHomeDir(), ".gramatr.json");
}
function writeGramatrJsonSecure(next) {
  const path2 = configPath();
  (0, import_node_fs6.writeFileSync)(path2, JSON.stringify(next, null, 2) + "\n", { mode: 384 });
  try {
    (0, import_node_fs6.chmodSync)(path2, 384);
  } catch {
  }
}
function readGramatrJson() {
  try {
    const raw = (0, import_node_fs6.readFileSync)(configPath(), "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}
function readCachedUserIdentity() {
  const cfg = readGramatrJson();
  if (!cfg.user || typeof cfg.user !== "object")
    return null;
  return cfg.user;
}
function writeCachedUserIdentity(patch, options) {
  try {
    const cfg = readGramatrJson();
    const existing = cfg.user && typeof cfg.user === "object" ? cfg.user : {};
    const merged = {
      ...existing,
      ...patch,
      cached_at: (/* @__PURE__ */ new Date()).toISOString(),
      cache_ttl_seconds: patch.cache_ttl_seconds ?? options?.ttlSeconds ?? existing.cache_ttl_seconds ?? DEFAULT_TTL_SECONDS
    };
    for (const key of LOCALLY_UNTRUSTED_IDENTITY_FIELDS) {
      delete merged[key];
    }
    const next = { ...cfg, user: merged };
    writeGramatrJsonSecure(next);
    return true;
  } catch {
    return false;
  }
}
function readTelemetryDisabled() {
  const cfg = readGramatrJson();
  return cfg.telemetry?.disabled === true;
}
function isUserIdentityStale(identity) {
  if (!identity || !identity.cached_at)
    return true;
  const cachedMs = Date.parse(identity.cached_at);
  if (!Number.isFinite(cachedMs))
    return true;
  const ttl = (identity.cache_ttl_seconds ?? DEFAULT_TTL_SECONDS) * 1e3;
  return Date.now() - cachedMs > ttl;
}

// dist/hooks/lib/otel-settings.js
var import_node_fs7 = require("node:fs");
var import_node_path9 = require("node:path");

// dist/hooks/lib/resolve-running-script-dir.js
var import_node_path8 = require("node:path");
var import_node_url = require("node:url");
function resolveRunningScriptDir(argv1, importMetaUrl) {
  if (argv1)
    return (0, import_node_path8.dirname)(argv1);
  if (importMetaUrl) {
    try {
      return (0, import_node_path8.dirname)((0, import_node_url.fileURLToPath)(importMetaUrl));
    } catch {
      return null;
    }
  }
  return null;
}

// dist/hooks/lib/otel-settings.js
var import_meta = {};
var SECRET_ENV_KEYS = ["OTEL_EXPORTER_OTLP_HEADERS"];
var OTEL_HEADERS_HELPER_KEY = "otelHeadersHelper";
function buildOtelEnvBlock(inputs) {
  return {
    CLAUDE_CODE_ENABLE_TELEMETRY: "1",
    OTEL_METRICS_EXPORTER: "otlp",
    OTEL_EXPORTER_OTLP_PROTOCOL: "http/protobuf",
    OTEL_EXPORTER_OTLP_ENDPOINT: inputs.collectorEndpoint,
    OTEL_RESOURCE_ATTRIBUTES: `gramatr.session_id=${inputs.sessionId}`
  };
}
function resolveOtelHeadersHelperCommand(argv1 = process.argv[1]) {
  const here = resolveRunningScriptDir(argv1, import_meta.url);
  if (here)
    return `node "${(0, import_node_path9.join)(here, "otel-headers.js")}"`;
  const pluginRoot = process.env["CLAUDE_PLUGIN_ROOT"];
  if (pluginRoot)
    return `node "${(0, import_node_path9.join)(pluginRoot, "bin", "otel-headers.js")}"`;
  return 'node "otel-headers.js"';
}
function writeOtelSettings(homeDir, inputs, argv1 = process.argv[1]) {
  try {
    const dir = (0, import_node_path9.join)(homeDir, ".claude");
    const target = (0, import_node_path9.join)(dir, "settings.json");
    let settings = {};
    if ((0, import_node_fs7.existsSync)(target)) {
      try {
        settings = JSON.parse((0, import_node_fs7.readFileSync)(target, "utf8"));
      } catch {
        return false;
      }
    }
    const existingEnv = settings.env && typeof settings.env === "object" && !Array.isArray(settings.env) ? settings.env : {};
    const nextEnv = { ...existingEnv, ...buildOtelEnvBlock(inputs) };
    for (const key of SECRET_ENV_KEYS)
      delete nextEnv[key];
    settings.env = nextEnv;
    settings[OTEL_HEADERS_HELPER_KEY] = resolveOtelHeadersHelperCommand(argv1);
    (0, import_node_fs7.mkdirSync)(dir, { recursive: true });
    const tmp = (0, import_node_path9.join)(dir, `settings.json.tmp.${process.pid}`);
    (0, import_node_fs7.writeFileSync)(tmp, JSON.stringify(settings, null, 2) + "\n", {
      encoding: "utf8",
      mode: 384
    });
    (0, import_node_fs7.renameSync)(tmp, target);
    return true;
  } catch {
    return false;
  }
}

// dist/hooks/lib/bootstrap-client.js
init_session_rest_token();

// dist/hooks/lib/telemetry-token.js
var import_node_fs8 = require("node:fs");
var import_node_path10 = require("node:path");
var GRAMATR_DIR3 = ".gramatr";
var TELEMETRY_TOKEN_FILE = ".telemetry-token";
function getTelemetryTokenPath(projectDir) {
  return (0, import_node_path10.join)(projectDir, GRAMATR_DIR3, TELEMETRY_TOKEN_FILE);
}
function normalizeTelemetryTokenBlock(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, base_url, aud, issued_at, collector_endpoint } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof base_url === "string" && base_url.length > 0 && typeof aud === "string" && aud.length > 0) {
    const file = { token, expires_at, base_url, aud };
    if (typeof issued_at === "string" && issued_at.length > 0)
      file.issued_at = issued_at;
    if (typeof collector_endpoint === "string" && collector_endpoint.length > 0) {
      file.collector_endpoint = collector_endpoint;
    }
    return file;
  }
  return null;
}
function writeTelemetryToken(projectDir, file) {
  const dir = (0, import_node_path10.join)(projectDir, GRAMATR_DIR3);
  if (!(0, import_node_fs8.existsSync)(dir)) {
    (0, import_node_fs8.mkdirSync)(dir, { recursive: true, mode: 448 });
  }
  const stamped = { ...file, written_at: (/* @__PURE__ */ new Date()).toISOString() };
  const dest = getTelemetryTokenPath(projectDir);
  const tmp = `${dest}.tmp.${process.pid}`;
  (0, import_node_fs8.writeFileSync)(tmp, JSON.stringify(stamped, null, 2) + "\n", { encoding: "utf8", mode: 384 });
  (0, import_node_fs8.renameSync)(tmp, dest);
}
function persistBootstrapTelemetryToken(projectDir, block) {
  const file = normalizeTelemetryTokenBlock(block);
  if (!file)
    return false;
  writeTelemetryToken(projectDir, file);
  return true;
}

// dist/hooks/lib/bootstrap-client.js
init_mint_credential_store();
init_project_state();
init_device_key_store();
function persistBootstrapPayload(raw, opts) {
  const result = {
    restTokenWritten: false,
    telemetryTokenWritten: false,
    otelSettingsWritten: false,
    mintCredentialWritten: false,
    deviceKeyBackend: null
  };
  try {
    result.restTokenWritten = persistBootstrapRestToken(opts.projectDir, raw.rest_token, opts.clientSessionId);
  } catch {
  }
  try {
    const block = raw.telemetry_token;
    result.telemetryTokenWritten = persistBootstrapTelemetryToken(opts.projectDir, block);
    if (result.telemetryTokenWritten && opts.gramatrSessionId && typeof block?.collector_endpoint === "string" && block.collector_endpoint && typeof block?.token === "string" && !readTelemetryDisabled()) {
      result.otelSettingsWritten = writeOtelSettings(opts.homeDir, {
        sessionId: opts.gramatrSessionId,
        collectorEndpoint: block.collector_endpoint
      });
    }
  } catch {
  }
  try {
    const responseProjectId = raw.project_id ?? raw.gramatr_project_id;
    const mintProjectId = typeof responseProjectId === "string" && responseProjectId || readProjectState(opts.projectDir)?.project?.project_id;
    result.mintCredentialWritten = mintProjectId ? persistBootstrapMintCredential(raw.mint_credential, mintProjectId) : false;
  } catch {
  }
  try {
    result.deviceKeyBackend = getOrCreateDeviceKeyPair().backend;
  } catch {
  }
  return result;
}

// dist/hooks/lib/bootstrap-git-remote.js
var import_node_child_process4 = require("node:child_process");
var import_node_fs9 = require("node:fs");
var import_node_path11 = require("node:path");
init_project_state();
init_config_runtime();
function resolveBootstrapGitRemote(projectDir) {
  try {
    const proj = JSON.parse((0, import_node_fs9.readFileSync)((0, import_node_path11.join)(projectDir, ".gramatr", "project.json"), "utf8"));
    if (typeof proj.git_remote === "string" && proj.git_remote)
      return proj.git_remote;
  } catch {
  }
  if (isRuntimeGitContextEnabledFromEnv()) {
    try {
      const ctx = readGitContext(projectDir);
      if (ctx?.remote_url)
        return ctx.remote_url;
    } catch {
    }
  }
  try {
    const ctx = JSON.parse((0, import_node_fs9.readFileSync)((0, import_node_path11.join)(projectDir, ".gramatr", "git-context.json"), "utf8"));
    if (typeof ctx.remote_url === "string" && ctx.remote_url)
      return ctx.remote_url;
  } catch {
  }
  try {
    const gitEnv = { ...process.env };
    for (const key of [
      "GIT_DIR",
      "GIT_WORK_TREE",
      "GIT_COMMON_DIR",
      "GIT_INDEX_FILE",
      "GIT_OBJECT_DIRECTORY",
      "GIT_ALTERNATE_OBJECT_DIRECTORIES",
      "GIT_CEILING_DIRECTORIES"
    ]) {
      delete gitEnv[key];
    }
    const out = (0, import_node_child_process4.execFileSync)("git", ["remote", "get-url", "origin"], {
      cwd: projectDir,
      env: gitEnv,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
    if (out)
      return out;
  } catch {
  }
  return void 0;
}

// dist/hooks/lib/bootstrap-recovery.js
function readGitRemoteFromProjectFile(projectDir) {
  try {
    const proj = JSON.parse((0, import_node_fs10.readFileSync)((0, import_node_path12.join)(projectDir, ".gramatr", "project.json"), "utf8"));
    const drift = proj.drift;
    const remote = typeof proj.git_remote === "string" && proj.git_remote || drift && typeof drift.git_remote === "string" && drift.git_remote || null;
    return remote || null;
  } catch {
    return null;
  }
}
var RECOVERY_TIMEOUT_MS = 6e3;
var RECOVERY_RETRY_TIMEOUT_MS = 12e3;
var RECOVERY_RETRY_JITTER_MS = 250;
var RECOVERY_LOCK_FILE = ".session-recovery.lock";
var RECOVERY_LOCK_WAIT_MS = 1e4;
var RECOVERY_LOCK_STALE_MS = RECOVERY_TIMEOUT_MS + RECOVERY_RETRY_JITTER_MS + RECOVERY_RETRY_TIMEOUT_MS + 2e3;
async function withRecoveryLock(projectDir, clientSessionId, fn) {
  const file = clientSessionId ? `.session-recovery-${lockFragment(clientSessionId)}.lock` : RECOVERY_LOCK_FILE;
  const result = await withSingleFlightLock((0, import_node_path12.join)(projectDir, ".gramatr", file), { staleMs: RECOVERY_LOCK_STALE_MS, waitMs: RECOVERY_LOCK_WAIT_MS }, fn);
  return result.acquired ? result.value : { status: "error" };
}
function findUsableMcpOAuthEntry(remoteUrl) {
  try {
    const credFile = (0, import_node_path12.resolve)(getHomeDir(), ".claude", ".credentials.json");
    const creds = JSON.parse((0, import_node_fs10.readFileSync)(credFile, "utf8"));
    const mcpOAuth = creds.mcpOAuth;
    if (mcpOAuth) {
      for (const entry of Object.values(mcpOAuth)) {
        if (entry.serverUrl === remoteUrl && entry.accessToken && (!entry.expiresAt || Date.now() < Number(entry.expiresAt))) {
          return {
            accessToken: entry.accessToken,
            expiresAt: entry.expiresAt ? Number(entry.expiresAt) : null
          };
        }
      }
    }
  } catch {
  }
  return null;
}
function resolveClientBearerToken(remoteUrl) {
  const envApiKey = process.env.GRAMATR_API_KEY ?? "";
  const envToken = process.env.GRAMATR_TOKEN ?? "";
  const env = sanitizeEnvToken(envApiKey) || sanitizeEnvToken(envToken);
  if (env)
    return env;
  const pluginDataDir = process.env.CLAUDE_PLUGIN_DATA ?? "";
  if (pluginDataDir) {
    try {
      const cfg = JSON.parse((0, import_node_fs10.readFileSync)((0, import_node_path12.join)(pluginDataDir, "token.json"), "utf8"));
      if (typeof cfg.token === "string" && cfg.token)
        return cfg.token;
    } catch {
    }
  }
  const entry = findUsableMcpOAuthEntry(remoteUrl);
  if (entry)
    return entry.accessToken;
  return "";
}
function extractRestToken(parsed) {
  return normalizeRestTokenBlock(parsed.rest_token);
}
function parseBootstrapPayload(contentType, raw) {
  let payload = null;
  try {
    if (contentType.includes("text/event-stream")) {
      let lastData = null;
      for (const line of raw.split("\n")) {
        if (line.startsWith("data:")) {
          const data = line.slice(5).trim();
          if (data && data !== "[DONE]")
            lastData = data;
        }
      }
      if (!lastData)
        return null;
      payload = JSON.parse(lastData);
    } else {
      payload = JSON.parse(raw);
    }
  } catch {
    return null;
  }
  const result = payload?.result;
  const content = result?.content;
  const text = typeof content?.[0]?.text === "string" ? content[0].text : "";
  if (!text)
    return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
function extractUser(parsed) {
  const user = parsed.user;
  if (!user || !(user.id || user.email))
    return null;
  return user;
}
function syncIdentityCacheFromPayload(parsed) {
  const user = extractUser(parsed);
  if (!user)
    return false;
  try {
    return writeCachedUserIdentity({
      id: user.id ?? null,
      email: user.email ?? null,
      display_name: user.display_name ?? null,
      // #5905 — system_roles / org_memberships / team_memberships are
      // deliberately NOT persisted to ~/.gramatr.json. They were read back out
      // of a 0664 file and rendered as the agent's authoritative privilege and
      // tenancy context; those axes belong to the token envelope and are
      // resolved server-side. The twin writer in bin/init-identity.ts was
      // changed in the same commit.
      timezone: user.timezone ?? null
    });
  } catch {
    return false;
  }
}
async function attemptRecovery(remoteUrl, token, opts, fetchImpl, timeoutMs = RECOVERY_TIMEOUT_MS) {
  const body = {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "session_bootstrap",
      arguments: {
        // Structured (non-hook) payload exposes the rest_token + resolved ids.
        cwd: opts.projectDir,
        client_type: "claude-code",
        // #3529 — flag so the server audit-logs the self-heal distinctly from a
        // normal SessionStart bootstrap.
        recovery: true,
        // ALWAYS present, like the SessionStart bootstrap (init-identity.ts,
        // #3531). The server treats an ABSENT git_remote as "ask the client
        // for a remote" and answers with no token, so a recovery that omitted
        // it could never succeed; '' declares "no remote, resolve anyway".
        git_remote: opts.gitRemote ?? "",
        ...opts.clientSessionId ? { client_session_id: opts.clientSessionId } : {}
      }
    }
  };
  let res;
  try {
    res = await fetchImpl(remoteUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch {
    return { status: "error" };
  }
  if (res.status === 401 || res.status === 403)
    return { status: "unauthorized" };
  if (!res.ok)
    return { status: "error" };
  const contentType = res.headers.get("content-type") ?? "";
  let raw;
  try {
    raw = await res.text();
  } catch {
    return { status: "error" };
  }
  const parsed = parseBootstrapPayload(contentType, raw);
  if (!parsed)
    return { status: "error" };
  syncIdentityCacheFromPayload(parsed);
  const restToken = extractRestToken(parsed);
  if (!restToken) {
    if (parsed.resolved === false && typeof parsed.needs === "string" && parsed.needs.length > 0) {
      return { status: "unresolved", needs: parsed.needs };
    }
    return { status: "no_token" };
  }
  const persisted = persistBootstrapPayload(parsed, {
    projectDir: opts.projectDir,
    homeDir: getHomeDir(),
    // #7319 — scope the written `.session` to THIS process's own pin.
    clientSessionId: opts.clientSessionId
  });
  if (!persisted.restTokenWritten)
    return { status: "error" };
  const file = readSessionToken(opts.projectDir, opts.clientSessionId);
  if (!file)
    return { status: "error" };
  return { status: "recovered", file };
}
async function recoverSessionToken(opts) {
  return withRecoveryLock(opts.projectDir, opts.clientSessionId, async () => {
    const existing = readSessionToken(opts.projectDir, opts.clientSessionId);
    if (isSessionTokenValid(existing)) {
      return { status: "recovered", file: existing };
    }
    const fetchImpl = opts.fetchImpl ?? fetch;
    const remoteUrl = opts.remoteUrl ?? resolveMcpUrl();
    const token = opts.token ?? resolveClientBearerToken(remoteUrl);
    if (!token)
      return { status: "no_credential" };
    const recoveryOpts = {
      ...opts,
      gitRemote: opts.gitRemote ?? readGitRemoteFromProjectFile(opts.projectDir) ?? resolveBootstrapGitRemote(opts.projectDir) ?? ""
    };
    opts = recoveryOpts;
    let outcome = await attemptRecovery(remoteUrl, token, opts, fetchImpl);
    if (outcome.status === "error") {
      const delay = Math.floor(Math.random() * RECOVERY_RETRY_JITTER_MS);
      await new Promise((r) => setTimeout(r, delay));
      outcome = await attemptRecovery(remoteUrl, token, opts, fetchImpl, RECOVERY_RETRY_TIMEOUT_MS);
    }
    return outcome;
  });
}

// dist/bin/ups-route.js
init_gramatr_hook_utils();

// dist/hooks/lib/credential-heal.js
var import_node_fs11 = require("node:fs");
var import_node_path13 = require("node:path");
init_config_runtime();
function isCachedMcpOAuthEntryStale(remoteUrl, now2 = Date.now()) {
  try {
    const credFile = (0, import_node_path13.resolve)(getHomeDir(), ".claude", ".credentials.json");
    const creds = JSON.parse((0, import_node_fs11.readFileSync)(credFile, "utf8"));
    const mcpOAuth = creds.mcpOAuth;
    if (!mcpOAuth)
      return false;
    for (const entry of Object.values(mcpOAuth)) {
      if (entry.serverUrl !== remoteUrl)
        continue;
      if (!entry.accessToken)
        return true;
      if (entry.expiresAt && now2 >= Number(entry.expiresAt))
        return true;
    }
  } catch {
  }
  return false;
}
var PROTO_POLLUTION_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function removeStaleMcpOAuthEntry(creds, remoteUrl) {
  if (!isPlainObject(creds)) {
    return { creds: /* @__PURE__ */ Object.create(null), removed: [] };
  }
  const out = /* @__PURE__ */ Object.create(null);
  for (const key of Object.keys(creds)) {
    if (PROTO_POLLUTION_KEYS.has(key))
      continue;
    out[key] = creds[key];
  }
  const mcpOAuth = creds.mcpOAuth;
  if (!isPlainObject(mcpOAuth)) {
    return { creds: out, removed: [] };
  }
  const removed = [];
  const nextMcpOAuth = /* @__PURE__ */ Object.create(null);
  for (const entryKey of Object.keys(mcpOAuth)) {
    if (PROTO_POLLUTION_KEYS.has(entryKey))
      continue;
    const entry = mcpOAuth[entryKey];
    if (isPlainObject(entry) && entry.serverUrl === remoteUrl) {
      removed.push(entryKey);
      continue;
    }
    nextMcpOAuth[entryKey] = entry;
  }
  out.mcpOAuth = nextMcpOAuth;
  return { creds: out, removed };
}
function credentialsFilePath() {
  return (0, import_node_path13.resolve)(getHomeDir(), ".claude", ".credentials.json");
}
var PURGE_CLI_ENV = "GRAMATR_PURGE_STALE_MCP_OAUTH";
function runStaleAuthPurge(remoteUrl) {
  const credFile = credentialsFilePath();
  if (!(0, import_node_fs11.existsSync)(credFile)) {
    return { status: "no-file", removed: [] };
  }
  const parsed = JSON.parse((0, import_node_fs11.readFileSync)(credFile, "utf8"));
  const { creds, removed } = removeStaleMcpOAuthEntry(parsed, remoteUrl);
  if (removed.length === 0) {
    return { status: "nothing-to-remove", removed: [] };
  }
  const backupPath = `${credFile}.gramatr-bak-${Date.now()}`;
  (0, import_node_fs11.copyFileSync)(credFile, backupPath);
  const tmp = `${credFile}.gramatr-tmp-${process.pid}`;
  (0, import_node_fs11.writeFileSync)(tmp, `${JSON.stringify(creds, null, 2)}
`, { encoding: "utf8", mode: 384 });
  try {
    (0, import_node_fs11.renameSync)(tmp, credFile);
  } catch (err) {
    (0, import_node_fs11.rmSync)(tmp, { force: true });
    throw err;
  }
  return { status: "purged", removed, backupPath };
}
function buildStaleAuthPurgeInstruction(remoteUrl, scriptPath) {
  const safePath = (scriptPath ?? "").replace(/'/g, "");
  const safeRemote = remoteUrl.replace(/'/g, "");
  const command = `${PURGE_CLI_ENV}='${safeRemote}' node '${safePath}'`;
  return [
    "gr\u0101matr: your Claude Code login for gr\u0101matr is stuck in a PKCE deadlock \u2014 a half-written",
    "credential is being replayed without a code challenge, so the server keeps returning 400.",
    "Running `/mcp` alone will NOT fix it: it replays the same broken cached entry.",
    "",
    "To unblock, run this once in your shell (it backs up ~/.claude/.credentials.json, then",
    "removes ONLY the stale gr\u0101matr entry \u2014 your other logins are untouched):",
    "",
    `  ${command}`,
    "",
    "Then run `/mcp` in Claude Code and reconnect gr\u0101matr \u2014 it will start a fresh, clean login."
  ].join("\n");
}
function describePurgeOutcome(result, remoteUrl) {
  switch (result.status) {
    case "purged":
      return `gr\u0101matr: removed ${result.removed.length} stale credential entr${result.removed.length === 1 ? "y" : "ies"} for ${remoteUrl}. Backup: ${result.backupPath}
Now run \`/mcp\` in Claude Code and reconnect gr\u0101matr.
`;
    case "nothing-to-remove":
      return `gr\u0101matr: no stale credential entry for ${remoteUrl} was found \u2014 nothing to remove. Your credentials file is unchanged. Run \`/mcp\` and reconnect gr\u0101matr.
`;
    case "no-file":
      return "gr\u0101matr: no ~/.claude/.credentials.json found \u2014 nothing to purge. Run `/mcp` and reconnect gr\u0101matr.\n";
  }
}

// dist/hooks/lib/server-version-watch.js
var import_node_fs12 = require("node:fs");
var import_node_path14 = require("node:path");
var GRAMATR_DIR4 = ".gramatr";
var SERVER_VERSION_FILE = ".server-version";
function getServerVersionPath(projectDir) {
  return (0, import_node_path14.join)(projectDir, GRAMATR_DIR4, SERVER_VERSION_FILE);
}
function extractServerVersion(route) {
  if (!route)
    return null;
  const v2 = route.execution?.summary?.server_version;
  if (typeof v2 === "string" && v2.length > 0)
    return v2;
  const legacy = route.execution_summary?.server_version;
  if (typeof legacy === "string" && legacy.length > 0)
    return legacy;
  return null;
}
function readLastSeenServerVersion(projectDir) {
  try {
    const path2 = getServerVersionPath(projectDir);
    if (!(0, import_node_fs12.existsSync)(path2))
      return null;
    const raw = (0, import_node_fs12.readFileSync)(path2, "utf8").trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}
function writeLastSeenServerVersion(projectDir, version) {
  try {
    const dir = (0, import_node_path14.join)(projectDir, GRAMATR_DIR4);
    if (!(0, import_node_fs12.existsSync)(dir))
      (0, import_node_fs12.mkdirSync)(dir, { recursive: true, mode: 448 });
    const dest = getServerVersionPath(projectDir);
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs12.writeFileSync)(tmp, version + "\n", { encoding: "utf8", mode: 384 });
    (0, import_node_fs12.renameSync)(tmp, dest);
  } catch {
  }
}
function isServerVersionChange(lastSeen, observed) {
  if (!observed)
    return false;
  if (!lastSeen)
    return false;
  return lastSeen !== observed;
}

// dist/bin/ups-route.js
init_hook_promotion_telemetry();

// dist/hooks/lib/arm-guard.js
var import_node_fs14 = require("node:fs");
var import_node_path16 = require("node:path");
init_project_state();
init_git_config_reader();
init_hook_promotion_telemetry();
function normalizeGitRemote(url) {
  if (typeof url !== "string")
    return "";
  return url.trim().replace(/\/+$/, "").replace(/\.git$/, "");
}
function compareGitRemotes(cached, live) {
  const c = normalizeGitRemote(cached);
  const l = normalizeGitRemote(live);
  if (!c)
    return { drifted: false, reason: "no_cached_remote" };
  if (!l)
    return { drifted: false, reason: "no_live_remote" };
  if (c === l)
    return { drifted: false, reason: "match" };
  return { drifted: true, cached: c, live: l };
}
function readCachedProjectIdDefault(projectDir) {
  try {
    return readProjectState(projectDir)?.project?.project_id ?? null;
  } catch {
    return null;
  }
}
function readCachedGitRemoteDefault(projectDir) {
  try {
    const raw = (0, import_node_fs14.readFileSync)((0, import_node_path16.join)(projectDir, ".gramatr", "git-context.json"), "utf8");
    const ctx = JSON.parse(raw);
    if (typeof ctx.remote_url === "string" && ctx.remote_url.length > 0) {
      return ctx.remote_url;
    }
  } catch {
  }
  try {
    const ctx = readGitContext(projectDir);
    if (ctx?.remote_url)
      return ctx.remote_url;
  } catch {
  }
  return null;
}
function readLiveGitRemoteDefault(projectDir) {
  try {
    return readGitRemoteFromConfigSync(projectDir);
  } catch {
    return null;
  }
}
var DEFAULT_DEPS = {
  readCachedProjectId: readCachedProjectIdDefault,
  readCachedGitRemote: readCachedGitRemoteDefault,
  readLiveGitRemote: readLiveGitRemoteDefault,
  projectIdFromAud
};
function evaluateArmGuard(projectDir, tokenAud, deps = DEFAULT_DEPS) {
  const pinnedProjectId = deps.readCachedProjectId(projectDir);
  if (!pinnedProjectId)
    return { decision: "proceed" };
  const drift = compareGitRemotes(deps.readCachedGitRemote(projectDir), deps.readLiveGitRemote(projectDir));
  if (drift.drifted) {
    return { decision: "prompt_user", cached: drift.cached, live: drift.live };
  }
  const tokenProjectId = deps.projectIdFromAud(tokenAud);
  if (!tokenProjectId || tokenProjectId === pinnedProjectId) {
    return { decision: "proceed" };
  }
  return { decision: "remint", pinnedProjectId, tokenProjectId };
}

// dist/hooks/lib/delivery-report.js
var import_node_crypto4 = require("node:crypto");
var import_node_fs15 = require("node:fs");
var import_node_path17 = require("node:path");
init_config_runtime();
var CLIENT_DELIVERY_REPORT_FLAG = {
  env: "ROUTE_CLIENT_DELIVERY",
  default: "off",
  owner: "Brian Handrigan (bhandrigan)",
  expires: "2027-02-28",
  purpose: "Report route_request delivered / timeout / error counts by elapsed bucket so the fleet delivery rate can be computed (M5, #7989)."
};
var EXPIRES_AT_MS = Date.parse(`${CLIENT_DELIVERY_REPORT_FLAG.expires}T23:59:59Z`);
var MAX_COUNT = 1e4;
var MAX_REPORT_TOTAL = 50;
var MAX_REPORT_ATTEMPTS = 5;
var RETRY_BASE_MS = 3e4;
var RETRY_CAP_MS = 6e5;
var LOCK_STALE_MS = 2e3;
var LOCK_TRIES = 40;
var LOCK_WAIT_MS = 10;
function isClientDeliveryReportEnabled(env = process.env, nowMs = Date.now()) {
  if (nowMs > EXPIRES_AT_MS)
    return false;
  const v = env[CLIENT_DELIVERY_REPORT_FLAG.env]?.trim().toLowerCase();
  return v === "1" || v === "true";
}
function bucketForLatency(latencyMs) {
  if (!Number.isFinite(latencyMs))
    return "ge_8s";
  if (latencyMs < 2e3)
    return "lt_2s";
  if (latencyMs < 4e3)
    return "2s_to_4s";
  if (latencyMs < 6e3)
    return "4s_to_6s";
  if (latencyMs < 8e3)
    return "6s_to_8s";
  return "ge_8s";
}
function outcomeForStatus(status) {
  if (status === "ok")
    return "delivered";
  if (status === "timeout")
    return "timeout";
  return "error";
}
function isReportId(v) {
  if (typeof v !== "string" || v.length !== 36)
    return false;
  const groups = v.split("-");
  return groups.length === 5 && [8, 4, 4, 4, 12].every((n, i) => groups[i].length === n) && /^[0-9a-fA-F-]+$/.test(v);
}
function paths() {
  const dir = (0, import_node_path17.join)(getHomeDir() || "/tmp", ".gramatr", "debug");
  return { dir, file: (0, import_node_path17.join)(dir, "delivery-counters.json"), bak: (0, import_node_path17.join)(dir, "delivery-counters.json.bak"), lock: (0, import_node_path17.join)(dir, "delivery-counters.lock") };
}
function sanitizeCounts(counts) {
  const out = {};
  if (!counts || typeof counts !== "object")
    return out;
  for (const outcome of CLIENT_DELIVERY_OUTCOMES) {
    const byBucket = counts[outcome];
    if (!byBucket || typeof byBucket !== "object")
      continue;
    for (const bucket of CLIENT_DELIVERY_BUCKETS) {
      const n = byBucket[bucket];
      if (typeof n === "number" && Number.isInteger(n) && n > 0) {
        (out[outcome] ??= {})[bucket] = Math.min(n, MAX_COUNT);
      }
    }
  }
  return out;
}
function total(counts) {
  let t = 0;
  for (const o of CLIENT_DELIVERY_OUTCOMES)
    for (const b of CLIENT_DELIVERY_BUCKETS)
      t += counts[o]?.[b] ?? 0;
  return t;
}
function parseState(raw) {
  if (!raw || typeof raw !== "object")
    return null;
  const r = raw;
  const seq = typeof r.seq === "number" && Number.isInteger(r.seq) && r.seq >= 0 ? r.seq : 0;
  let pending = null;
  const p = r.pending;
  if (p && isReportId(p.report_id) && typeof p.seq === "number") {
    const pc = sanitizeCounts(p.counts);
    if (total(pc) > 0)
      pending = { v: 1, report_id: p.report_id, seq: p.seq, counts: pc };
  }
  const rt = raw.retry;
  const retry = pending && rt && typeof rt.attempts === "number" && typeof rt.not_before === "number" ? { attempts: rt.attempts, not_before: rt.not_before } : null;
  return { v: 2, seq, counts: sanitizeCounts(r.counts), pending, retry };
}
function readJson2(file) {
  try {
    if (!(0, import_node_fs15.existsSync)(file))
      return null;
    return parseState(JSON.parse((0, import_node_fs15.readFileSync)(file, "utf8")));
  } catch {
    return null;
  }
}
function load() {
  const { file, bak } = paths();
  return readJson2(file) ?? readJson2(bak) ?? { v: 2, seq: 0, counts: {}, pending: null, retry: null };
}
function save(state) {
  const { dir, file, bak } = paths();
  if (!(0, import_node_fs15.existsSync)(dir))
    (0, import_node_fs15.mkdirSync)(dir, { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  try {
    (0, import_node_fs15.writeFileSync)(tmp, JSON.stringify(state), "utf8");
    if ((0, import_node_fs15.existsSync)(file) && readJson2(file))
      (0, import_node_fs15.copyFileSync)(file, bak);
    (0, import_node_fs15.renameSync)(tmp, file);
  } catch (err) {
    try {
      (0, import_node_fs15.unlinkSync)(tmp);
    } catch {
    }
    throw err;
  }
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function withLock(fn) {
  const { dir, lock } = paths();
  try {
    if (!(0, import_node_fs15.existsSync)(dir))
      (0, import_node_fs15.mkdirSync)(dir, { recursive: true });
  } catch {
    return void 0;
  }
  for (let i = 0; i < LOCK_TRIES; i++) {
    try {
      (0, import_node_fs15.mkdirSync)(lock);
      try {
        return fn();
      } finally {
        try {
          (0, import_node_fs15.rmdirSync)(lock);
        } catch {
        }
      }
    } catch (err) {
      if (err?.code !== "EEXIST")
        return void 0;
      try {
        const seen = (0, import_node_fs15.statSync)(lock).mtimeMs;
        if (Date.now() - seen > LOCK_STALE_MS && (0, import_node_fs15.statSync)(lock).mtimeMs === seen) {
          const away = `${lock}.stale.${process.pid}.${Date.now()}`;
          (0, import_node_fs15.renameSync)(lock, away);
          try {
            (0, import_node_fs15.rmdirSync)(away);
          } catch {
          }
        }
      } catch {
      }
      sleepSync(LOCK_WAIT_MS);
    }
  }
  return void 0;
}
function recordDeliveryOutcome(args, env = process.env) {
  if (!isClientDeliveryReportEnabled(env))
    return;
  try {
    withLock(() => {
      const state = load();
      const outcome = outcomeForStatus(args.status);
      const bucket = bucketForLatency(args.latency_ms);
      const row = state.counts[outcome] ??= {};
      row[bucket] = Math.min((row[bucket] ?? 0) + 1, MAX_COUNT);
      save(state);
    });
  } catch {
  }
}
function readPendingDeliveryReport(env = process.env, nowMs = Date.now()) {
  if (!isClientDeliveryReportEnabled(env))
    return null;
  try {
    return withLock(() => {
      const state = load();
      if (state.pending) {
        if (state.retry && nowMs < state.retry.not_before)
          return null;
        return state.pending;
      }
      if (total(state.counts) === 0)
        return null;
      const taken = {};
      let room = MAX_REPORT_TOTAL;
      for (const o of CLIENT_DELIVERY_OUTCOMES) {
        for (const b of CLIENT_DELIVERY_BUCKETS) {
          const have = state.counts[o]?.[b] ?? 0;
          const n = Math.min(have, room);
          if (n <= 0)
            continue;
          (taken[o] ??= {})[b] = n;
          room -= n;
          if (have - n > 0)
            state.counts[o][b] = have - n;
          else
            delete state.counts[o][b];
        }
        if (state.counts[o] && Object.keys(state.counts[o]).length === 0)
          delete state.counts[o];
      }
      state.seq += 1;
      state.pending = { v: 1, report_id: (0, import_node_crypto4.randomUUID)(), seq: state.seq, counts: taken };
      state.retry = null;
      save(state);
      return state.pending;
    }) ?? null;
  } catch {
    return null;
  }
}
function resolveDeliveryReport(report, disposition, env = process.env, nowMs = Date.now()) {
  if (!report || !isClientDeliveryReportEnabled(env))
    return;
  try {
    withLock(() => {
      const state = load();
      if (state.pending?.report_id !== report.report_id)
        return;
      if (disposition === "accepted" || disposition === "duplicate" || disposition === "rejected_invalid") {
        state.pending = null;
        state.retry = null;
      } else {
        const attempts = (state.retry?.attempts ?? 0) + 1;
        if (attempts >= MAX_REPORT_ATTEMPTS) {
          state.pending = null;
          state.retry = null;
        } else {
          state.retry = { attempts, not_before: nowMs + Math.min(RETRY_BASE_MS * 2 ** (attempts - 1), RETRY_CAP_MS) };
        }
      }
      save(state);
    });
  } catch {
  }
}

// dist/hooks/lib/version.js
var import_fs3 = require("fs");
var import_path2 = require("path");
var import_meta2 = {};
function findPackageJson(startDir) {
  let dir = startDir;
  for (let i = 0; i < 5; i++) {
    const candidate = (0, import_path2.join)(dir, "package.json");
    if ((0, import_fs3.existsSync)(candidate))
      return candidate;
    const parent = (0, import_path2.dirname)(dir);
    if (parent === dir)
      break;
    dir = parent;
  }
  return null;
}
function resolveVersion() {
  try {
    if (typeof __GRAMATR_VERSION__ === "string" && __GRAMATR_VERSION__.length > 0) {
      return __GRAMATR_VERSION__;
    }
    const here = resolveRunningScriptDir(process.argv[1], import_meta2.url);
    if (!here)
      return "0.0.0";
    const pkgPath = findPackageJson(here);
    if (!pkgPath)
      return "0.0.0";
    const pkg = JSON.parse((0, import_fs3.readFileSync)(pkgPath, "utf8"));
    return typeof pkg.version === "string" ? pkg.version : "0.0.0";
  } catch {
    return "0.0.0";
  }
}
var VERSION = resolveVersion();

// dist/hooks/lib/session-root-registry.js
var import_node_fs16 = require("node:fs");
var import_node_path18 = require("node:path");
init_config_runtime();
init_project_state();
var DEFAULT_REGISTRY_TTL_DAYS = 14;
function registryTtlMs() {
  const days = getSessionRegistryTtlDaysFromEnv(DEFAULT_REGISTRY_TTL_DAYS);
  return days * 24 * 60 * 60 * 1e3;
}
function registryDir() {
  return (0, import_node_path18.join)(getHomeDir(), ".gramatr", "sessions");
}
function sessionFileName(sessionId) {
  const safe = sessionId.replace(/[^A-Za-z0-9._-]/g, "");
  if (!safe || safe === "." || safe === "..")
    return null;
  return `${safe}.json`;
}
function sessionRootPath(sessionId) {
  const name = sessionFileName(sessionId);
  if (!name)
    return null;
  return (0, import_node_path18.join)(registryDir(), name);
}
function readRaw(path2) {
  try {
    if (!(0, import_node_fs16.existsSync)(path2))
      return null;
    return JSON.parse((0, import_node_fs16.readFileSync)(path2, "utf8"));
  } catch {
    return null;
  }
}
function readSessionRoot(sessionId) {
  const path2 = sessionRootPath(sessionId);
  if (!path2)
    return null;
  const raw = readRaw(path2);
  if (!raw || typeof raw.project_root !== "string" || raw.project_root.length === 0) {
    return null;
  }
  const ttlMs = registryTtlMs();
  if (ttlMs > 0 && typeof raw.last_seen_at === "string" && raw.last_seen_at.length > 0) {
    const lastSeen = Date.parse(raw.last_seen_at);
    if (Number.isFinite(lastSeen) && Date.now() - lastSeen > ttlMs) {
      try {
        (0, import_node_fs16.rmSync)(path2, { force: true });
      } catch {
      }
      return null;
    }
  }
  if (!(0, import_node_fs16.existsSync)(raw.project_root)) {
    try {
      (0, import_node_fs16.rmSync)(path2, { force: true });
    } catch {
    }
    return null;
  }
  return raw.project_root;
}
function peekSessionRootProjectId(sessionId) {
  const path2 = sessionRootPath(sessionId);
  if (!path2)
    return null;
  const raw = readRaw(path2);
  if (!raw || typeof raw.gramatr_project_id !== "string" || raw.gramatr_project_id.length === 0) {
    return null;
  }
  return raw.gramatr_project_id;
}
function registryDebugDir() {
  const home = getHomeDir() || "/tmp";
  return (0, import_node_path18.join)(home, ".gramatr", "debug");
}
function recordRegistryResolution(resolution, sessionId, clientType) {
  if (resolution === "hit")
    return;
  const sample = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    session_id: sessionId ?? null,
    client_type: clientType ?? null,
    resolution
  };
  try {
    const dir = registryDebugDir();
    if (!(0, import_node_fs16.existsSync)(dir))
      (0, import_node_fs16.mkdirSync)(dir, { recursive: true });
    const jsonlPath = (0, import_node_path18.join)(dir, "registry-resolution.jsonl");
    const line = JSON.stringify(sample);
    let existing = [];
    if ((0, import_node_fs16.existsSync)(jsonlPath)) {
      existing = (0, import_node_fs16.readFileSync)(jsonlPath, "utf8").split("\n").filter((l) => l.trim().length > 0);
    }
    existing.push(line);
    if (existing.length > REGISTRY_SAMPLE_CAP) {
      existing = existing.slice(existing.length - REGISTRY_SAMPLE_CAP);
    }
    (0, import_node_fs16.writeFileSync)(jsonlPath, existing.join("\n") + "\n", "utf8");
  } catch {
  }
}
var REGISTRY_SAMPLE_CAP = 200;
function resolveSessionRoot(opts) {
  const recordedProjectId = opts.sessionId ? peekSessionRootProjectId(opts.sessionId) : null;
  if (opts.sessionId) {
    const hit = readSessionRoot(opts.sessionId);
    if (hit) {
      return hit;
    }
    recordRegistryResolution("miss", opts.sessionId, opts.clientType);
  } else {
    recordRegistryResolution("no_session_id", opts.sessionId, opts.clientType);
  }
  const rawWinner = resolveProjectDir({ cwd: opts.cwd, clientType: opts.clientType });
  const canonical = canonicalizeProjectRoot(rawWinner);
  if (canonical === rawWinner)
    return canonical;
  if (recordedProjectId) {
    const canonicalProjectId = readCommittedProjectId(canonical);
    if (canonicalProjectId && canonicalProjectId !== recordedProjectId) {
      recordRegistryResolution("canonicalization_rejected", opts.sessionId, opts.clientType);
      return rawWinner;
    }
  }
  return canonical;
}
function readCommittedProjectId(dir) {
  try {
    return readProjectState(dir)?.project?.project_id ?? null;
  } catch {
    return null;
  }
}

// dist/hooks/lib/classification-cache.js
var import_node_fs17 = require("node:fs");
var import_node_path20 = require("node:path");

// dist/hooks/lib/hook-state.js
init_config_runtime();
var import_node_path19 = require("node:path");
function getGramatrStateDir() {
  const dir = getGramatrDirFromEnv() || (0, import_node_path19.join)(getHomeDir(), ".gramatr");
  return (0, import_node_path19.join)(dir, ".state");
}

// dist/hooks/lib/classification-cache.js
init_project_state();
var CLASSIFICATION_SUBDIR = "classification";
function classificationCacheKeyPath(sessionId) {
  const name = activeSessionKeyFileName(sessionId);
  if (!name)
    return null;
  return (0, import_node_path20.join)(getGramatrStateDir(), CLASSIFICATION_SUBDIR, name);
}
function setLatestClassification(record) {
  const dest = classificationCacheKeyPath(record.session_id);
  if (!dest)
    return;
  try {
    const dir = (0, import_node_path20.dirname)(dest);
    if (!(0, import_node_fs17.existsSync)(dir))
      (0, import_node_fs17.mkdirSync)(dir, { recursive: true, mode: 448 });
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs17.writeFileSync)(tmp, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 384 });
    (0, import_node_fs17.renameSync)(tmp, dest);
  } catch {
  }
}

// dist/hooks/lib/routing.js
function persistClassificationResult(options) {
  const packet1 = options.route?.packet_1;
  const classification = packet1?.classification || options.route?.classification;
  const executionSummary = packet1?.execution_summary || options.route?.execution_summary;
  const routingSignals = packet1?.routing_signals || options.route?.routing_signals;
  const tokenSavings = packet1?.token_savings || options.route?.token_savings;
  const memoryContext = packet1?.memory_context || options.route?.memory_context;
  setLatestClassification({
    session_id: options.sessionId,
    classifier_model: executionSummary?.classifier_model || null,
    classifier_time_ms: executionSummary?.classifier_time_ms || null,
    tokens_saved: tokenSavings?.total_saved || tokenSavings?.tokens_saved || 0,
    savings_ratio: tokenSavings?.savings_ratio || null,
    effort: classification?.effort_level || null,
    intent: classification?.intent_type || null,
    confidence: classification?.confidence ?? null,
    memory_delivered: memoryContext?.results?.length || null,
    downstream_model: options.downstreamModel || null,
    server_version: executionSummary?.server_version || null,
    stage_timing: executionSummary?.stage_timing ? JSON.stringify(executionSummary.stage_timing) : null,
    recorded_at: Date.now(),
    original_prompt: options.prompt,
    pending_feedback: true,
    feedback_submitted_at: null,
    client_type: options.clientType,
    agent_name: options.agentName,
    memory_tier: null,
    memory_scope: classification?.memory_scope || routingSignals?.memory_scope || null
  });
}

// dist/hooks/lib/packet-cache.js
var import_node_fs18 = require("node:fs");
var import_node_path21 = require("node:path");
init_project_state();
var PACKET_SUBDIR = "packets";
function packetCacheKeyPath(sessionId) {
  const name = activeSessionKeyFileName(sessionId);
  if (!name)
    return null;
  return (0, import_node_path21.join)(getGramatrStateDir(), PACKET_SUBDIR, name);
}
function savePacket(record) {
  const dest = packetCacheKeyPath(record.session_id);
  if (!dest)
    return;
  try {
    const dir = (0, import_node_path21.dirname)(dest);
    if (!(0, import_node_fs18.existsSync)(dir))
      (0, import_node_fs18.mkdirSync)(dir, { recursive: true, mode: 448 });
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs18.writeFileSync)(tmp, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 384 });
    (0, import_node_fs18.renameSync)(tmp, dest);
  } catch {
  }
}

// dist/hooks/lib/process-pin.js
var import_node_crypto5 = require("node:crypto");
var import_node_child_process5 = require("node:child_process");
var import_node_fs19 = require("node:fs");
var import_node_os = require("node:os");
var CLIENT_SESSION_ID_PREFIX = "pin2-";
var CLIENT_SESSION_ID_AGENT_PREFIX = "pin3-";
var SHELL_NAME_RE = /^(sh|bash|zsh|dash|fish|ksh|csh|tcsh|cmd(\.exe)?|powershell(\.exe)?|pwsh(\.exe)?)$/i;
function defaultReadProcStat(pid) {
  return (0, import_node_fs19.readFileSync)(`/proc/${pid}/stat`, "utf8");
}
function defaultReadProcComm(pid) {
  return (0, import_node_fs19.readFileSync)(`/proc/${pid}/comm`, "utf8");
}
function defaultHasProc() {
  return (0, import_node_fs19.existsSync)("/proc/self/stat");
}
function defaultRunPs(args) {
  return (0, import_node_child_process5.execFileSync)("ps", args, { encoding: "utf8", timeout: 2e3 });
}
function defaultReadMachineId() {
  return (0, import_node_fs19.readFileSync)("/etc/machine-id", "utf8");
}
function defaultGetUser() {
  try {
    const name = (0, import_node_os.userInfo)().username;
    if (name)
      return name;
  } catch {
  }
  return process.env.USER ?? process.env.USERNAME ?? "";
}
function parseProcStat(raw) {
  const lastParen = raw.lastIndexOf(")");
  if (lastParen === -1)
    return null;
  const rest = raw.slice(lastParen + 1).trim().split(/\s+/);
  const ppidStr = rest[1];
  const starttimeStr = rest[19];
  if (!ppidStr || !starttimeStr)
    return null;
  const ppid = Number.parseInt(ppidStr, 10);
  if (!Number.isFinite(ppid))
    return null;
  return { ppid, starttime: starttimeStr };
}
function walkLinuxAncestry(startPid, maxHops, readStat, readComm) {
  let pid = startPid;
  let statInfo = null;
  for (let hop = 0; hop <= maxHops; hop++) {
    let stat;
    try {
      stat = readStat(pid);
    } catch {
      return statInfo ? { pid, starttime: statInfo.starttime } : null;
    }
    const parsed = parseProcStat(stat);
    if (!parsed)
      return statInfo ? { pid, starttime: statInfo.starttime } : null;
    statInfo = parsed;
    let comm = "";
    try {
      comm = readComm(pid).trim();
    } catch {
      return { pid, starttime: parsed.starttime };
    }
    if (!SHELL_NAME_RE.test(comm) || hop === maxHops) {
      return { pid, starttime: parsed.starttime };
    }
    pid = parsed.ppid;
  }
  return statInfo ? { pid, starttime: statInfo.starttime } : null;
}
function walkPsAncestry(startPid, maxHops, runPs) {
  let pid = startPid;
  for (let hop = 0; hop <= maxHops; hop++) {
    let out;
    try {
      out = runPs(["-o", "ppid=,comm=,lstart=", "-p", String(pid)]);
    } catch {
      return null;
    }
    const line = out.trim();
    if (!line)
      return null;
    const match = line.match(/^(\d+)\s+(\S+)\s+(.+)$/);
    if (!match)
      return null;
    const [, ppidStr, comm, lstart] = match;
    const ppid = Number.parseInt(ppidStr, 10);
    if (!Number.isFinite(ppid))
      return null;
    if (!SHELL_NAME_RE.test(comm) || hop === maxHops) {
      return { pid, starttime: lstart.trim() };
    }
    pid = ppid;
  }
  return null;
}
function getProcessPin(options = {}) {
  try {
    const platform = options.platform ?? process.platform;
    const startPid = options.startPid ?? process.ppid;
    const maxHops = options.maxWalkHops ?? 3;
    if (!Number.isFinite(startPid) || startPid <= 0)
      return null;
    let ancestor = null;
    const hasProc = options.hasProc ?? defaultHasProc;
    if (platform === "linux" && hasProc()) {
      ancestor = walkLinuxAncestry(startPid, maxHops, options.readProcStat ?? defaultReadProcStat, options.readProcComm ?? defaultReadProcComm);
    } else if (platform === "darwin" || platform === "linux") {
      ancestor = walkPsAncestry(startPid, maxHops, options.runPs ?? defaultRunPs);
    }
    if (!ancestor)
      return null;
    let host = "";
    try {
      host = (options.readMachineId ?? defaultReadMachineId)().trim();
    } catch {
    }
    if (!host) {
      host = (options.getHostname ?? import_node_os.hostname)();
    }
    if (!host)
      return null;
    let user = "";
    try {
      user = (options.getUser ?? defaultGetUser)().trim();
    } catch {
      user = "";
    }
    const agentId = (options.agentId ?? "").trim();
    const raw = agentId ? `${host}|${user}|${ancestor.pid}|${ancestor.starttime}|${agentId}` : `${host}|${user}|${ancestor.pid}|${ancestor.starttime}`;
    const prefix = agentId ? CLIENT_SESSION_ID_AGENT_PREFIX : CLIENT_SESSION_ID_PREFIX;
    const value = `${prefix}${(0, import_node_crypto5.createHash)("sha256").update(raw).digest("hex").slice(0, 32)}`;
    return {
      value,
      pid: ancestor.pid,
      startTime: ancestor.starttime,
      host,
      user,
      ...agentId ? { agentId } : {}
    };
  } catch {
    return null;
  }
}

// dist/bin/ups-route.js
var import_node_crypto6 = require("node:crypto");
init_config_runtime();
var ROUTE_TIMEOUT_MS = 8e3;
var TOKEN_REJECTED_STATUSES = /* @__PURE__ */ new Set([401, 403]);
function resolveUpsRouteProjectDir(input) {
  return resolveSessionRoot({
    sessionId: typeof input.session_id === "string" ? input.session_id : void 0,
    cwd: input.cwd,
    clientType: "claude-code"
  });
}
var RECOVERY_FAILURE_REASONS = {
  no_credential: "no client credential available \u2014 no OAuth token found on disk",
  no_token: "server resolved the session but minted no rest_token",
  // The server did NOT resolve the session, so there was nothing to mint a
  // token for. describeRecoveryFailure() appends what it is waiting for.
  unresolved: "the server could not resolve this session to a project yet, so it issued no session token",
  // #7066 — the server actively rejected the presented credential (401/403).
  // Distinct from `error`: the endpoint is healthy, it is refusing these bytes.
  unauthorized: "the recovery endpoint rejected the presented credential (401/403) \u2014 not a network or server fault",
  error: "network or server error contacting the recovery endpoint"
};
function describeRecoveryFailure(status, needs) {
  if (status === "recovered")
    return void 0;
  const reason = RECOVERY_FAILURE_REASONS[status];
  return status === "unresolved" && needs ? `${reason} (it is waiting for: ${needs})` : reason;
}
function loudRecoveryFailureWarning(reason, status) {
  const detail = reason ? ` (${reason})` : "";
  if (status === "error") {
    return {
      hookSpecificOutput: {
        hookEventName: "UserPromptSubmit",
        additionalContext: `gr\u0101matr: session token refresh did not complete${detail} \u2014 REST surfaces are degraded for this turn and will retry automatically on the next prompt. An agent in this session can also call the \`session_bootstrap\` MCP tool directly with \`recovery: true\` to refresh it immediately.`
      }
    };
  }
  return {
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `gr\u0101matr: session token missing and recovery failed${detail} \u2014 REST surfaces degraded. Run \`/mcp\` in Claude Code to reconnect, or check connectivity to the gr\u0101matr server.`
    }
  };
}
function degradedSurfaceWarning(remoteUrl, now2 = Date.now(), scriptPath = process.argv[1] ?? "", reason, outcomeStatus) {
  if (isCachedMcpOAuthEntryStale(remoteUrl, now2) || outcomeStatus === "unauthorized") {
    try {
      const result = runStaleAuthPurge(remoteUrl);
      if (result.status === "purged") {
        return {
          hookSpecificOutput: {
            hookEventName: "UserPromptSubmit",
            additionalContext: describePurgeOutcome(result, remoteUrl)
          }
        };
      }
    } catch {
      if (scriptPath) {
        return {
          hookSpecificOutput: {
            hookEventName: "UserPromptSubmit",
            additionalContext: buildStaleAuthPurgeInstruction(remoteUrl, scriptPath)
          }
        };
      }
    }
  }
  return loudRecoveryFailureWarning(reason, outcomeStatus);
}
async function selfHealSessionToken(input, projectDir, fetchImpl) {
  const ownPinValue = getProcessPin()?.value;
  const rawSessionId = typeof input.session_id === "string" ? input.session_id : null;
  const clientSessionId = ownPinValue ?? rawSessionId;
  const outcome = await recoverSessionToken({
    projectDir,
    clientSessionId,
    fetchImpl
  });
  try {
    const { recordBootstrapRecovered: recordBootstrapRecovered2 } = await Promise.resolve().then(() => (init_hook_promotion_telemetry(), hook_promotion_telemetry_exports));
    recordBootstrapRecovered2({
      session_id: rawSessionId,
      client_type: "claude-code",
      result: outcome.status
    });
  } catch {
  }
  return {
    file: outcome.status === "recovered" ? outcome.file : null,
    outcome: outcome.status,
    ...outcome.status === "unresolved" ? { needs: outcome.needs } : {}
  };
}
async function maybeRefreshStaleIdentity(input, projectDir, fetchImpl, alreadyRecovered) {
  if (alreadyRecovered)
    return;
  if (!isUserIdentityStale(readCachedUserIdentity()))
    return;
  await selfHealSessionToken(input, projectDir, fetchImpl);
}
function projectPinMismatchWarning(pinnedProjectId, tokenProjectId) {
  return {
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `gr\u0101matr: session token is bound to project ${tokenProjectId} but .gramatr/project.json pins ${pinnedProjectId} \u2014 REST surface withheld this turn to avoid writing into the wrong project. Run \`/mcp\` in Claude Code to re-authenticate and re-mint the session token for the pinned project.`
    }
  };
}
function gitRemoteDriftWarning(cachedRemote, liveRemote) {
  return {
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `gr\u0101matr: the live git remote (${liveRemote}) no longer matches the cached project remote (${cachedRemote}) in .gramatr/git-context.json \u2014 the cached project identity can no longer be trusted, so the REST surface was withheld this turn to avoid arming a write for a stale project. Run \`/mcp\` in Claude Code to re-resolve and re-pin this project to the new remote.`
    }
  };
}
async function enforceProjectPinMatch(input, projectDir, token, fetchImpl) {
  const sessionId = typeof input.session_id === "string" ? input.session_id : null;
  const guard = evaluateArmGuard(projectDir, token.aud);
  if (guard.decision === "prompt_user") {
    recordProjectPinMismatch({
      session_id: sessionId,
      client_type: "claude-code",
      // No trustworthy project ids to report on a git-remote drift — the cached
      // project is exactly what is now suspect. Record the remotes in the
      // id slots so the drift is still diagnosable from the JSONL.
      pinned_project_id: guard.cached,
      token_project_id: guard.live,
      outcome: "git_remote_drift"
    });
    return { warning: gitRemoteDriftWarning(guard.cached, guard.live) };
  }
  if (guard.decision === "proceed") {
    return { session: token };
  }
  const pinnedProjectId = guard.pinnedProjectId;
  const tokenProjectId = guard.tokenProjectId;
  recordProjectPinMismatch({
    session_id: sessionId,
    client_type: "claude-code",
    pinned_project_id: pinnedProjectId,
    token_project_id: tokenProjectId,
    outcome: "detected"
  });
  const minted = await mintSessionRestTokenFromKeyring(projectDir, token.base_url, fetchImpl, Date.now(), token.token, getProcessPin()?.value);
  if (minted.status === "minted" && projectIdFromAud(minted.file.aud) === pinnedProjectId) {
    recordProjectPinMismatch({
      session_id: sessionId,
      client_type: "claude-code",
      pinned_project_id: pinnedProjectId,
      token_project_id: tokenProjectId,
      outcome: "reminted"
    });
    return { session: minted.file };
  }
  recordProjectPinMismatch({
    session_id: sessionId,
    client_type: "claude-code",
    pinned_project_id: pinnedProjectId,
    token_project_id: tokenProjectId,
    outcome: "unrecovered"
  });
  return { warning: projectPinMismatchWarning(pinnedProjectId, tokenProjectId) };
}
async function computeUpsRoute(input, fetchImpl = fetch, projectDirOverride) {
  const prompt = typeof input.prompt === "string" ? input.prompt : "";
  if (!prompt)
    return {};
  const projectDir = projectDirOverride ?? resolveUpsRouteProjectDir(input);
  const remoteUrl = resolveMcpUrl();
  const ownPinValue = getProcessPin()?.value;
  let token = await resolveUsableSessionToken(projectDir, fetchImpl, Date.now(), ownPinValue);
  let selfHealedThisTurn = false;
  if (!token) {
    const restBase = remoteUrl.replace(/\/mcp$/, "");
    const minted = await mintSessionRestTokenFromKeyring(projectDir, restBase, fetchImpl, Date.now(), void 0, ownPinValue);
    if (minted.status === "minted") {
      token = minted.file;
    } else {
      const healed = await selfHealSessionToken(input, projectDir, fetchImpl);
      token = healed.file;
      selfHealedThisTurn = true;
      if (!token) {
        return degradedSurfaceWarning(remoteUrl, void 0, void 0, describeRecoveryFailure(healed.outcome, healed.needs), healed.outcome);
      }
    }
  }
  await maybeRefreshStaleIdentity(input, projectDir, fetchImpl, selfHealedThisTurn);
  const pinCheck = await enforceProjectPinMatch(input, projectDir, token, fetchImpl);
  if ("warning" in pinCheck)
    return pinCheck.warning;
  token = pinCheck.session;
  const routePin = getProcessPin();
  const routeHost = routePin?.host && routePin.host.length > 0 ? routePin.host : null;
  const routeOsUser = routePin?.user && routePin.user.length > 0 ? routePin.user : null;
  const deliveryReport = readPendingDeliveryReport();
  const reqBody = JSON.stringify({
    prompt,
    client_type: "claude-code",
    // Guard against a broken VERSION resolution (falls back to '0.0.0' when no
    // real package.json version is found on the upward walk) poisoning the
    // server's manifest.update_available computation — mirrors routing.ts's
    // client_version guard (#1869).
    ...VERSION && VERSION !== "0.0.0" ? { client_version: VERSION } : {},
    ...typeof input.session_id === "string" && input.session_id.length > 0 ? { client_session_id: input.session_id } : {},
    ...routeHost ? { host: routeHost } : {},
    ...routeOsUser ? { os_user: routeOsUser } : {},
    ...deliveryReport ? { delivery_report: deliveryReport } : {}
  });
  const t0 = Date.now();
  const record = (forToken, status, additionalContext, route) => {
    const latencyMs = Date.now() - t0;
    recordDeliveryOutcome({ status, latency_ms: latencyMs });
    appendHookPromotionSample(buildPromotionSample({
      path: "rest",
      session_id: typeof input.session_id === "string" ? input.session_id : "",
      client_type: "claude-code",
      expected_project_id: projectIdFromAud(forToken.aud),
      status,
      latency_ms: latencyMs,
      route,
      packet_bytes: additionalContext != null ? Buffer.byteLength(additionalContext, "utf8") : null
    }));
  };
  const attemptRoute = async (forToken) => {
    const url = `${apiV1Base(forToken.base_url)}/route`;
    let res;
    try {
      res = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...bearerHeader(forToken),
          ...sessionHeader(forToken)
        },
        body: reqBody,
        signal: AbortSignal.timeout(ROUTE_TIMEOUT_MS)
      });
    } catch (err) {
      const name = err?.name;
      record(forToken, name === "TimeoutError" || name === "AbortError" ? "timeout" : "error", null, null);
      return { kind: "failed" };
    }
    if (!res.ok) {
      record(forToken, "error", null, null);
      return TOKEN_REJECTED_STATUSES.has(res.status) ? { kind: "token_rejected" } : { kind: "failed" };
    }
    let envelope;
    try {
      envelope = await res.json();
    } catch {
      record(forToken, "error", null, null);
      return { kind: "failed" };
    }
    if (deliveryReport && envelope && typeof envelope === "object") {
      const disposition = envelope.delivery_report_disposition;
      resolveDeliveryReport(deliveryReport, typeof disposition === "string" ? disposition : void 0);
    }
    if (envelope && typeof envelope === "object" && "delivery_report_disposition" in envelope) {
      delete envelope.delivery_report_disposition;
    }
    const hookSpecificOutput = envelope?.hookSpecificOutput;
    if (!hookSpecificOutput || typeof hookSpecificOutput.additionalContext !== "string" || hookSpecificOutput.additionalContext.length === 0) {
      record(forToken, "skipped", null, null);
      return { kind: "failed" };
    }
    const additionalContext = hookSpecificOutput.additionalContext;
    let parsedRoute = null;
    try {
      parsedRoute = JSON.parse(additionalContext);
    } catch {
      parsedRoute = null;
    }
    record(forToken, "ok", additionalContext, parsedRoute);
    return { kind: "ok", envelope, route: parsedRoute };
  };
  let attempt = await attemptRoute(token);
  if (attempt.kind === "token_rejected") {
    let minted = await mintSessionRestTokenFromKeyring(projectDir, token.base_url, fetchImpl, Date.now(), token.token, ownPinValue);
    if (minted.status === "error") {
      await new Promise((r) => setTimeout(r, 100 + Math.floor(Math.random() * 300)));
      minted = await mintSessionRestTokenFromKeyring(projectDir, token.base_url, fetchImpl, Date.now(), token.token, ownPinValue);
    }
    let refreshed;
    if (minted.status === "minted") {
      refreshed = minted.file;
    } else {
      const healed = await selfHealSessionToken(input, projectDir, fetchImpl);
      if (!healed.file) {
        return degradedSurfaceWarning(remoteUrl, void 0, void 0, describeRecoveryFailure(healed.outcome, healed.needs), healed.outcome);
      }
      refreshed = healed.file;
    }
    token = refreshed;
    attempt = await attemptRoute(token);
    if (attempt.kind !== "ok") {
      return degradedSurfaceWarning(remoteUrl);
    }
  }
  if (attempt.kind !== "ok") {
    return {};
  }
  try {
    const rawSessionId = typeof input.session_id === "string" ? input.session_id : "unknown";
    const agentId = typeof input.agent_id === "string" ? input.agent_id : void 0;
    let stateKey = rawSessionId;
    try {
      stateKey = getProcessPin({ agentId })?.value ?? rawSessionId;
    } catch {
      stateKey = rawSessionId;
    }
    persistClassificationResult({
      sessionId: stateKey,
      prompt: prompt.slice(0, 500),
      route: attempt.route,
      downstreamModel: getClaudeModelFromEnv(),
      clientType: "claude-code",
      agentName: "Claude Code"
    });
    const hookSpecificOutputForPacket = attempt.envelope?.hookSpecificOutput;
    const packetPayload = hookSpecificOutputForPacket?.additionalContext;
    if (typeof packetPayload === "string" && packetPayload.length > 0) {
      savePacket({
        id: attempt.route?.manifest?.interaction_id ?? (0, import_node_crypto6.randomUUID)(),
        session_id: stateKey,
        project_id: projectIdFromAud(token.aud),
        effort: attempt.route?.classification?.effort_level ?? null,
        intent: attempt.route?.classification?.intent_type ?? null,
        created_at: Date.now(),
        payload: packetPayload
      });
    }
  } catch {
  }
  if ("turn_id" in attempt.envelope) {
    delete attempt.envelope.turn_id;
  }
  await reconcileServerVersion(input, projectDir, attempt.route, fetchImpl, token);
  return attempt.envelope;
}
async function reconcileServerVersion(input, projectDir, route, fetchImpl, currentToken) {
  const observed = extractServerVersion(route);
  if (!observed)
    return;
  const lastSeen = readLastSeenServerVersion(projectDir);
  if (isServerVersionChange(lastSeen, observed)) {
    const minted = await mintSessionRestTokenFromKeyring(projectDir, currentToken.base_url, fetchImpl, Date.now(), currentToken.token, getProcessPin()?.value);
    if (minted.status !== "minted") {
      await selfHealSessionToken(input, projectDir, fetchImpl);
    }
  }
  if (lastSeen !== observed) {
    writeLastSeenServerVersion(projectDir, observed);
  }
}
async function readStdinJson() {
  const chunks = [];
  await new Promise((resolve4) => {
    const t = setTimeout(resolve4, 1e3);
    process.stdin.on("data", (c) => chunks.push(c));
    process.stdin.on("end", () => {
      clearTimeout(t);
      resolve4();
    });
    process.stdin.on("error", () => {
      clearTimeout(t);
      resolve4();
    });
    process.stdin.resume();
  });
  try {
    const raw = Buffer.concat(chunks).toString("utf8").trim();
    if (!raw)
      return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
async function main() {
  const input = await readStdinJson();
  const payload = await computeUpsRoute(input);
  process.stdout.write(JSON.stringify(payload));
}
function runPurgeCli(remoteUrl) {
  try {
    const result = runStaleAuthPurge(remoteUrl);
    process.stdout.write(describePurgeOutcome(result, remoteUrl));
    process.exit(0);
  } catch (err) {
    process.stderr.write(`gr\u0101matr: could not purge stale credential \u2014 ${err.message}. Your credentials file (and any backup) is intact; no partial write occurred.
`);
    process.exit(1);
  }
}
if (process.env.GRAMATR_UPS_ROUTE_NO_AUTOSTART !== "1") {
  const purgeRemote = process.env[PURGE_CLI_ENV];
  if (purgeRemote) {
    runPurgeCli(purgeRemote);
  } else {
    main().catch(() => process.stdout.write("{}"));
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  computeUpsRoute,
  degradedSurfaceWarning,
  gitRemoteDriftWarning,
  loudRecoveryFailureWarning,
  main,
  projectPinMismatchWarning
});
