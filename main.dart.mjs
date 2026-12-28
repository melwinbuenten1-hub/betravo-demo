// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.getInt16),
      AD: x0 => x0.devicePixelRatio,
      AE: x0 => x0.documentElement,
      AF: x0 => x0.clientY,
      AG: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      AH: (a, l) => a.length = l,
      AI: () => Date.now(),
      AJ: (x0,x1) => { x0.value = x1 },
      AK: x0 => x0.click(),
      AL: x0 => x0.adresseUebernehmen(),
      AM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AN: (x0,x1) => { x0.width = x1 },
      AO: (x0,x1) => { x0.href = x1 },
      AP: (x0,x1) => x0.render(x1),
      AQ: (x0,x1) => { x0.volume = x1 },
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: o => o instanceof Uint8ClampedArray,
      BD: x0 => x0.height,
      BE: x0 => x0.computedStyleMap(),
      BF: x0 => x0.clientX,
      BG: (a, s, e) => a.slice(s, e),
      BH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      BI: () => 1000 * performance.now(),
      BJ: x0 => x0.value,
      BK: (x0,x1) => x0.item(x1),
      BL: x0 => new SpeechSynthesisUtterance(x0),
      BM: (x0,x1) => { x0.onerror = x1 },
      BN: x0 => x0.style,
      BO: () => globalThis.document,
      BP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BQ: (x0,x1) => { x0.rate = x1 },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      CD: x0 => x0.width,
      CE: (x0,x1) => x0.get(x1),
      CF: x0 => x0.changedTouches,
      CG: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      CH: x0 => x0.history,
      CI: (x0,x1) => x0.requestAnimationFrame(x1),
      CJ: x0 => x0.selectionDirection,
      CK: x0 => x0.arrayBuffer(),
      CL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CM: (x0,x1) => { x0.onsuccess = x1 },
      CN: x0 => x0.sheet,
      CO: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      CP: (x0,x1) => x0.toBlob(x1),
      CQ: (x0,x1) => { x0.voice = x1 },
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: x0 => x0.screen,
      DE: (o, p) => p in o,
      DF: x0 => x0.key,
      DG: x0 => x0.arrayBuffer(),
      DH: x0 => x0.href,
      DI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DJ: x0 => x0.selectionStart,
      DK: x0 => x0.name,
      DL: (x0,x1) => x0.speak(x1),
      DM: x0 => x0.result,
      DN: x0 => x0.head,
      DO: (x0,x1) => ({files: x0,text: x1}),
      DP: x0 => x0.cleanup(),
      DQ: x0 => x0.name,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      EE: (x0,x1) => { x0.textContent = x1 },
      EF: x0 => x0.identifier,
      EG: (x0,x1) => x0.transferFromImageBitmap(x1),
      EH: x0 => x0.location,
      EI: x0 => x0.now(),
      EJ: x0 => x0.selectionEnd,
      EK: x0 => x0.length,
      EL: (x0,x1) => { x0.onstart = x1 },
      EM: (x0,x1,x2) => x0.transaction(x1,x2),
      EN: () => globalThis.document,
      EO: (x0,x1) => ({files: x0,title: x1}),
      EP: x0 => x0.destroy(),
      EQ: (x0,x1) => { x0.lang = x1 },
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: x0 => x0.tabIndex,
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.touches,
      FG: x0 => x0.rasterEndMilliseconds,
      FH: (handle) => clearInterval(handle),
      FI: x0 => x0.performance,
      FJ: x0 => x0.value,
      FK: x0 => x0.files,
      FL: (x0,x1) => { x0.voice = x1 },
      FM: (x0,x1) => x0.objectStore(x1),
      FN: x0 => x0.starten(),
      FO: x0 => ({files: x0}),
      FP: x0 => x0.height,
      FQ: x0 => x0.pause(),
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: (x0,x1) => x0.contains(x1),
      GE: x0 => x0.matches,
      GF: x0 => x0.pressure,
      GG: x0 => x0.rasterStartMilliseconds,
      GH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      GI: (x0,x1,x2) => x0.slice(x1,x2),
      GJ: x0 => x0.selectionDirection,
      GK: (x0,x1) => { x0.multiple = x1 },
      GL: x0 => x0.getVoices(),
      GM: (x0,x1,x2) => x0.open(x1,x2),
      GN: () => globalThis.betravoInstall,
      GO: (x0,x1) => ({title: x0,text: x1}),
      GP: x0 => x0.width,
      GQ: x0 => x0.cancel(),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.activeElement,
      HE: (x0,x1) => x0.matchMedia(x1),
      HF: x0 => x0.tiltY,
      HG: x0 => x0.imageBitmaps,
      HH: () => Date.now(),
      HI: (x0,x1) => x0.decode(x1),
      HJ: x0 => x0.selectionStart,
      HK: (x0,x1) => { x0.accept = x1 },
      HL: x0 => x0.name,
      HM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HN: x0 => x0.iphone,
      HO: x0 => ({text: x0}),
      HP: x0 => x0.promise,
      HQ: x0 => x0.resume(),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.parentNode,
      IE: x0 => x0.matches,
      IF: x0 => x0.tiltX,
      IG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      IH: () => new Array(),
      II: (x0,x1) => x0.adoptText(x1),
      IJ: x0 => x0.selectionEnd,
      IK: (x0,x1) => { x0.type = x1 },
      IL: x0 => x0.lang,
      IM: (x0,x1) => { x0.onupgradeneeded = x1 },
      IN: x0 => x0.angeboten,
      IO: () => ({}),
      IP: (x0,x1) => { x0.viewport = x1 },
      IQ: (x0,x1) => x0.speak(x1),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.tagName,
      JE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      JF: x0 => x0.pointerType,
      JG: (x0,x1) => { x0.height = x1 },
      JH: (x0,x1) => new WebSocket(x0,x1),
      JI: x0 => x0.first(),
      JJ: (x0,x1) => { x0.name = x1 },
      JK: () => globalThis.document,
      JL: (x0,x1) => { x0.pitch = x1 },
      JM: (x0,x1) => x0.createObjectStore(x1),
      JN: x0 => x0.installiert,
      JO: (x0,x1,x2) => new File(x0,x1,x2),
      JP: (x0,x1) => { x0.canvasContext = x1 },
      JQ: (x0,x1) => { x0.text = x1 },
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.target,
      KE: f => f.dartFunction,
      KF: x0 => x0.pointerId,
      KG: (x0,x1) => { x0.width = x1 },
      KH: x0 => x0.reason,
      KI: x0 => x0.next(),
      KJ: (x0,x1) => { x0.placeholder = x1 },
      KK: x0 => x0.close(),
      KL: (x0,x1) => { x0.rate = x1 },
      KM: () => globalThis.indexedDB,
      KN: x0 => x0.eigenesFenster,
      KO: (x0,x1) => { x0.type = x1 },
      KP: (x0,x1) => { x0.width = x1 },
      KQ: () => new SpeechSynthesisUtterance(),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientY,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: x0 => x0.getCoalescedEvents(),
      LG: x0 => x0.convertToBlob(),
      LH: x0 => x0.code,
      LI: x0 => x0.current(),
      LJ: (x0,x1) => { x0.autocomplete = x1 },
      LK: (o, p, v) => o[p] = v,
      LL: (x0,x1) => { x0.lang = x1 },
      LM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      LO: x0 => x0.userAgent,
      LP: x0 => x0.width,
      LQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.clientX,
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MF: s => s.trimLeft(),
      MG: (x0,x1,x2) => new ImageData(x0,x1,x2),
      MH: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      MI: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      MJ: (x0,x1) => { x0.type = x1 },
      MK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      ML: x0 => x0.resume(),
      MM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MN: (x0,x1) => { x0.beiAenderung = x1 },
      MO: () => new webkitSpeechRecognition(),
      MP: (x0,x1) => { x0.height = x1 },
      MQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.addEventListener(x1,x2),
      NE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      NF: s => s.toUpperCase(),
      NG: (x0,x1) => x0.getContext(x1),
      NH: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      NI: x0 => x0.v8BreakIterator,
      NJ: (x0,x1) => { x0.name = x1 },
      NK: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      NL: x0 => x0.cancel(),
      NM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NN: (x0,x1) => x0.anmeldenBetreiber(x1),
      NO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NP: x0 => x0.height,
      NQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      OE: (o, i) => o[i],
      OF: x0 => x0.pop(),
      OG: (x0,x1) => new OffscreenCanvas(x0,x1),
      OH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OI: () => globalThis.Intl,
      OJ: (x0,x1) => { x0.placeholder = x1 },
      OK: (x0,x1) => x0.createImageBitmap(x1),
      OL: x0 => x0.pending,
      OM: (x0,x1,x2) => x0.put(x1,x2),
      ON: (x0,x1,x2) => x0.insertBefore(x1,x2),
      OO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OP: (x0,x1) => { x0.scale = x1 },
      OQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (x0,x1) => x0.closest(x1),
      PE: o => o.length,
      PF: x0 => x0.flags,
      PG: x0 => x0.allocationSize(),
      PH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PI: (x0,x1) => x0.segment(x1),
      PJ: (x0,x1) => { x0.scrollTop = x1 },
      PK: x0 => new Blob(x0),
      PL: x0 => x0.speaking,
      PM: (x0,x1) => { x0.onabort = x1 },
      PN: x0 => x0.id,
      PO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PP: x0 => x0.numPages,
      PQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      QE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      QF: (a, s) => a.join(s),
      QG: (x0,x1) => x0.copyTo(x1),
      QH: (o, t) => typeof o === t,
      QI: x0 => x0.index,
      QJ: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      QK: x0 => x0.close(),
      QL: () => globalThis.speechSynthesis,
      QM: (x0,x1) => { x0.onerror = x1 },
      QN: x0 => x0.offsetHeight,
      QO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QP: x0 => x0.promise,
      QQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: (handle) => clearTimeout(handle),
      RE: x0 => x0.language,
      RF: (x0,x1) => x0.error(x1),
      RG: (x0,x1) => { x0.height = x1 },
      RH: x0 => x0.data,
      RI: x0 => x0.next(),
      RJ: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      RK: (x0,x1) => { x0.src = x1 },
      RL: (d, precision) => d.toPrecision(precision),
      RM: (x0,x1) => { x0.oncomplete = x1 },
      RN: x0 => x0.offsetWidth,
      RO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RP: (x0,x1) => { x0.cMapPacked = x1 },
      RQ: (x0,x1) => { x0.onboundary = x1 },
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.maxTouchPoints,
      SE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      SF: () => globalThis.console,
      SG: (x0,x1) => { x0.width = x1 },
      SH: (x0,x1,x2) => x0.close(x1,x2),
      SI: x0 => x0.value,
      SJ: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      SK: x0 => x0.duration,
      SL: x0 => x0.pause(),
      SM: (x0,x1) => x0.delete(x1),
      SN: x0 => x0.stopPropagation(),
      SO: (x0,x1) => { x0.onnomatch = x1 },
      SP: (x0,x1) => { x0.cMapUrl = x1 },
      SQ: (x0,x1) => { x0.onerror = x1 },
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: x0 => x0.platform,
      TE: () => globalThis.window.FinalizationRegistry,
      TF: s => s.trimRight(),
      TG: (x0,x1) => x0.toDataURL(x1),
      TH: (x0,x1) => x0.close(x1),
      TI: x0 => x0.done,
      TJ: x0 => x0.keyCode,
      TK: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      TL: x0 => globalThis.URL.createObjectURL(x0),
      TM: (x0,x1) => x0.get(x1),
      TN: x0 => x0.disabled,
      TO: (x0,x1) => { x0.onend = x1 },
      TP: (x0,x1) => { x0.data = x1 },
      TQ: (x0,x1) => { x0.onresume = x1 },
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      UE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UF: x0 => x0.blur(),
      UG: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      UH: x0 => x0.close(),
      UI: (o, m, a) => o[m].apply(o, a),
      UJ: (x0,x1) => x0.scrollIntoView(x1),
      UK: (x0,x1) => x0.decode(x1),
      UL: x0 => new Audio(x0),
      UM: () => new AudioContext(),
      UN: (x0,x1) => { x0.min = x1 },
      UO: (x0,x1) => { x0.onspeechstart = x1 },
      UP: (x0,x1) => x0.querySelector(x1),
      UQ: (x0,x1) => { x0.onpause = x1 },
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: Date.now,
      VE: x0 => new window.FinalizationRegistry(x0),
      VF: x0 => x0.button,
      VG: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      VH: (x0,x1) => x0.send(x1),
      VI: x0 => x0.iterator,
      VJ: x0 => x0.multiViewEnabled,
      VK: x0 => x0.image,
      VL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      VM: (x0,x1) => x0.getUserMedia(x1),
      VN: (x0,x1) => { x0.max = x1 },
      VO: (x0,x1) => { x0.onstart = x1 },
      VP: (x0,x1) => { x0.id = x1 },
      VQ: (x0,x1) => { x0.onend = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (x0,x1) => x0.contains(x1),
      WE: (x0,x1) => x0.unregister(x1),
      WF: (x0,x1) => x0.prepend(x1),
      WG: (x0,x1) => x0.getContext(x1),
      WH: x0 => x0.readyState,
      WI: () => globalThis.Symbol,
      WJ: (x0,x1) => x0.replaceWith(x1),
      WK: x0 => x0.close(),
      WL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      WM: x0 => x0.getTracks(),
      WN: (x0,x1) => { x0.disabled = x1 },
      WO: (x0,x1) => { x0.onerror = x1 },
      WP: x0 => globalThis.URL.revokeObjectURL(x0),
      WQ: (x0,x1) => { x0.onstart = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: (decoder, codeUnits) => decoder.decode(codeUnits),
      XE: x0 => x0.preventDefault(),
      XF: x0 => x0.parentElement,
      XG: x0 => x0.document,
      XH: (x0,x1) => { x0.binaryType = x1 },
      XI: (x0,x1) => new Intl.Segmenter(x0,x1),
      XJ: (x0,x1) => { x0.className = x1 },
      XK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      XL: x0 => x0.play(),
      XM: x0 => x0.stop(),
      XN: (x0,x1) => { x0.scrollLeft = x1 },
      XO: x0 => x0.error,
      XP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XQ: x0 => x0.localService,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: true}),
      YE: x0 => x0.parent,
      YF: x0 => x0.innerHeight,
      YG: x0 => x0.displayHeight,
      YH: x0 => new BroadcastChannel(x0),
      YI: x0 => x0.Segmenter,
      YJ: (x0,x1) => { x0.tabIndex = x1 },
      YK: x0 => new window.ImageDecoder(x0),
      YL: x0 => globalThis.URL.revokeObjectURL(x0),
      YM: x0 => x0.resume(),
      YN: (x0,x1) => { x0.spellcheck = x1 },
      YO: x0 => x0.stop(),
      YP: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      YQ: x0 => x0.voice,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: () => new TextDecoder("utf-8", {fatal: false}),
      ZE: x0 => x0.timeStamp,
      ZF: x0 => x0.innerWidth,
      ZG: x0 => x0.format,
      ZH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZI: () => new TextDecoder(),
      ZJ: (x0,x1) => { x0.action = x1 },
      ZK: x0 => x0.name,
      ZL: (x0,x1) => { x0.onerror = x1 },
      ZM: x0 => x0.createAnalyser(),
      ZN: (x0,x1) => { x0.disabled = x1 },
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZP: x0 => x0.size,
      ZQ: (x0,x1) => x0.appendChild(x1),
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: (x0,x1) => x0.hasAttribute(x1),
      aF: x0 => x0.height,
      aG: x0 => x0.height,
      aH: x0 => x0.close(),
      aI: x0 => x0.debugSkipFontRetryDelay,
      aJ: (x0,x1) => { x0.method = x1 },
      aK: x0 => x0.repetitionCount,
      aL: (x0,x1) => { x0.onended = x1 },
      aM: (x0,x1) => x0.createMediaStreamSource(x1),
      aN: x0 => x0.canvasKitMaximumSurfaces,
      aO: x0 => x0.start(),
      aP: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      aQ: x0 => x0.onLine,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: x0 => x0.type,
      bF: x0 => x0.width,
      bG: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      bH: (x0,x1) => x0.postMessage(x1),
      bI: x0 => x0.status,
      bJ: (x0,x1) => { x0.noValidate = x1 },
      bK: x0 => x0.frameCount,
      bL: (x0,x1) => { x0.playbackRate = x1 },
      bM: (x0,x1) => x0.connect(x1),
      bN: x0 => x0.nextSibling,
      bO: (x0,x1) => { x0.lang = x1 },
      bP: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      bQ: x0 => x0.extraAssets,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: (x0,x1) => x0.getModifierState(x1),
      cF: x0 => x0.clientHeight,
      cG: x0 => x0.data,
      cH: (x0,x1) => { x0.onmessage = x1 },
      cI: x0 => x0.arrayBuffer(),
      cJ: x0 => x0.click(),
      cK: x0 => x0.selectedTrack,
      cL: (x0,x1) => x0.postMessage(x1),
      cM: (x0,x1) => x0.getFloatTimeDomainData(x1),
      cN: (x0,x1) => x0.debug(x1),
      cO: (x0,x1) => { x0.continuous = x1 },
      cP: x0 => x0.height,
      cQ: x0 => x0.fontManifest,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.buttons,
      dF: x0 => x0.clientWidth,
      dG: x0 => x0.naturalHeight,
      dH: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      dI: (x0,x1) => x0.fetch(x1),
      dJ: (x0,x1) => x0.getElementsByClassName(x1),
      dK: x0 => x0.completed,
      dL: (x0,x1) => new Worker(x0,x1),
      dM: (x0,x1) => { x0.fftSize = x1 },
      dN: x0 => x0.hostElement,
      dO: (x0,x1) => { x0.interimResults = x1 },
      dP: x0 => x0.width,
      dQ: x0 => x0.assetManifest,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.ctrlKey,
      eF: x0 => x0.isConnected,
      eG: x0 => x0.naturalWidth,
      eH: o => Object.keys(o),
      eI: x0 => x0.fontFallbackBaseUrl,
      eJ: (x0,x1) => x0.dispatchEvent(x1),
      eK: x0 => x0.ready,
      eL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eM: () => globalThis.navigator.mediaDevices,
      eN: x0 => x0.location,
      eO: (x0,x1) => { x0.onresult = x1 },
      eP: (x0,x1) => { x0.src = x1 },
      eQ: x0 => x0.buildConfig,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.getBoundingClientRect(),
      fF: x0 => x0.head,
      fG: x0 => x0.displayWidth,
      fH: (a, i) => a.splice(i, 1)[0],
      fI: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      fJ: (x0,x1) => x0.createEvent(x1),
      fK: x0 => x0.tracks,
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fM: x0 => x0.close(),
      fN: (x0,x1) => x0.getModifierState(x1),
      fO: (x0,x1) => x0.item(x1),
      fP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fQ: x0 => x0.length,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.y,
      gF: (x0,x1) => { x0.content = x1 },
      gG: x0 => x0.width,
      gH: () => new AbortController(),
      gI: x0 => x0.history,
      gJ: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      gK: () => globalThis.window.ImageDecoder,
      gL: x0 => x0.terminate(),
      gM: x0 => x0.currentTime,
      gN: x0 => x0.metaKey,
      gO: (x0,x1) => x0.item(x1),
      gP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gQ: x0 => x0.getReader(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.x,
      hF: (x0,x1) => { x0.name = x1 },
      hG: x0 => new Uint8Array(x0),
      hH: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      hI: x0 => x0.search,
      hJ: x0 => x0.readText(),
      hK: () => new FileReader(),
      hL: (x0,x1) => { x0.onerror = x1 },
      hM: (x0,x1) => x0.createElement(x1),
      hN: x0 => x0.altKey,
      hO: x0 => x0.confidence,
      hP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hQ: x0 => x0.value,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i, v) => a[i] = v,
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.top,
      iF: (x0,x1) => x0.removeChild(x1),
      iG: (x0,x1,x2) => x0.set(x1,x2),
      iH: (x0,x1) => globalThis.fetch(x0,x1),
      iI: x0 => x0.location,
      iJ: x0 => x0.clipboard,
      iK: (x0,x1) => x0.readAsArrayBuffer(x1),
      iL: (x0,x1) => { x0.onmessage = x1 },
      iM: (x0,x1) => x0.append(x1),
      iN: x0 => x0.ctrlKey,
      iO: x0 => x0.transcript,
      iP: (x0,x1) => { x0.onerror = x1 },
      iQ: x0 => x0.done,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: (a, i) => a[i],
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.left,
      jF: x0 => x0.firstChild,
      jG: x0 => x0.buffer,
      jH: (x0,x1) => x0.get(x1),
      jI: x0 => x0.pathname,
      jJ: (x0,x1) => x0.writeText(x1),
      jK: x0 => x0.result,
      jL: x0 => x0.text,
      jM: (x0,x1,x2) => x0.insertRule(x1,x2),
      jN: x0 => x0.isComposing,
      jO: x0 => x0.length,
      jP: (x0,x1) => { x0.oncancel = x1 },
      jQ: x0 => x0.read(),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setUint8),
      kC: a => a.length,
      kD: x0 => x0.body,
      kE: x0 => x0.scrollTop,
      kF: x0 => x0.viewConstraints,
      kG: x0 => x0.wasmMemory,
      kH: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      kI: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      kJ: x0 => x0.unlock(),
      kK: () => new XMLHttpRequest(),
      kL: x0 => x0.huelle,
      kM: (x0,x1) => x0.add(x1),
      kN: x0 => x0.code,
      kO: x0 => x0.length,
      kP: (x0,x1) => { x0.onchange = x1 },
      kQ: x0 => x0.body,
      l: x0 => new Array(x0),
      lB: (t, s) => t.set(s),
      lC: (x0,x1) => x0.test(x1),
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.offsetTop,
      lF: x0 => x0.hostElement,
      lG: () => globalThis.window._flutter_skwasmInstance,
      lH: (x0,x1) => x0.forEach(x1),
      lI: x0 => x0.state,
      lJ: (x0,x1) => x0.lock(x1),
      lK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      lL: x0 => x0.id,
      lM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lN: x0 => x0.repeat,
      lO: x0 => x0.results,
      lP: x0 => x0.type,
      lQ: x0 => x0.assetBase,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      mC: x0 => x0.userAgent,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.scrollLeft,
      mF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mG: (x0,x1) => x0.removeItem(x1),
      mH: x0 => x0.name,
      mI: x0 => x0.hash,
      mJ: x0 => x0.orientation,
      mK: x0 => x0.send(),
      mL: x0 => x0.wav,
      mM: (x0,x1,x2) => x0.addEventListener(x1,x2),
      mN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mO: (x0,x1) => x0.getElementById(x1),
      mP: x0 => x0.lastModified,
      mQ: x0 => x0.loader,
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      nC: x0 => x0.navigator,
      nD: (a, l) => a.length = l,
      nE: x0 => x0.offsetLeft,
      nF: x0 => ({runApp: x0}),
      nG: x0 => x0.localStorage,
      nH: x0 => x0.statusText,
      nI: x0 => x0.state,
      nJ: (x0,x1) => x0.querySelector(x1),
      nK: x0 => x0.type,
      nL: x0 => x0.p,
      nM: x0 => x0.preventDefault(),
      nN: (x0,x1) => x0.canShare(x1),
      nO: (x0,x1,x2) => x0.setAttribute(x1,x2),
      nP: x0 => x0.name,
      nQ: () => globalThis._flutter,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      oC: Function.prototype.call.bind(String.prototype.toLowerCase),
      oD: x0 => x0.disconnect(),
      oE: x0 => x0.offsetParent,
      oF: (map, o, v) => map.set(o, v),
      oG: () => globalThis.window,
      oH: x0 => x0.url,
      oI: (x0,x1) => x0.go(x1),
      oJ: (x0,x1) => { x0.title = x1 },
      oK: x0 => x0.response,
      oL: x0 => x0.typ,
      oM: x0 => x0.createRange(),
      oN: (x0,x1) => x0.share(x1),
      oO: (x0,x1) => x0.append(x1),
      oP: (x0,x1) => x0.item(x1),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.setUint32),
      pC: Object.is,
      pD: x0 => new Intl.Locale(x0),
      pE: x0 => x0.offsetY,
      pF: () => new WeakMap(),
      pG: (x0,x1) => x0.key(x1),
      pH: x0 => x0.status,
      pI: (x0,x1) => x0.querySelectorAll(x1),
      pJ: (x0,x1) => x0.vibrate(x1),
      pK: (x0,x1) => { x0.responseType = x1 },
      pL: x0 => x0.data,
      pM: (x0,x1) => x0.selectNode(x1),
      pN: x0 => x0.message,
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pP: x0 => x0.length,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getUint32),
      qC: x0 => x0.vendor,
      qD: x0 => x0.region,
      qE: x0 => x0.offsetX,
      qF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      qG: x0 => x0.length,
      qH: x0 => x0.getReader(),
      qI: (d, digits) => d.toFixed(digits),
      qJ: x0 => x0.content,
      qK: x0 => x0.vendor,
      qL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qM: x0 => x0.getSelection(),
      qN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      qO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      qP: x0 => x0.files,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => x0.createTextNode(x1),
      rD: x0 => x0.script,
      rE: (o, p, r) => o.replace(p, () => r),
      rF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      rG: (x0,x1,x2) => x0.setItem(x1,x2),
      rH: x0 => x0.read(),
      rI: x0 => x0.maxHeight,
      rJ: x0 => new WeakRef(x0),
      rK: x0 => x0.navigator,
      rL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rM: x0 => x0.removeAllRanges(),
      rN: (x0,x1) => x0.createElement(x1),
      rO: (x0,x1) => { x0.target = x1 },
      rP: x0 => x0.target,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.setInt32),
      sC: (x0,x1) => { x0.id = x1 },
      sD: x0 => x0.language,
      sE: (o, p, r) => o.replaceAll(p, () => r),
      sF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      sG: x0 => x0.persisted(),
      sH: x0 => x0.value,
      sI: x0 => x0.maxWidth,
      sJ: x0 => x0.deref(),
      sK: x0 => globalThis.URL.createObjectURL(x0),
      sL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sM: (x0,x1) => x0.addRange(x1),
      sN: x0 => x0.click(),
      sO: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      sP: (x0,x1) => x0.replaceChildren(x1),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getInt32),
      tC: (x0,x1) => { x0.nonce = x1 },
      tD: x0 => x0.languages,
      tE: x0 => x0.deltaMode,
      tF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      tG: x0 => x0.persist(),
      tH: x0 => x0.done,
      tI: x0 => x0.minHeight,
      tJ: () => globalThis.WeakRef,
      tK: x0 => ({type: x0}),
      tL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      tM: () => globalThis.window,
      tN: x0 => x0.remove(),
      tO: (x0,x1) => { x0.innerHTML = x1 },
      tP: (x0,x1) => { x0.accept = x1 },
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      uC: x0 => x0.nonce,
      uD: (x0,x1) => x0.observe(x1),
      uE: x0 => x0.deltaY,
      uF: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      uG: x0 => x0.storage,
      uH: x0 => x0.cancel(),
      uI: x0 => x0.minWidth,
      uJ: (a, i) => a.splice(i, 1),
      uK: (x0,x1) => new Blob(x0,x1),
      uL: () => globalThis.window,
      uM: (x0,x1) => { x0.innerText = x1 },
      uN: (o, a) => o + a,
      uO: x0 => x0.document,
      uP: (x0,x1) => { x0.multiple = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint16Array,
      vC: () => globalThis.window.flutterConfiguration,
      vD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vE: x0 => x0.deltaX,
      vF: (map, o) => map.get(o),
      vG: () => globalThis.navigator,
      vH: x0 => x0.body,
      vI: (x0,x1) => x0.removeProperty(x1),
      vJ: a => a.pop(),
      vK: x0 => x0.abmelden(),
      vL: x0 => x0.preventDefault(),
      vM: x0 => x0.offsetY,
      vN: x0 => x0.children,
      vO: () => ({}),
      vP: (x0,x1) => { x0.type = x1 },
      w: (l, r) => l === r,
      wB: Function.prototype.call.bind(DataView.prototype.setUint16),
      wC: (x0,x1) => x0.attachShadow(x1),
      wD: x0 => new ResizeObserver(x0),
      wE: x0 => x0.wheelDeltaY,
      wF: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      wG: (x0,x1) => x0.getItem(x1),
      wH: x0 => x0.headers,
      wI: (x0,x1) => x0.add(x1),
      wJ: (x0,x1) => x0.createElement(x1),
      wK: () => globalThis.betravoPush,
      wL: x0 => x0.files,
      wM: x0 => x0.offsetX,
      wN: x0 => x0.body,
      wO: x0 => globalThis.pdfjsLib.getDocument(x0),
      wP: x0 => x0.lang,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.getUint16),
      xC: (x0,x1) => x0.createElement(x1),
      xD: (x0,x1) => x0.getPropertyValue(x1),
      xE: x0 => x0.wheelDeltaX,
      xF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      xG: (x0,x1) => x0.getRandomValues(x1),
      xH: x0 => x0.signal,
      xI: x0 => x0.data,
      xJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xK: x0 => x0.moeglich(),
      xL: x0 => x0.dataTransfer,
      xM: x0 => x0.button,
      xN: (x0,x1) => { x0.download = x1 },
      xO: (x0,x1) => x0.getContext(x1),
      xP: x0 => x0.getVoices(),
      y: () => globalThis.Math,
      yB: o => o instanceof Int16Array,
      yC: x0 => x0.scale,
      yD: x0 => globalThis.parseFloat(x0),
      yE: x0 => x0.bottom,
      yF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      yG: () => globalThis.crypto,
      yH: x0 => x0.abort(),
      yI: (x0,x1) => x0.removeAttribute(x1),
      yJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      yK: (x0,x1) => x0.anmelden(x1),
      yL: x0 => x0.clear(),
      yM: x0 => x0.classList,
      yN: (x0,x1) => { x0.display = x1 },
      yO: (x0,x1) => x0.getPage(x1),
      yP: () => globalThis.speechSynthesis,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.visualViewport,
      zD: (x0,x1) => x0.getComputedStyle(x1),
      zE: x0 => x0.right,
      zF: o => o.byteLength,
      zG: l => new DataView(new ArrayBuffer(l)),
      zH: () => typeof dartUseDateNowForTicks !== "undefined",
      zI: (x0,x1) => { x0.value = x1 },
      zJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zK: x0 => x0.status(),
      zL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zM: (x0,x1) => { x0.height = x1 },
      zN: x0 => x0.style,
      zO: (x0,x1) => x0.getViewport(x1),
      zP: (x0,x1) => { x0.pitch = x1 },

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
