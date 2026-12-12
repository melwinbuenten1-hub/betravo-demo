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
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.documentElement,
      AF: x0 => x0.clientY,
      AG: x0 => x0.name,
      AH: () => Date.now(),
      AI: x0 => x0.minHeight,
      AJ: a => a.pop(),
      AK: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      AL: x0 => x0.typ,
      AM: (x0,x1,x2) => x0.transaction(x1,x2),
      AN: x0 => x0.metaKey,
      AO: (x0,x1) => x0.item(x1),
      AP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AQ: x0 => x0.value,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: x0 => x0.computedStyleMap(),
      BF: x0 => x0.clientX,
      BG: x0 => x0.statusText,
      BH: () => 1000 * performance.now(),
      BI: x0 => x0.minWidth,
      BJ: x0 => new WeakRef(x0),
      BK: (a, s, e) => a.slice(s, e),
      BL: x0 => x0.data,
      BM: (x0,x1) => x0.objectStore(x1),
      BN: x0 => x0.altKey,
      BO: x0 => x0.confidence,
      BP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BQ: x0 => x0.done,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (x0,x1) => x0.get(x1),
      CF: x0 => x0.changedTouches,
      CG: x0 => x0.url,
      CH: (x0,x1) => x0.requestAnimationFrame(x1),
      CI: (x0,x1) => x0.removeProperty(x1),
      CJ: x0 => x0.deref(),
      CK: x0 => x0.persisted(),
      CL: (x0,x1) => x0.createElement(x1),
      CM: (x0,x1,x2) => x0.open(x1,x2),
      CN: x0 => x0.ctrlKey,
      CO: x0 => x0.transcript,
      CP: (x0,x1) => { x0.onerror = x1 },
      CQ: x0 => x0.read(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (o, p) => p in o,
      DF: x0 => x0.key,
      DG: x0 => x0.status,
      DH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DI: (x0,x1) => x0.add(x1),
      DJ: () => globalThis.WeakRef,
      DK: x0 => x0.persist(),
      DL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DN: x0 => x0.isComposing,
      DO: x0 => x0.length,
      DP: (x0,x1) => { x0.oncancel = x1 },
      DQ: x0 => x0.body,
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
      ED: x0 => x0.tabIndex,
      EE: (x0,x1) => { x0.textContent = x1 },
      EF: x0 => x0.identifier,
      EG: x0 => x0.getReader(),
      EH: x0 => x0.now(),
      EI: x0 => x0.data,
      EJ: x0 => globalThis.URL.createObjectURL(x0),
      EK: x0 => x0.storage,
      EL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      EM: (x0,x1) => { x0.onupgradeneeded = x1 },
      EN: x0 => x0.code,
      EO: x0 => x0.length,
      EP: (x0,x1) => { x0.onchange = x1 },
      EQ: x0 => x0.assetBase,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.touches,
      FG: x0 => x0.read(),
      FH: x0 => x0.performance,
      FI: (x0,x1) => x0.removeAttribute(x1),
      FJ: x0 => ({type: x0}),
      FK: () => globalThis.navigator,
      FL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FM: (x0,x1) => x0.createObjectStore(x1),
      FN: x0 => x0.repeat,
      FO: x0 => x0.results,
      FP: x0 => x0.type,
      FQ: x0 => x0.loader,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.matches,
      GF: x0 => x0.pressure,
      GG: x0 => x0.value,
      GH: x0 => new Uint8Array(x0),
      GI: (x0,x1) => { x0.value = x1 },
      GJ: (x0,x1) => new Blob(x0,x1),
      GK: (x0,x1) => x0.key(x1),
      GL: x0 => x0.click(),
      GM: () => globalThis.indexedDB,
      GN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GO: () => ({}),
      GP: x0 => x0.lastModified,
      GQ: () => globalThis._flutter,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: (x0,x1) => x0.matchMedia(x1),
      HF: x0 => x0.tiltY,
      HG: x0 => x0.done,
      HH: (x0,x1,x2) => x0.slice(x1,x2),
      HI: (x0,x1) => { x0.value = x1 },
      HJ: o => o.byteLength,
      HK: x0 => x0.length,
      HL: (x0,x1) => x0.item(x1),
      HM: (x0,x1) => x0.get(x1),
      HN: (x0,x1) => x0.canShare(x1),
      HO: x0 => globalThis.pdfjsLib.getDocument(x0),
      HP: x0 => x0.name,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: x0 => x0.matches,
      IF: x0 => x0.tiltX,
      IG: x0 => x0.cancel(),
      IH: (x0,x1) => x0.decode(x1),
      II: x0 => x0.value,
      IJ: () => new FileReader(),
      IK: x0 => x0.abmelden(),
      IL: x0 => x0.arrayBuffer(),
      IM: () => new AudioContext(),
      IN: (x0,x1) => x0.share(x1),
      IO: (x0,x1) => x0.getContext(x1),
      IP: (x0,x1) => x0.item(x1),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      JF: x0 => x0.pointerType,
      JG: x0 => x0.body,
      JH: (x0,x1) => x0.adoptText(x1),
      JI: x0 => x0.selectionDirection,
      JJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      JK: () => globalThis.betravoPush,
      JL: x0 => x0.name,
      JM: (x0,x1) => x0.getUserMedia(x1),
      JN: x0 => x0.message,
      JO: (x0,x1) => x0.getPage(x1),
      JP: x0 => x0.length,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: f => f.dartFunction,
      KF: x0 => x0.pointerId,
      KG: x0 => x0.headers,
      KH: x0 => x0.first(),
      KI: x0 => x0.selectionStart,
      KJ: x0 => x0.result,
      KK: x0 => x0.moeglich(),
      KL: x0 => x0.length,
      KM: x0 => x0.resume(),
      KN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      KO: (x0,x1) => x0.getViewport(x1),
      KP: x0 => x0.files,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: x0 => x0.getCoalescedEvents(),
      LG: x0 => x0.signal,
      LH: x0 => x0.next(),
      LI: x0 => x0.selectionEnd,
      LJ: () => new XMLHttpRequest(),
      LK: (x0,x1) => x0.anmelden(x1),
      LL: x0 => x0.files,
      LM: x0 => x0.createAnalyser(),
      LN: (x0,x1) => x0.createElement(x1),
      LO: (x0,x1) => x0.render(x1),
      LP: x0 => x0.target,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MF: s => s.trimLeft(),
      MG: x0 => x0.abort(),
      MH: x0 => x0.current(),
      MI: x0 => x0.value,
      MJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      MK: x0 => x0.status(),
      ML: (x0,x1) => { x0.multiple = x1 },
      MM: (x0,x1) => x0.createMediaStreamSource(x1),
      MN: x0 => x0.click(),
      MO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MP: (x0,x1) => x0.replaceChildren(x1),
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      NF: s => s.toUpperCase(),
      NG: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      NH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      NI: x0 => x0.selectionDirection,
      NJ: x0 => x0.send(),
      NK: x0 => x0.adresse(),
      NL: (x0,x1) => { x0.accept = x1 },
      NM: (x0,x1) => x0.connect(x1),
      NN: x0 => x0.remove(),
      NO: (x0,x1) => x0.toBlob(x1),
      NP: (x0,x1) => { x0.accept = x1 },
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: (o, i) => o[i],
      OF: x0 => x0.pop(),
      OG: (map, o) => map.get(o),
      OH: x0 => x0.v8BreakIterator,
      OI: x0 => x0.selectionStart,
      OJ: x0 => x0.type,
      OK: x0 => new SpeechSynthesisUtterance(x0),
      OL: (x0,x1) => { x0.type = x1 },
      OM: (x0,x1) => x0.getFloatTimeDomainData(x1),
      ON: (o, a) => o + a,
      OO: x0 => x0.cleanup(),
      OP: (x0,x1) => { x0.multiple = x1 },
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => o.length,
      PF: x0 => x0.flags,
      PG: (x0,x1) => x0.getItem(x1),
      PH: () => globalThis.Intl,
      PI: x0 => x0.selectionEnd,
      PJ: x0 => x0.response,
      PK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PL: () => globalThis.document,
      PM: (x0,x1) => { x0.fftSize = x1 },
      PN: x0 => x0.children,
      PO: x0 => x0.destroy(),
      PP: (x0,x1) => { x0.type = x1 },
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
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
      QG: x0 => x0.localStorage,
      QH: (x0,x1) => x0.segment(x1),
      QI: (x0,x1) => { x0.name = x1 },
      QJ: (x0,x1) => { x0.responseType = x1 },
      QK: (x0,x1) => x0.speak(x1),
      QL: x0 => x0.close(),
      QM: () => globalThis.navigator.mediaDevices,
      QN: x0 => x0.body,
      QO: x0 => x0.height,
      QP: x0 => x0.lang,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: x0 => x0.language,
      RF: (x0,x1) => x0.error(x1),
      RG: () => globalThis.window,
      RH: x0 => x0.index,
      RI: (x0,x1) => { x0.placeholder = x1 },
      RJ: x0 => x0.vendor,
      RK: (x0,x1) => { x0.onstart = x1 },
      RL: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      RM: x0 => x0.getTracks(),
      RN: (x0,x1) => { x0.download = x1 },
      RO: x0 => x0.width,
      RP: x0 => x0.getVoices(),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      SF: () => globalThis.console,
      SG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      SH: x0 => x0.next(),
      SI: (x0,x1) => { x0.autocomplete = x1 },
      SJ: x0 => x0.navigator,
      SK: (x0,x1) => { x0.voice = x1 },
      SL: (x0,x1) => x0.createImageBitmap(x1),
      SM: x0 => x0.stop(),
      SN: (x0,x1) => { x0.display = x1 },
      SO: x0 => x0.promise,
      SP: () => globalThis.speechSynthesis,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: () => globalThis.window.FinalizationRegistry,
      TF: s => s.trimRight(),
      TG: x0 => x0.history,
      TH: x0 => x0.value,
      TI: (x0,x1) => { x0.type = x1 },
      TJ: (x0,x1) => x0.getRandomValues(x1),
      TK: x0 => x0.getVoices(),
      TL: x0 => new Blob(x0),
      TM: x0 => x0.close(),
      TN: x0 => x0.style,
      TO: (x0,x1) => { x0.viewport = x1 },
      TP: (x0,x1) => { x0.pitch = x1 },
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UF: x0 => x0.blur(),
      UG: x0 => x0.href,
      UH: x0 => x0.done,
      UI: (x0,x1) => { x0.name = x1 },
      UJ: () => globalThis.crypto,
      UK: x0 => x0.name,
      UL: x0 => x0.close(),
      UM: x0 => x0.currentTime,
      UN: (x0,x1) => { x0.href = x1 },
      UO: (x0,x1) => { x0.canvasContext = x1 },
      UP: (x0,x1) => { x0.volume = x1 },
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: x0 => new window.FinalizationRegistry(x0),
      VF: x0 => x0.button,
      VG: x0 => x0.location,
      VH: (o, m, a) => o[m].apply(o, a),
      VI: (x0,x1) => { x0.placeholder = x1 },
      VJ: l => new DataView(new ArrayBuffer(l)),
      VK: x0 => x0.lang,
      VL: (x0,x1) => { x0.src = x1 },
      VM: x0 => x0.starten(),
      VN: () => globalThis.document,
      VO: (x0,x1) => { x0.width = x1 },
      VP: (x0,x1) => { x0.rate = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: (x0,x1) => x0.unregister(x1),
      WF: (x0,x1) => x0.prepend(x1),
      WG: (x0,x1) => x0.removeItem(x1),
      WH: x0 => x0.iterator,
      WI: (x0,x1) => { x0.scrollTop = x1 },
      WJ: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      WK: (x0,x1) => { x0.pitch = x1 },
      WL: x0 => x0.duration,
      WM: () => globalThis.betravoInstall,
      WN: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      WO: x0 => x0.width,
      WP: (x0,x1) => { x0.voice = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.preventDefault(),
      XF: x0 => x0.parentElement,
      XG: (x0,x1,x2) => x0.setItem(x1,x2),
      XH: () => globalThis.Symbol,
      XI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      XJ: x0 => x0.arrayBuffer(),
      XK: (x0,x1) => { x0.rate = x1 },
      XL: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      XM: x0 => x0.iphone,
      XN: (x0,x1) => ({files: x0,text: x1}),
      XO: (x0,x1) => { x0.height = x1 },
      XP: x0 => x0.name,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.parent,
      YF: x0 => x0.innerHeight,
      YG: (handle) => clearInterval(handle),
      YH: (x0,x1) => new Intl.Segmenter(x0,x1),
      YI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      YJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      YK: (x0,x1) => { x0.lang = x1 },
      YL: (x0,x1) => x0.decode(x1),
      YM: x0 => x0.angeboten,
      YN: (x0,x1) => ({files: x0,title: x1}),
      YO: x0 => x0.height,
      YP: (x0,x1) => { x0.lang = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: x0 => x0.timeStamp,
      ZF: x0 => x0.innerWidth,
      ZG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      ZH: x0 => x0.Segmenter,
      ZI: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      ZJ: x0 => x0.rasterEndMilliseconds,
      ZK: x0 => x0.resume(),
      ZL: x0 => x0.image,
      ZM: x0 => x0.installiert,
      ZN: x0 => ({files: x0}),
      ZO: (x0,x1) => { x0.scale = x1 },
      ZP: x0 => x0.pause(),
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
      aG: () => Date.now(),
      aH: x0 => x0.buffer,
      aI: x0 => x0.keyCode,
      aJ: x0 => x0.rasterStartMilliseconds,
      aK: x0 => x0.cancel(),
      aL: x0 => x0.close(),
      aM: x0 => x0.eigenesFenster,
      aN: (x0,x1) => ({title: x0,text: x1}),
      aO: x0 => x0.document,
      aP: x0 => x0.cancel(),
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
      bG: () => new Array(),
      bH: x0 => x0.wasmMemory,
      bI: (x0,x1) => x0.scrollIntoView(x1),
      bJ: x0 => x0.imageBitmaps,
      bK: x0 => x0.pending,
      bL: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      bM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      bN: x0 => ({text: x0}),
      bO: x0 => x0.numPages,
      bP: x0 => x0.resume(),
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
      cG: (x0,x1) => new WebSocket(x0,x1),
      cH: () => globalThis.window._flutter_skwasmInstance,
      cI: x0 => x0.multiViewEnabled,
      cJ: (x0,x1) => { x0.height = x1 },
      cK: x0 => x0.speaking,
      cL: x0 => new window.ImageDecoder(x0),
      cM: (x0,x1) => { x0.beiAenderung = x1 },
      cN: () => ({}),
      cO: x0 => x0.promise,
      cP: (x0,x1) => x0.speak(x1),
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.buttons,
      dF: x0 => x0.clientWidth,
      dG: x0 => x0.reason,
      dH: () => new TextDecoder(),
      dI: (x0,x1) => x0.replaceWith(x1),
      dJ: (x0,x1) => { x0.width = x1 },
      dK: () => globalThis.speechSynthesis,
      dL: x0 => x0.name,
      dM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dN: (x0,x1,x2) => new File(x0,x1,x2),
      dO: (x0,x1) => { x0.cMapPacked = x1 },
      dP: (x0,x1) => { x0.text = x1 },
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
      eG: x0 => x0.code,
      eH: x0 => x0.debugSkipFontRetryDelay,
      eI: (x0,x1) => { x0.className = x1 },
      eJ: x0 => x0.convertToBlob(),
      eK: x0 => x0.pause(),
      eL: x0 => x0.repetitionCount,
      eM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eN: (x0,x1) => { x0.type = x1 },
      eO: (x0,x1) => { x0.cMapUrl = x1 },
      eP: () => new SpeechSynthesisUtterance(),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.getBoundingClientRect(),
      fF: x0 => x0.head,
      fG: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      fH: x0 => x0.status,
      fI: (x0,x1) => { x0.tabIndex = x1 },
      fJ: (x0,x1,x2) => new ImageData(x0,x1,x2),
      fK: x0 => globalThis.URL.createObjectURL(x0),
      fL: x0 => x0.frameCount,
      fM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fN: x0 => x0.userAgent,
      fO: (x0,x1) => { x0.data = x1 },
      fP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.y,
      gF: (x0,x1) => { x0.content = x1 },
      gG: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      gH: (x0,x1,x2) => x0.set(x1,x2),
      gI: (x0,x1) => { x0.action = x1 },
      gJ: (x0,x1) => x0.getContext(x1),
      gK: x0 => new Audio(x0),
      gL: x0 => x0.selectedTrack,
      gM: (x0,x1,x2) => x0.put(x1,x2),
      gN: () => new webkitSpeechRecognition(),
      gO: (x0,x1) => x0.getElementById(x1),
      gP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.x,
      hF: (x0,x1) => { x0.name = x1 },
      hG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hH: x0 => x0.arrayBuffer(),
      hI: (x0,x1) => { x0.method = x1 },
      hJ: (x0,x1) => new OffscreenCanvas(x0,x1),
      hK: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      hL: x0 => x0.completed,
      hM: (x0,x1) => { x0.onabort = x1 },
      hN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hO: (x0,x1,x2) => x0.setAttribute(x1,x2),
      hP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.top,
      iF: (x0,x1) => x0.removeChild(x1),
      iG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      iH: (x0,x1) => x0.fetch(x1),
      iI: (x0,x1) => { x0.noValidate = x1 },
      iJ: x0 => x0.allocationSize(),
      iK: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      iL: x0 => x0.ready,
      iM: (x0,x1) => { x0.onerror = x1 },
      iN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iO: (x0,x1) => x0.append(x1),
      iP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.left,
      jF: x0 => x0.firstChild,
      jG: (o, t) => typeof o === t,
      jH: x0 => x0.fontFallbackBaseUrl,
      jI: x0 => x0.click(),
      jJ: (x0,x1) => x0.copyTo(x1),
      jK: x0 => x0.play(),
      jL: x0 => x0.tracks,
      jM: (x0,x1) => { x0.oncomplete = x1 },
      jN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.scrollTop,
      kF: x0 => x0.viewConstraints,
      kG: x0 => x0.data,
      kH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      kI: (x0,x1) => x0.getElementsByClassName(x1),
      kJ: (x0,x1) => { x0.height = x1 },
      kK: x0 => globalThis.URL.revokeObjectURL(x0),
      kL: () => globalThis.window.ImageDecoder,
      kM: (x0,x1,x2) => x0.insertBefore(x1,x2),
      kN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      kP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.offsetTop,
      lF: x0 => x0.hostElement,
      lG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      lI: (x0,x1) => x0.dispatchEvent(x1),
      lJ: (x0,x1) => { x0.width = x1 },
      lK: (x0,x1) => { x0.onerror = x1 },
      lL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lM: x0 => x0.id,
      lN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lO: (x0,x1) => { x0.target = x1 },
      lP: (x0,x1) => { x0.onboundary = x1 },
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.scrollLeft,
      mF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mG: (x0,x1,x2) => x0.close(x1,x2),
      mH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      mI: (x0,x1) => x0.createEvent(x1),
      mJ: (x0,x1) => x0.toDataURL(x1),
      mK: (x0,x1) => { x0.onended = x1 },
      mL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mM: x0 => x0.offsetHeight,
      mN: (x0,x1) => { x0.onnomatch = x1 },
      mO: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mP: (x0,x1) => { x0.onerror = x1 },
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: (a, l) => a.length = l,
      nE: x0 => x0.offsetLeft,
      nF: x0 => ({runApp: x0}),
      nG: (x0,x1) => x0.close(x1),
      nH: x0 => x0.history,
      nI: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      nJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      nK: (x0,x1) => { x0.playbackRate = x1 },
      nL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nM: x0 => x0.offsetWidth,
      nN: (x0,x1) => { x0.onend = x1 },
      nO: (x0,x1) => { x0.innerHTML = x1 },
      nP: (x0,x1) => { x0.onresume = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => x0.disconnect(),
      oE: x0 => x0.offsetParent,
      oF: (map, o, v) => map.set(o, v),
      oG: x0 => x0.close(),
      oH: x0 => x0.search,
      oI: x0 => x0.readText(),
      oJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      oK: (x0,x1) => x0.postMessage(x1),
      oL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      oM: x0 => x0.stopPropagation(),
      oN: (x0,x1) => { x0.onspeechstart = x1 },
      oO: (x0,x1) => x0.querySelector(x1),
      oP: (x0,x1) => { x0.onpause = x1 },
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => new Intl.Locale(x0),
      pE: x0 => x0.offsetY,
      pF: () => new WeakMap(),
      pG: (x0,x1) => x0.send(x1),
      pH: x0 => x0.location,
      pI: x0 => x0.clipboard,
      pJ: (x0,x1) => x0.getContext(x1),
      pK: (x0,x1) => new Worker(x0,x1),
      pL: () => globalThis.window,
      pM: x0 => x0.disabled,
      pN: (x0,x1) => { x0.onstart = x1 },
      pO: (x0,x1) => { x0.id = x1 },
      pP: (x0,x1) => { x0.onend = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.region,
      qE: x0 => x0.offsetX,
      qF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      qG: x0 => x0.readyState,
      qH: x0 => x0.pathname,
      qI: (x0,x1) => x0.writeText(x1),
      qJ: x0 => x0.displayHeight,
      qK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qL: x0 => x0.preventDefault(),
      qM: (x0,x1) => { x0.min = x1 },
      qN: (x0,x1) => { x0.onerror = x1 },
      qO: x0 => globalThis.URL.revokeObjectURL(x0),
      qP: (x0,x1) => { x0.onstart = x1 },
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.script,
      rE: (o, p, r) => o.replace(p, () => r),
      rF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      rG: (x0,x1) => { x0.binaryType = x1 },
      rH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      rI: x0 => x0.unlock(),
      rJ: x0 => x0.format,
      rK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rL: x0 => x0.files,
      rM: (x0,x1) => { x0.max = x1 },
      rN: x0 => x0.error,
      rO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rP: x0 => x0.localService,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.language,
      sE: (o, p, r) => o.replaceAll(p, () => r),
      sF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      sG: x0 => new BroadcastChannel(x0),
      sH: x0 => x0.state,
      sI: (x0,x1) => x0.lock(x1),
      sJ: x0 => x0.height,
      sK: x0 => x0.terminate(),
      sL: x0 => x0.dataTransfer,
      sM: (x0,x1) => { x0.disabled = x1 },
      sN: x0 => x0.stop(),
      sO: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      sP: x0 => x0.voice,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: x0 => x0.languages,
      tE: x0 => x0.deltaMode,
      tF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      tG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tH: x0 => x0.hash,
      tI: x0 => x0.orientation,
      tJ: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      tK: (x0,x1) => { x0.onerror = x1 },
      tL: (a, l) => a.length = l,
      tM: (x0,x1) => { x0.scrollLeft = x1 },
      tN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tO: x0 => x0.size,
      tP: (x0,x1) => x0.appendChild(x1),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (x0,x1) => x0.observe(x1),
      uE: x0 => x0.deltaY,
      uF: () => new AbortController(),
      uG: x0 => x0.close(),
      uH: x0 => x0.state,
      uI: (x0,x1) => x0.querySelector(x1),
      uJ: x0 => x0.data,
      uK: (x0,x1) => { x0.onmessage = x1 },
      uL: (x0,x1) => x0.delete(x1),
      uM: (x0,x1) => { x0.spellcheck = x1 },
      uN: x0 => x0.start(),
      uO: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      uP: x0 => x0.extraAssets,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vE: x0 => x0.deltaX,
      vF: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      vG: (x0,x1) => x0.postMessage(x1),
      vH: (x0,x1) => x0.go(x1),
      vI: (x0,x1) => { x0.title = x1 },
      vJ: x0 => x0.naturalHeight,
      vK: x0 => x0.text,
      vL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vM: (x0,x1) => { x0.disabled = x1 },
      vN: (x0,x1) => { x0.lang = x1 },
      vO: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      vP: x0 => x0.fontManifest,
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => new ResizeObserver(x0),
      wE: x0 => x0.wheelDeltaY,
      wF: (x0,x1) => globalThis.fetch(x0,x1),
      wG: (x0,x1) => { x0.onmessage = x1 },
      wH: (x0,x1) => x0.querySelectorAll(x1),
      wI: (x0,x1) => x0.vibrate(x1),
      wJ: x0 => x0.naturalWidth,
      wK: x0 => x0.huelle,
      wL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wM: x0 => x0.canvasKitMaximumSurfaces,
      wN: (x0,x1) => { x0.continuous = x1 },
      wO: x0 => x0.height,
      wP: x0 => x0.assetManifest,
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: (x0,x1) => x0.getPropertyValue(x1),
      xE: x0 => x0.wheelDeltaX,
      xF: (x0,x1) => x0.get(x1),
      xG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      xH: (d, digits) => d.toFixed(digits),
      xI: x0 => x0.content,
      xJ: x0 => x0.displayWidth,
      xK: x0 => x0.id,
      xL: (x0,x1) => { x0.onerror = x1 },
      xM: x0 => x0.hostElement,
      xN: (x0,x1) => { x0.interimResults = x1 },
      xO: x0 => x0.width,
      xP: x0 => x0.buildConfig,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => globalThis.parseFloat(x0),
      yE: x0 => x0.bottom,
      yF: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      yG: o => Object.keys(o),
      yH: x0 => x0.maxHeight,
      yI: x0 => x0.document,
      yJ: x0 => x0.width,
      yK: x0 => x0.wav,
      yL: (x0,x1) => { x0.onsuccess = x1 },
      yM: x0 => x0.location,
      yN: (x0,x1) => { x0.onresult = x1 },
      yO: (x0,x1) => { x0.src = x1 },
      yP: x0 => x0.length,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: (x0,x1) => x0.getComputedStyle(x1),
      zE: x0 => x0.right,
      zF: (x0,x1) => x0.forEach(x1),
      zG: () => typeof dartUseDateNowForTicks !== "undefined",
      zH: x0 => x0.maxWidth,
      zI: (a, i) => a.splice(i, 1),
      zJ: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      zK: x0 => x0.p,
      zL: x0 => x0.result,
      zM: (x0,x1) => x0.getModifierState(x1),
      zN: (x0,x1) => x0.item(x1),
      zO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zP: x0 => x0.getReader(),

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
