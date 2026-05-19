import Serializable, {
  baseFields,
  defineField,
  Fields,
  FieldSchema,
  SerializedData,
} from "#core/serializable.js";
import BotEvent from "#core/botEvent.js";
import { arrayOf, mapOf, setOf } from "#utils/typeDescriptor.js";
//import { encode } from "cbor2";
//import { deflateSync } from "zlib";
//import ansis from "ansis";
import { randomBytes } from "crypto";
import { greenBright, red } from "ansis";

// #region Test Models
interface RawTestModel {
  string: string;
  number: number;
  boolean: boolean;
  date: Date; // Date stored as Date object in runtime
  array: string[];
  nested: RawTestModel[];
  map: Map<string, number>;
  set: Set<string>;
  bigint: bigint;
  regex: RegExp;
  buffer: Buffer;
  nan: number;
  infinity: number;
  negInfinity: number;
  uint8Array: Uint8Array;
  uint16Array: Uint16Array;
  uint32Array: Uint32Array;
  bigUint64Array: BigInt64Array;
  int8Array: Int8Array;
  int16Array: Int16Array;
  int32Array: Int32Array;
  bigInt64Array: BigInt64Array;
  float32Array: Float32Array;
  float64Array: Float64Array;
}

class TestModel extends Serializable<RawTestModel> {
  static override fields: Fields<FieldSchema>[] = [];
  static override migrators = [];

  string: string = "test";
  number: number = 123;
  boolean: boolean = true;
  date: Date = new Date();
  array: string[] = ["a", "b"];
  nested: TestModel[] = [];
  map: Map<string, number> = new Map();
  set: Set<string> = new Set();
  bigint: bigint = 123n;
  regex: RegExp = new RegExp("test");
  buffer: Buffer = Buffer.from("test");
  nan: number = NaN;
  infinity: number = Infinity;
  negInfinity: number = -Infinity;
  url: URL = new URL("https://example.com");
  error: Error = new Error("test");
  uint8Array: Uint8Array = new Uint8Array(1);
  uint16Array: Uint16Array = new Uint16Array(1);
  uint32Array: Uint32Array = new Uint32Array(1);
  bigUint64Array: BigUint64Array = new BigUint64Array(1);
  int8Array: Int8Array = new Int8Array(1);
  int16Array: Int16Array = new Int16Array(1);
  int32Array: Int32Array = new Int32Array(1);
  bigInt64Array: BigInt64Array = new BigInt64Array(1);
  float32Array: Float32Array = new Float32Array(1);
  float64Array: Float64Array = new Float64Array(1);
}

const testModelFields = defineField(baseFields, {
  add: {
    string: { id: 0, type: String },
    number: { id: 1, type: Number },
    boolean: { id: 2, type: Boolean },
    date: { id: 3, type: Date },
    array: { id: 4, type: arrayOf(String) },
    nested: { id: 5, type: arrayOf(TestModel) },
    map: { id: 6, type: mapOf(String, Number) },
    set: { id: 7, type: setOf(String) },
    bigint: { id: 8, type: BigInt },
    regex: { id: 9, type: RegExp },
    buffer: { id: 10, type: Buffer },
    nan: { id: 11, type: Number },
    infinity: { id: 12, type: Number },
    negInfinity: { id: 13, type: Number },
    url: { id: 14, type: URL },
    error: { id: 15, type: Error },
    uint8Array: { id: 16, type: Uint8Array },
    uint16Array: { id: 17, type: Uint16Array },
    uint32Array: { id: 18, type: Uint32Array },
    bigUint64Array: { id: 19, type: BigUint64Array },
    int8Array: { id: 20, type: Int8Array },
    int16Array: { id: 21, type: Int16Array },
    int32Array: { id: 22, type: Int32Array },
    bigInt64Array: { id: 23, type: BigInt64Array },
    float32Array: { id: 24, type: Float32Array },
    float64Array: { id: 25, type: Float64Array },
  },
});

TestModel.fields = [testModelFields];

interface RawMigrationModel {
  v2Field: string;
}

const v1 = defineField(baseFields, {
  add: {
    v1Field: { id: 1, type: String },
  },
});

const v2 = defineField(v1, {
  remove: ["v1Field"],
  add: {
    v2Field: { id: 2, type: String },
  },
});

class MigrationTestModel extends Serializable<RawMigrationModel> {
  static override fields = [v1, v2];
  static override migrators = [
    MigrationTestModel.defineMigrator(v1, v2, async (data) => {
      data.v2Field = data.v1Field;
      delete data.v1Field;
    }),
  ];

  v2Field: string = "default";
}
// #endregion

export default new BotEvent<"ready">({
  callback: async ({ bot }) => {
    if (!bot.config.test) return;

    const log = bot.logger.for("TestRunner");
    log.info("Running tests...");

    let test = true;

    // #region Serializable Tests

    const randomBuffer = randomBytes(1024 * 512); // 512KB

    const randomTypedArray = new Uint8Array(1024 * 256); // 256KB
    for (let i = 0; i < randomTypedArray.length; i++) {
      randomTypedArray[i] = Math.floor(Math.random() * 256);
    }

    const model = new TestModel();
    const randomString = (len: number) =>
      Array.from({ length: len }, () =>
        String.fromCharCode(32 + Math.floor(Math.random() * 95)),
      ).join("");

    model.string = randomString(100);
    model.number = 456;
    model.boolean = false;
    model.date = new Date();
    model.array = ["one", "two"];
    const makeRandomModel = () => {
      const m = new TestModel();
      m.string = Math.random().toString(36);
      m.number = Math.random() * 10000;
      m.boolean = Math.random() > 0.5;
      m.date = new Date(Date.now() - Math.random() * 1e10);
      m.array = Array.from({ length: 3 }, () => Math.random().toString(36));

      m.map.set(Math.random().toString(36), Math.random());
      m.set.add(Math.random().toString(36));

      return m;
    };

    model.nested = Array.from({ length: 5 }, makeRandomModel);
    model.map.set("a", 1);
    model.map.set("b", 2);
    model.set.add("x");
    model.set.add("y");
    model.bigint = 9007199254740993n;
    model.regex = /hello/gi;
    const semiCompressible = Buffer.concat([
      Buffer.from("USER_DATA:".repeat(1000)), // compressible
      randomBuffer,
    ]);

    model.buffer = semiCompressible;
    model.nan = NaN;
    model.infinity = Infinity;
    model.negInfinity = -Infinity;
    model.url = new URL("https://example.com");
    model.url.searchParams.set("a", "b");
    model.error = new Error("test");
    model.uint8Array = new Uint8Array(randomTypedArray);
    model.uint16Array = new Uint16Array(1024 * 8).fill(0x1234);
    model.uint32Array = new Uint32Array(1024 * 4).fill(0x12345678);
    model.bigUint64Array = new BigUint64Array(1024 * 2).fill(
      0x123456789abcdefn,
    );
    model.int8Array = new Int8Array(1024 * 16).fill(0x7f);
    model.int16Array = new Int16Array(1024 * 8).fill(0x7fff);
    model.int32Array = new Int32Array(1024 * 4).fill(0x7fffffff);
    model.bigInt64Array = new BigInt64Array(1024 * 2).fill(0x7fffffffffffffffn);
    model.float32Array = new Float32Array(1024 * 4).fill(3.14);
    model.float64Array = new Float64Array(1024 * 2).fill(3.141592653589793);

    const serialized = await model.serialize();

    const serializedBinary = await model.serialize({ transport: "binary" });

    /* Serializer benchmarks

    // Warmup
    for (let i = 0; i < 100; i++) {
      await TestModel.deserialize(await model.serialize());
    }

    const iterations = 1000;

    const serializeTimes: number[] = [];
    const deserializeTimes: number[] = [];
    const roundTripTimes: number[] = [];
    let totalSerializedBytes = 0;

    for (let i = 0; i < iterations; i++) {
      const serStart = performance.now();
      const s = await model.serialize();
      serializeTimes.push(performance.now() - serStart);
      totalSerializedBytes += Buffer.byteLength(JSON.stringify(s));

      const desStart = performance.now();
      await TestModel.deserialize(s);
      deserializeTimes.push(performance.now() - desStart);

      const rtStart = performance.now();
      await TestModel.deserialize(await model.serialize());
      roundTripTimes.push(performance.now() - rtStart);
    }

    // Concurrent load
    const concurrency = 50;
    const concurrentStart = performance.now();
    await Promise.all(
      Array.from({ length: concurrency }, () =>
        model.serialize().then((s) => TestModel.deserialize(s)),
      ),
    );
    const concurrentTime = performance.now() - concurrentStart;

    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const min = (arr: number[]) => Math.min(...arr);
    const max = (arr: number[]) => Math.max(...arr);
    const p95 = (arr: number[]) => {
      const sorted = [...arr].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length * 0.95)]!;
    };
    const throughput = (arr: number[], bytes: number) => {
      const avgMs = avg(arr);
      const mbPerSec = bytes / 1024 / 1024 / (avgMs / 1000);
      const objPerSec = 1000 / avgMs;
      return { mbPerSec, objPerSec };
    };

    const serThroughput = throughput(
      serializeTimes,
      totalSerializedBytes / iterations,
    );
    const desThroughput = throughput(
      deserializeTimes,
      totalSerializedBytes / iterations,
    );

    const unserializedJson = JSON.stringify(model, (_, v) =>
      typeof v === "bigint" ? v.toString() : v,
    );
    const unserializedJsonBytes = Buffer.byteLength(unserializedJson);

    const unserializedCbor = encode(model);
    const unserializedCborBytes = Buffer.byteLength(unserializedCbor);

    const unserializedCompressedCbor = deflateSync(unserializedCbor);
    const unserializedCompressedCborBytes = Buffer.byteLength(
      unserializedCompressedCbor,
    );
    const unserializedCompressedJsonBytes = deflateSync(
      Buffer.from(unserializedJson),
    ).byteLength;

    const serializedJson = JSON.stringify(serialized);
    const serializedJsonBytes = Buffer.byteLength(serializedJson);

    const serializedCbor = encode(serialized);
    const serializedCborBytes = serializedCbor.byteLength;

    const serializedCompressedCbor = deflateSync(serializedCbor);
    const serializedCompressedCborBytes = serializedCompressedCbor.byteLength;

    const serializedCompressedJsonBytes = deflateSync(
      Buffer.from(serializedJson),
    ).byteLength;

    const serializedBinaryCbor = encode(serializedBinary);
    const serializedBinaryCborBytes = serializedBinaryCbor.byteLength;

    const serializedBinaryCompressedCborBytes =
      deflateSync(serializedBinaryCbor).byteLength;

    const sampleCompressed = deflateSync(Buffer.from(serializedJson));
    const compressionRatio = serializedJsonBytes / sampleCompressed.byteLength;

    const pad = (n: number) => String(n).padStart(8);
    const pct = (n: number, base: number) =>
      ansis.dim(`(${((n / base) * 100).toFixed(1)}%)`);

    log.debug(
      "Benchmark stats:",
      [
        ansis.bold.cyan("── Unserialized size benchmark ──────────────────"),
        `  ${ansis.yellow("JSON          ")} ${ansis.white.bold(pad(unserializedJsonBytes))} ${ansis.dim("bytes")}`,
        `  ${ansis.yellow("JSON + deflate")} ${ansis.white.bold(pad(unserializedCompressedJsonBytes))} ${ansis.dim("bytes")} ${pct(unserializedCompressedJsonBytes, unserializedJsonBytes)}`,
        `  ${ansis.yellow("CBOR          ")} ${ansis.white.bold(pad(unserializedCborBytes))} ${ansis.dim("bytes")} ${pct(unserializedCborBytes, unserializedJsonBytes)}`,
        `  ${ansis.yellow("CBOR + deflate")} ${ansis.white.bold(pad(unserializedCompressedCborBytes))} ${ansis.dim("bytes")} ${pct(unserializedCompressedCborBytes, unserializedJsonBytes)}`,
        ansis.bold.cyan("── Serialized size benchmark ────────────────────"),
        ansis.dim("   % relative to serialized JSON"),
        `  ${ansis.yellow("JSON          ")} ${ansis.white.bold(pad(serializedJsonBytes))} ${ansis.dim("bytes")}`,
        `  ${ansis.yellow("JSON + deflate")} ${ansis.white.bold(pad(serializedCompressedJsonBytes))} ${ansis.dim("bytes")} ${pct(serializedCompressedJsonBytes, serializedJsonBytes)}`,
        `  ${ansis.yellow("CBOR          ")} ${ansis.white.bold(pad(serializedCborBytes))} ${ansis.dim("bytes")} ${pct(serializedCborBytes, serializedJsonBytes)}`,
        `  ${ansis.yellow("CBOR + deflate")} ${ansis.white.bold(pad(serializedCompressedCborBytes))} ${ansis.dim("bytes")} ${pct(serializedCompressedCborBytes, serializedJsonBytes)}`,
        ansis.bold.cyan("── Serialized (binary) size benchmark ───────────"),
        ansis.dim("   % relative to serialized JSON"),
        `  ${ansis.yellow("CBOR          ")} ${ansis.white.bold(pad(serializedBinaryCborBytes))} ${ansis.dim("bytes")} ${pct(serializedBinaryCborBytes, serializedJsonBytes)}`,
        `  ${ansis.yellow("CBOR + deflate")} ${ansis.white.bold(pad(serializedBinaryCompressedCborBytes))} ${ansis.dim("bytes")} ${pct(serializedBinaryCompressedCborBytes, serializedJsonBytes)}`,
        ansis.bold.cyan("── Throughput (1000 iter, 100 warmup) ───────────"),
        ansis.dim("   timing per operation"),
        `  ${ansis.yellow("serialize  ")} avg ${ansis.white.bold(avg(serializeTimes).toFixed(2))}ms  min ${ansis.white.bold(min(serializeTimes).toFixed(2))}ms  max ${ansis.white.bold(max(serializeTimes).toFixed(2))}ms  p95 ${ansis.white.bold(p95(serializeTimes).toFixed(2))}ms`,
        `  ${ansis.yellow("deserialize")} avg ${ansis.white.bold(avg(deserializeTimes).toFixed(2))}ms  min ${ansis.white.bold(min(deserializeTimes).toFixed(2))}ms  max ${ansis.white.bold(max(deserializeTimes).toFixed(2))}ms  p95 ${ansis.white.bold(p95(deserializeTimes).toFixed(2))}ms`,
        `  ${ansis.yellow("round-trip ")} avg ${ansis.white.bold(avg(roundTripTimes).toFixed(2))}ms  min ${ansis.white.bold(min(roundTripTimes).toFixed(2))}ms  max ${ansis.white.bold(max(roundTripTimes).toFixed(2))}ms  p95 ${ansis.white.bold(p95(roundTripTimes).toFixed(2))}ms`,
        ansis.dim("   objects and data per second"),
        `  ${ansis.yellow("throughput serialize  ")} ${ansis.white.bold(serThroughput.objPerSec.toFixed(0))} obj/s  ${ansis.white.bold(serThroughput.mbPerSec.toFixed(1))} MB/s`,
        `  ${ansis.yellow("throughput deserialize")} ${ansis.white.bold(desThroughput.objPerSec.toFixed(0))} obj/s  ${ansis.white.bold(desThroughput.mbPerSec.toFixed(1))} MB/s`,
        ansis.bold.cyan("── Compression ──────────────────────────────────"),
        ansis.dim("   serialized JSON + deflate"),
        `  ${ansis.yellow("ratio")} ${ansis.white.bold(serializedJsonBytes.toLocaleString())} bytes -> ${ansis.white.bold(sampleCompressed.byteLength.toLocaleString())} bytes  ${ansis.white.bold(compressionRatio.toFixed(1))}x`,
        ansis.bold.cyan("── Concurrency ──────────────────────────────────"),
        ansis.dim(`   ${concurrency} simultaneous round-trips`),
        `  ${ansis.yellow("total")} ${ansis.white.bold(concurrentTime.toFixed(2))}ms  ${ansis.yellow("avg")} ${ansis.white.bold((concurrentTime / concurrency).toFixed(2))}ms per round-trip`,
        ansis.dim("─────────────────────────────────────────────────"),
      ].join("\n"),
    );

    */

    // --- version ---
    if (serialized.v !== 1) {
      log.error("Serializer test failed: wrong version", {
        expected: 1,
        got: serialized.v,
      });
      test = false;
    }

    // --- string ---
    if (serialized.d[0] !== model.string) {
      log.error("Serializer test failed: string field", {
        expected: "test string",
        got: serialized.d[0],
      });
      test = false;
    }

    // --- number ---
    if (serialized.d[1] !== 456) {
      log.error("Serializer test failed: number field", {
        expected: 456,
        got: serialized.d[1],
      });
      test = false;
    }

    // --- boolean ---
    if (serialized.d[2] !== false) {
      log.error("Serializer test failed: boolean field", {
        expected: false,
        got: serialized.d[2],
      });
      test = false;
    }

    // --- date ---
    if (serialized.d[3] !== model.date.getTime()) {
      log.error("Serializer test failed: date field", {
        expected: model.date.toISOString(),
        got: serialized.d[3],
      });
      test = false;
    }

    // --- array ---
    if (
      !Array.isArray(serialized.d[4]) ||
      serialized.d[4].length !== 2 ||
      serialized.d[4][0] !== "one" ||
      serialized.d[4][1] !== "two"
    ) {
      log.error("Serializer test failed: array field", {
        got: serialized.d[4],
      });
      test = false;
    }

    // --- nested ---
    if (!Array.isArray(serialized.d[5]) || serialized.d[5].length !== 5) {
      log.error("Serializer test failed: nested field", {
        got: serialized.d[5],
      });
      test = false;
    }

    // --- map ---
    if (!Array.isArray(serialized.d[6]) || serialized.d[6].length !== 2) {
      log.error("Serializer test failed: map field", {
        got: serialized.d[6],
      });
      test = false;
    }

    // --- set ---
    if (!Array.isArray(serialized.d[7]) || serialized.d[7].length !== 2) {
      log.error("Serializer test failed: set field", {
        got: serialized.d[7],
      });
      test = false;
    }

    // --- bigint ---
    if (serialized.d[8] !== model.bigint.toString()) {
      log.error("Serializer test failed: bigint field", {
        expected: model.bigint.toString(),
        got: serialized.d[8],
      });
      test = false;
    }

    // --- regex ---
    if (
      !Array.isArray(serialized.d[9]) ||
      (serialized.d[9] as [string, string])[0] !== "hello" ||
      (serialized.d[9] as [string, string])[1] !== "gi"
    ) {
      log.error("Serializer test failed: regex field", {
        expected: ["hello", "gi"],
        got: serialized.d[9],
      });
      test = false;
    }

    // --- buffer ---
    if (serialized.d[10] !== model.buffer.toString("base64")) {
      log.error("Serializer test failed: buffer field", {
        expected: model.buffer.toString("base64"),
        got: serialized.d[10],
      });
      test = false;
    }

    // --- nan ---
    if (serialized.d[11] !== "N") {
      log.error("Serializer test failed: nan field", {
        expected: "N",
        got: serialized.d[11],
      });
      test = false;
    }

    // --- infinity ---
    if (serialized.d[12] !== "I") {
      log.error("Serializer test failed: infinity field", {
        expected: "I",
        got: serialized.d[12],
      });
      test = false;
    }

    // --- negInfinity ---
    if (serialized.d[13] !== "-") {
      log.error("Serializer test failed: negInfinity field", {
        expected: "-",
        got: serialized.d[13],
      });
      test = false;
    }

    // --- url ---
    if (serialized.d[14] !== model.url.toString()) {
      log.error("Serializer test failed: url field", {
        expected: model.url.toString(),
        got: serialized.d[14],
      });
      test = false;
    }

    // --- error ---
    if (
      !Array.isArray(serialized.d[15]) ||
      (serialized.d[15] as [string, string])[0] !== model.error.name ||
      (serialized.d[15] as [string, string])[1] !== model.error.message
    ) {
      log.error("Serializer test failed: error field", {
        expected: [model.error.name, model.error.message],
        got: serialized.d[15],
      });
      test = false;
    }

    // --- uint8Array ---
    if (
      !Array.isArray(serialized.d[16]) ||
      (serialized.d[16] as [number, string])[0] !== 0 ||
      (serialized.d[16] as [number, string])[1] !==
        Buffer.from(
          model.uint8Array.buffer,
          model.uint8Array.byteOffset,
          model.uint8Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Uint8Array field", {
        expected: [
          0,
          Buffer.from(
            model.uint8Array.buffer,
            model.uint8Array.byteOffset,
            model.uint8Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[16],
      });
      test = false;
    }

    // --- uint16Array ---
    if (
      !Array.isArray(serialized.d[17]) ||
      (serialized.d[17] as [number, string])[0] !== 1 ||
      (serialized.d[17] as [number, string])[1] !==
        Buffer.from(
          model.uint16Array.buffer,
          model.uint16Array.byteOffset,
          model.uint16Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Uint16Array field", {
        expected: [
          1,
          Buffer.from(
            model.uint16Array.buffer,
            model.uint16Array.byteOffset,
            model.uint16Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[17],
      });
      test = false;
    }

    // --- uint32Array ---
    if (
      !Array.isArray(serialized.d[18]) ||
      (serialized.d[18] as [number, string])[0] !== 2 ||
      (serialized.d[18] as [number, string])[1] !==
        Buffer.from(
          model.uint32Array.buffer,
          model.uint32Array.byteOffset,
          model.uint32Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Uint32Array field", {
        expected: [
          2,
          Buffer.from(
            model.uint32Array.buffer,
            model.uint32Array.byteOffset,
            model.uint32Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[18],
      });
      test = false;
    }

    // --- bigUint64Array ---
    if (
      !Array.isArray(serialized.d[19]) ||
      (serialized.d[19] as [number, string])[0] !== 3 ||
      (serialized.d[19] as [number, string])[1] !==
        Buffer.from(
          model.bigUint64Array.buffer,
          model.bigUint64Array.byteOffset,
          model.bigUint64Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: BigUint64Array field", {
        expected: [
          3,
          Buffer.from(
            model.bigUint64Array.buffer,
            model.bigUint64Array.byteOffset,
            model.bigUint64Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[19],
      });
      test = false;
    }

    // --- int8Array ---
    if (
      !Array.isArray(serialized.d[20]) ||
      (serialized.d[20] as [number, string])[0] !== 4 ||
      (serialized.d[20] as [number, string])[1] !==
        Buffer.from(
          model.int8Array.buffer,
          model.int8Array.byteOffset,
          model.int8Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Int8Array field", {
        expected: [
          4,
          Buffer.from(
            model.int8Array.buffer,
            model.int8Array.byteOffset,
            model.int8Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[20],
      });
      test = false;
    }

    // --- int16Array ---
    if (
      !Array.isArray(serialized.d[21]) ||
      (serialized.d[21] as [number, string])[0] !== 5 ||
      (serialized.d[21] as [number, string])[1] !==
        Buffer.from(
          model.int16Array.buffer,
          model.int16Array.byteOffset,
          model.int16Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Int16Array field", {
        expected: [
          5,
          Buffer.from(
            model.int16Array.buffer,
            model.int16Array.byteOffset,
            model.int16Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[21],
      });
      test = false;
    }

    // --- int32Array ---
    if (
      !Array.isArray(serialized.d[22]) ||
      (serialized.d[22] as [number, string])[0] !== 6 ||
      (serialized.d[22] as [number, string])[1] !==
        Buffer.from(
          model.int32Array.buffer,
          model.int32Array.byteOffset,
          model.int32Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Int32Array field", {
        expected: [
          6,
          Buffer.from(
            model.int32Array.buffer,
            model.int32Array.byteOffset,
            model.int32Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[22],
      });
      test = false;
    }

    // --- bigInt64Array ---
    if (
      !Array.isArray(serialized.d[23]) ||
      (serialized.d[23] as [number, string])[0] !== 7 ||
      (serialized.d[23] as [number, string])[1] !==
        Buffer.from(
          model.bigInt64Array.buffer,
          model.bigInt64Array.byteOffset,
          model.bigInt64Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: BigInt64Array field", {
        expected: [
          7,
          Buffer.from(
            model.bigInt64Array.buffer,
            model.bigInt64Array.byteOffset,
            model.bigInt64Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[23],
      });
      test = false;
    }

    // --- float32Array ---
    if (
      !Array.isArray(serialized.d[24]) ||
      (serialized.d[24] as [number, string])[0] !== 8 ||
      (serialized.d[24] as [number, string])[1] !==
        Buffer.from(
          model.float32Array.buffer,
          model.float32Array.byteOffset,
          model.float32Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Float32Array field", {
        expected: [
          8,
          Buffer.from(
            model.float32Array.buffer,
            model.float32Array.byteOffset,
            model.float32Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[24],
      });
      test = false;
    }

    // --- float64Array ---
    if (
      !Array.isArray(serialized.d[25]) ||
      (serialized.d[25] as [number, string])[0] !== 9 ||
      (serialized.d[25] as [number, string])[1] !==
        Buffer.from(
          model.float64Array.buffer,
          model.float64Array.byteOffset,
          model.float64Array.byteLength,
        ).toString("base64")
    ) {
      log.error("Serializer test failed: Float64Array field", {
        expected: [
          9,
          Buffer.from(
            model.float64Array.buffer,
            model.float64Array.byteOffset,
            model.float64Array.byteLength,
          ).toString("base64"),
        ],
        got: serialized.d[25],
      });
      test = false;
    }

    if (test) {
      try {
        const deserialized = await TestModel.deserialize(serialized);

        // --- string ---
        if (deserialized.string !== model.string) {
          log.error("Deserialization test failed: string", {
            expected: "test string",
            got: deserialized.string,
          });
          test = false;
        }

        // --- number ---
        if (deserialized.number !== 456) {
          log.error("Deserialization test failed: number", {
            expected: 456,
            got: deserialized.number,
          });
          test = false;
        }

        // --- boolean ---
        if (deserialized.boolean !== false) {
          log.error("Deserialization test failed: boolean", {
            expected: false,
            got: deserialized.boolean,
          });
          test = false;
        }

        // --- date ---
        if (deserialized.date.getTime() !== model.date.getTime()) {
          log.error("Deserialization test failed: date", {
            expected: model.date.toISOString(),
            got: deserialized.date,
          });
          test = false;
        }

        // --- array ---
        if (deserialized.array.length !== 2) {
          log.error("Deserialization test failed: array", {
            expected: model.array,
            got: deserialized.array,
          });
          test = false;
        }

        // --- nested ---
        if (deserialized.nested.length !== 5) {
          log.error("Deserialization test failed: nested", {
            expected: model.nested,
            got: deserialized.nested,
          });
          test = false;
        }

        // --- map ---
        if (deserialized.map.size !== 2) {
          log.error("Deserialization test failed: map", {
            expected: model.map,
            got: deserialized.map,
          });
          test = false;
        }

        // --- set ---
        if (deserialized.set.size !== 2) {
          log.error("Deserialization test failed: set", {
            expected: model.set,
            got: deserialized.set,
          });
          test = false;
        }

        // --- bigint ---
        if (deserialized.bigint !== model.bigint) {
          log.error("Deserialization test failed: bigint", {
            expected: model.bigint,
            got: deserialized.bigint,
          });
          test = false;
        }

        // --- regex ---
        if (
          deserialized.regex.source !== "hello" ||
          deserialized.regex.flags !== "gi"
        ) {
          log.error("Deserialization test failed: regex", {
            expected: model.regex,
            got: deserialized.regex,
          });
          test = false;
        }

        // --- buffer ---
        if (
          deserialized.buffer.toString("base64") !==
          model.buffer.toString("base64")
        ) {
          log.error("Deserialization test failed: buffer", {
            expected: model.buffer,
            got: deserialized.buffer,
          });
          test = false;
        }

        // --- nan ---
        if (!Number.isNaN(deserialized.nan)) {
          log.error("Deserialization test failed: nan", {
            expected: model.nan,
            got: deserialized.nan,
          });
          test = false;
        }

        // --- infinity ---
        if (Number.isFinite(deserialized.infinity)) {
          log.error("Deserialization test failed: infinity", {
            expected: model.infinity,
            got: deserialized.infinity,
          });
          test = false;
        }

        // --- negInfinity ---
        if (Number.isFinite(deserialized.negInfinity)) {
          log.error("Deserialization test failed: negInfinity", {
            expected: model.negInfinity,
            got: deserialized.negInfinity,
          });
          test = false;
        }

        // --- url ---
        if (deserialized.url.toString() !== model.url.toString()) {
          log.error("Deserialization test failed: url", {
            expected: model.url,
            got: deserialized.url,
          });
          test = false;
        }

        // --- error ---
        if (
          deserialized.error.name !== model.error.name ||
          deserialized.error.message !== model.error.message
        ) {
          log.error("Deserialization test failed: error", {
            expected: { name: model.error.name, message: model.error.message },
            got: deserialized.error,
          });
          test = false;
        }

        // --- uint8Array ---
        if (
          deserialized.uint8Array.length !== model.uint8Array.length ||
          deserialized.uint8Array[0] !== model.uint8Array[0]
        ) {
          log.error("Deserialization test failed: uint8Array", {
            expected: model.uint8Array,
            got: deserialized.uint8Array,
          });
          test = false;
        }

        // --- uint16Array ---
        if (
          deserialized.uint16Array.length !== model.uint16Array.length ||
          deserialized.uint16Array[0] !== model.uint16Array[0]
        ) {
          log.error("Deserialization test failed: uint16Array", {
            expected: model.uint16Array,
            got: deserialized.uint16Array,
          });
          test = false;
        }

        // --- uint32Array ---
        if (
          deserialized.uint32Array.length !== model.uint32Array.length ||
          deserialized.uint32Array[0] !== model.uint32Array[0]
        ) {
          log.error("Deserialization test failed: uint32Array", {
            expected: model.uint32Array,
            got: deserialized.uint32Array,
          });
          test = false;
        }

        // --- uint64Array ---
        if (
          deserialized.bigUint64Array.length !== model.bigUint64Array.length ||
          deserialized.bigUint64Array[0] !== model.bigUint64Array[0]
        ) {
          log.error("Deserialization test failed: uint64Array", {
            expected: model.bigUint64Array,
            got: deserialized.bigUint64Array,
          });
          test = false;
        }

        // --- int8Array ---
        if (
          deserialized.int8Array.length !== model.int8Array.length ||
          deserialized.int8Array[0] !== model.int8Array[0]
        ) {
          log.error("Deserialization test failed: int8Array", {
            expected: model.int8Array,
            got: deserialized.int8Array,
          });
          test = false;
        }

        // --- int16Array ---
        if (
          deserialized.int16Array.length !== model.int16Array.length ||
          deserialized.int16Array[0] !== model.int16Array[0]
        ) {
          log.error("Deserialization test failed: int16Array", {
            expected: model.int16Array,
            got: deserialized.int16Array,
          });
          test = false;
        }

        // --- int32Array ---
        if (
          deserialized.int32Array.length !== model.int32Array.length ||
          deserialized.int32Array[0] !== model.int32Array[0]
        ) {
          log.error("Deserialization test failed: int32Array", {
            expected: model.int32Array,
            got: deserialized.int32Array,
          });
          test = false;
        }

        // --- bigInt64Array ---
        if (
          deserialized.bigInt64Array.length !== model.bigInt64Array.length ||
          deserialized.bigInt64Array[0] !== model.bigInt64Array[0]
        ) {
          log.error("Deserialization test failed: bigInt64Array", {
            expected: model.bigInt64Array,
            got: deserialized.bigInt64Array,
          });
          test = false;
        }

        // --- float32Array ---
        if (
          deserialized.float32Array.length !== model.float32Array.length ||
          deserialized.float32Array[0] !== model.float32Array[0]
        ) {
          log.error("Deserialization test failed: float32Array", {
            expected: model.float32Array,
            got: deserialized.float32Array,
          });
          test = false;
        }

        // --- float64Array ---
        if (
          deserialized.float64Array.length !== model.float64Array.length ||
          deserialized.float64Array[0] !== model.float64Array[0]
        ) {
          log.error("Deserialization test failed: float64Array", {
            expected: model.float64Array,
            got: deserialized.float64Array,
          });
          test = false;
        }
      } catch (e) {
        log.error("Serializer test failed: Deserialization threw", { e });
        test = false;
      }
    }

    // --- bigint (binary) ---
    if (serializedBinary.d[8] !== model.bigint) {
      log.error("Binary serializer test failed: bigint field", {
        expected: model.bigint,
        got: serializedBinary.d[8],
      });
      test = false;
    }

    // --- buffer (binary) ---
    if (
      !Buffer.isBuffer(serializedBinary.d[10]) ||
      !(serializedBinary.d[10] as Buffer).equals(model.buffer)
    ) {
      log.error("Binary serializer test failed: buffer field", {
        expected: model.buffer,
        got: serializedBinary.d[10],
      });
      test = false;
    }

    // --- nan (binary) ---
    if (!Number.isNaN(serializedBinary.d[11])) {
      log.error("Binary serializer test failed: nan field", {
        expected: NaN,
        got: serializedBinary.d[11],
      });
      test = false;
    }

    // --- infinity (binary) ---
    if (serializedBinary.d[12] !== Infinity) {
      log.error("Binary serializer test failed: infinity field", {
        expected: Infinity,
        got: serializedBinary.d[12],
      });
      test = false;
    }

    // --- negInfinity (binary) ---
    if (serializedBinary.d[13] !== -Infinity) {
      log.error("Binary serializer test failed: negInfinity field", {
        expected: -Infinity,
        got: serializedBinary.d[13],
      });
      test = false;
    }

    // --- uint8Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[16]) ||
      (serializedBinary.d[16] as [number, Buffer])[0] !== 0 ||
      !Buffer.isBuffer((serializedBinary.d[16] as [number, Buffer])[1]) ||
      !(serializedBinary.d[16] as [number, Buffer])[1].equals(
        Buffer.from(
          model.uint8Array.buffer,
          model.uint8Array.byteOffset,
          model.uint8Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Uint8Array field", {
        expected: [
          0,
          Buffer.from(
            model.uint8Array.buffer,
            model.uint8Array.byteOffset,
            model.uint8Array.byteLength,
          ),
        ],
        got: serializedBinary.d[16],
      });
      test = false;
    }

    // --- uint16Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[17]) ||
      (serializedBinary.d[17] as [number, Buffer])[0] !== 1 ||
      !Buffer.isBuffer((serializedBinary.d[17] as [number, Buffer])[1]) ||
      !(serializedBinary.d[17] as [number, Buffer])[1].equals(
        Buffer.from(
          model.uint16Array.buffer,
          model.uint16Array.byteOffset,
          model.uint16Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Uint16Array field", {
        expected: [
          1,
          Buffer.from(
            model.uint16Array.buffer,
            model.uint16Array.byteOffset,
            model.uint16Array.byteLength,
          ),
        ],
        got: serializedBinary.d[17],
      });
      test = false;
    }

    // --- uint32Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[18]) ||
      (serializedBinary.d[18] as [number, Buffer])[0] !== 2 ||
      !Buffer.isBuffer((serializedBinary.d[18] as [number, Buffer])[1]) ||
      !(serializedBinary.d[18] as [number, Buffer])[1].equals(
        Buffer.from(
          model.uint32Array.buffer,
          model.uint32Array.byteOffset,
          model.uint32Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Uint32Array field", {
        expected: [
          2,
          Buffer.from(
            model.uint32Array.buffer,
            model.uint32Array.byteOffset,
            model.uint32Array.byteLength,
          ),
        ],
        got: serializedBinary.d[18],
      });
      test = false;
    }

    // --- bigUint64Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[19]) ||
      (serializedBinary.d[19] as [number, Buffer])[0] !== 3 ||
      !Buffer.isBuffer((serializedBinary.d[19] as [number, Buffer])[1]) ||
      !(serializedBinary.d[19] as [number, Buffer])[1].equals(
        Buffer.from(
          model.bigUint64Array.buffer,
          model.bigUint64Array.byteOffset,
          model.bigUint64Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: BigUint64Array field", {
        expected: [
          3,
          Buffer.from(
            model.bigUint64Array.buffer,
            model.bigUint64Array.byteOffset,
            model.bigUint64Array.byteLength,
          ),
        ],
        got: serializedBinary.d[19],
      });
      test = false;
    }

    // --- int8Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[20]) ||
      (serializedBinary.d[20] as [number, Buffer])[0] !== 4 ||
      !Buffer.isBuffer((serializedBinary.d[20] as [number, Buffer])[1]) ||
      !(serializedBinary.d[20] as [number, Buffer])[1].equals(
        Buffer.from(
          model.int8Array.buffer,
          model.int8Array.byteOffset,
          model.int8Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Int8Array field", {
        expected: [
          4,
          Buffer.from(
            model.int8Array.buffer,
            model.int8Array.byteOffset,
            model.int8Array.byteLength,
          ),
        ],
        got: serializedBinary.d[20],
      });
      test = false;
    }

    // --- int16Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[21]) ||
      (serializedBinary.d[21] as [number, Buffer])[0] !== 5 ||
      !Buffer.isBuffer((serializedBinary.d[21] as [number, Buffer])[1]) ||
      !(serializedBinary.d[21] as [number, Buffer])[1].equals(
        Buffer.from(
          model.int16Array.buffer,
          model.int16Array.byteOffset,
          model.int16Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Int16Array field", {
        expected: [
          5,
          Buffer.from(
            model.int16Array.buffer,
            model.int16Array.byteOffset,
            model.int16Array.byteLength,
          ),
        ],
        got: serializedBinary.d[21],
      });
      test = false;
    }

    // --- int32Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[22]) ||
      (serializedBinary.d[22] as [number, Buffer])[0] !== 6 ||
      !Buffer.isBuffer((serializedBinary.d[22] as [number, Buffer])[1]) ||
      !(serializedBinary.d[22] as [number, Buffer])[1].equals(
        Buffer.from(
          model.int32Array.buffer,
          model.int32Array.byteOffset,
          model.int32Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Int32Array field", {
        expected: [
          6,
          Buffer.from(
            model.int32Array.buffer,
            model.int32Array.byteOffset,
            model.int32Array.byteLength,
          ),
        ],
        got: serializedBinary.d[22],
      });
      test = false;
    }

    // --- bigInt64Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[23]) ||
      (serializedBinary.d[23] as [number, Buffer])[0] !== 7 ||
      !Buffer.isBuffer((serializedBinary.d[23] as [number, Buffer])[1]) ||
      !(serializedBinary.d[23] as [number, Buffer])[1].equals(
        Buffer.from(
          model.bigInt64Array.buffer,
          model.bigInt64Array.byteOffset,
          model.bigInt64Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: BigInt64Array field", {
        expected: [
          7,
          Buffer.from(
            model.bigInt64Array.buffer,
            model.bigInt64Array.byteOffset,
            model.bigInt64Array.byteLength,
          ),
        ],
        got: serializedBinary.d[23],
      });
      test = false;
    }

    // --- float32Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[24]) ||
      (serializedBinary.d[24] as [number, Buffer])[0] !== 8 ||
      !Buffer.isBuffer((serializedBinary.d[24] as [number, Buffer])[1]) ||
      !(serializedBinary.d[24] as [number, Buffer])[1].equals(
        Buffer.from(
          model.float32Array.buffer,
          model.float32Array.byteOffset,
          model.float32Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Float32Array field", {
        expected: [
          8,
          Buffer.from(
            model.float32Array.buffer,
            model.float32Array.byteOffset,
            model.float32Array.byteLength,
          ),
        ],
        got: serializedBinary.d[24],
      });
      test = false;
    }

    // --- float64Array (binary) ---
    if (
      !Array.isArray(serializedBinary.d[25]) ||
      (serializedBinary.d[25] as [number, Buffer])[0] !== 9 ||
      !Buffer.isBuffer((serializedBinary.d[25] as [number, Buffer])[1]) ||
      !(serializedBinary.d[25] as [number, Buffer])[1].equals(
        Buffer.from(
          model.float64Array.buffer,
          model.float64Array.byteOffset,
          model.float64Array.byteLength,
        ),
      )
    ) {
      log.error("Binary serializer test failed: Float64Array field", {
        expected: [
          9,
          Buffer.from(
            model.float64Array.buffer,
            model.float64Array.byteOffset,
            model.float64Array.byteLength,
          ),
        ],
        got: serializedBinary.d[25],
      });
      test = false;
    }

    if (test) {
      try {
        const deserializedBinary =
          await TestModel.deserialize(serializedBinary);

        // --- bigint ---
        if (deserializedBinary.bigint !== model.bigint) {
          log.error("Binary deserialization test failed: bigint", {
            expected: model.bigint,
            got: deserializedBinary.bigint,
          });
          test = false;
        }

        // --- buffer ---
        if (
          !Buffer.isBuffer(deserializedBinary.buffer) ||
          !deserializedBinary.buffer.equals(model.buffer)
        ) {
          log.error("Binary deserialization test failed: buffer", {
            expected: model.buffer,
            got: deserializedBinary.buffer,
          });
          test = false;
        }

        // --- nan ---
        if (!Number.isNaN(deserializedBinary.nan)) {
          log.error("Binary deserialization test failed: nan", {
            expected: NaN,
            got: deserializedBinary.nan,
          });
          test = false;
        }

        // --- infinity ---
        if (deserializedBinary.infinity !== Infinity) {
          log.error("Binary deserialization test failed: infinity", {
            expected: Infinity,
            got: deserializedBinary.infinity,
          });
          test = false;
        }

        // --- negInfinity ---
        if (deserializedBinary.negInfinity !== -Infinity) {
          log.error("Binary deserialization test failed: negInfinity", {
            expected: -Infinity,
            got: deserializedBinary.negInfinity,
          });
          test = false;
        }

        // --- uint8Array ---
        if (
          !(deserializedBinary.uint8Array instanceof Uint8Array) ||
          deserializedBinary.uint8Array.length !== model.uint8Array.length ||
          deserializedBinary.uint8Array[0] !== model.uint8Array[0]
        ) {
          log.error("Binary deserialization test failed: uint8Array", {
            expected: model.uint8Array,
            got: deserializedBinary.uint8Array,
          });
          test = false;
        }

        // --- uint16Array ---
        if (
          !(deserializedBinary.uint16Array instanceof Uint16Array) ||
          deserializedBinary.uint16Array.length !== model.uint16Array.length ||
          deserializedBinary.uint16Array[0] !== model.uint16Array[0]
        ) {
          log.error("Binary deserialization test failed: uint16Array", {
            expected: model.uint16Array,
            got: deserializedBinary.uint16Array,
          });
          test = false;
        }

        // --- uint32Array ---
        if (
          !(deserializedBinary.uint32Array instanceof Uint32Array) ||
          deserializedBinary.uint32Array.length !== model.uint32Array.length ||
          deserializedBinary.uint32Array[0] !== model.uint32Array[0]
        ) {
          log.error("Binary deserialization test failed: uint32Array", {
            expected: model.uint32Array,
            got: deserializedBinary.uint32Array,
          });
          test = false;
        }

        // --- bigUint64Array ---
        if (
          !(deserializedBinary.bigUint64Array instanceof BigUint64Array) ||
          deserializedBinary.bigUint64Array.length !==
            model.bigUint64Array.length ||
          deserializedBinary.bigUint64Array[0] !== model.bigUint64Array[0]
        ) {
          log.error("Binary deserialization test failed: bigUint64Array", {
            expected: model.bigUint64Array,
            got: deserializedBinary.bigUint64Array,
          });
          test = false;
        }

        // --- int8Array ---
        if (
          !(deserializedBinary.int8Array instanceof Int8Array) ||
          deserializedBinary.int8Array.length !== model.int8Array.length ||
          deserializedBinary.int8Array[0] !== model.int8Array[0]
        ) {
          log.error("Binary deserialization test failed: int8Array", {
            expected: model.int8Array,
            got: deserializedBinary.int8Array,
          });
          test = false;
        }

        // --- int16Array ---
        if (
          !(deserializedBinary.int16Array instanceof Int16Array) ||
          deserializedBinary.int16Array.length !== model.int16Array.length ||
          deserializedBinary.int16Array[0] !== model.int16Array[0]
        ) {
          log.error("Binary deserialization test failed: int16Array", {
            expected: model.int16Array,
            got: deserializedBinary.int16Array,
          });
          test = false;
        }

        // --- int32Array ---
        if (
          !(deserializedBinary.int32Array instanceof Int32Array) ||
          deserializedBinary.int32Array.length !== model.int32Array.length ||
          deserializedBinary.int32Array[0] !== model.int32Array[0]
        ) {
          log.error("Binary deserialization test failed: int32Array", {
            expected: model.int32Array,
            got: deserializedBinary.int32Array,
          });
          test = false;
        }

        // --- bigInt64Array ---
        if (
          !(deserializedBinary.bigInt64Array instanceof BigInt64Array) ||
          deserializedBinary.bigInt64Array.length !==
            model.bigInt64Array.length ||
          deserializedBinary.bigInt64Array[0] !== model.bigInt64Array[0]
        ) {
          log.error("Binary deserialization test failed: bigInt64Array", {
            expected: model.bigInt64Array,
            got: deserializedBinary.bigInt64Array,
          });
          test = false;
        }

        // --- float32Array ---
        if (
          !(deserializedBinary.float32Array instanceof Float32Array) ||
          deserializedBinary.float32Array.length !==
            model.float32Array.length ||
          deserializedBinary.float32Array[0] !== model.float32Array[0]
        ) {
          log.error("Binary deserialization test failed: float32Array", {
            expected: model.float32Array,
            got: deserializedBinary.float32Array,
          });
          test = false;
        }

        // --- float64Array ---
        if (
          !(deserializedBinary.float64Array instanceof Float64Array) ||
          deserializedBinary.float64Array.length !==
            model.float64Array.length ||
          deserializedBinary.float64Array[0] !== model.float64Array[0]
        ) {
          log.error("Binary deserialization test failed: float64Array", {
            expected: model.float64Array,
            got: deserializedBinary.float64Array,
          });
          test = false;
        }
      } catch (e) {
        log.error("Binary serializer test failed: Deserialization threw", {
          e,
        });
        test = false;
      }
    }

    // Migrations
    const oldData: SerializedData = {
      v: 1,
      d: {
        1: "old value",
      },
    };

    const migrated = (await MigrationTestModel.deserialize(
      oldData,
    )) as MigrationTestModel;

    if (migrated.v2Field !== "old value") {
      log.error("Serializer test failed: Migration failed", {
        migrated,
        expected: "old value",
      });
      test = false;
    }

    // Edge Case: Unknown fields
    const unknownData: SerializedData = {
      v: 1,
      d: {
        0: "val",
        99: "unknown",
      },
    };
    const unknownModel = (await TestModel.deserialize(
      unknownData,
    )) as TestModel;
    if (
      unknownModel.string !== "val" ||
      unknownModel.unknownFields[99] !== "unknown"
    ) {
      log.error("Serializer test failed: Unknown fields not preserved", {
        unknownModel,
        unknownData: unknownModel.unknownFields,
        inputted: unknownData,
      });
      test = false;
    }
    // #endregion

    // #region Profiles

    const profile = await bot.profiles.getOrCreate(bot.user!);
    if (!profile) {
      log.error("TestRunner", "Failed to get self profile");
      test = false;
    }

    //TODO: more tests with profiles

    // #endregion

    log.info("Test Result: " + (test ? greenBright`PASSED` : red`FAILED`));
  },

  onError: async (e, { bot }) => {
    bot.logger.error("TestRunner", "Test Error", e);
  },
});
