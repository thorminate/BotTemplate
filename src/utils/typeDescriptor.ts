import { SerializedData } from "#core/serializable.js";

/* ========================
 *  Primitive constructors
 * ======================== */

export type TypedArrayConstructor =
  | Uint8ArrayConstructor
  | Uint16ArrayConstructor
  | Uint32ArrayConstructor
  | BigUint64ArrayConstructor
  | Int8ArrayConstructor
  | Int16ArrayConstructor
  | Int32ArrayConstructor
  | BigInt64ArrayConstructor
  | Float32ArrayConstructor
  | Float64ArrayConstructor;

export type PrimitiveConstructor =
  | StringConstructor
  | NumberConstructor
  | BooleanConstructor
  | DateConstructor
  | BigIntConstructor
  | RegExpConstructor
  | TypedArrayConstructor
  | typeof URL
  | ErrorConstructor;

/* ==========
 *  Resolver
 * ========== */

export type TypeDescriptorResolver = (
  value: SerializedData,
) =>
  | NonResolvableTypeDescriptor
  | Promise<NonResolvableTypeDescriptor | undefined>
  | undefined;

/* =============
 *  Descriptors
 * ============= */

export interface ArrayTypeDescriptor {
  kind: "array";
  of: TypeDescriptor;
}

export interface MapDescriptor {
  kind: "map";
  key: TypeDescriptor;
  value: TypeDescriptor;
}

export interface SetDescriptor {
  kind: "set";
  of: TypeDescriptor;
}

export interface RecordDescriptor {
  kind: "record";
  of: TypeDescriptor;
}

export interface UnknownTypeDescriptor {
  kind: "unknown";
}

export interface ResolvableType {
  kind: "resolvable";
  resolver: TypeDescriptorResolver;
}

export type ClassConstructor = new (...args: unknown[]) => unknown;

export type AbstractTypeDescriptor =
  | ArrayTypeDescriptor
  | MapDescriptor
  | SetDescriptor
  | RecordDescriptor
  | UnknownTypeDescriptor
  | ResolvableType;

export type TypeDescriptor =
  | PrimitiveConstructor
  | ClassConstructor
  | AbstractTypeDescriptor;

export type NonResolvableTypeDescriptor =
  | PrimitiveConstructor
  | ClassConstructor
  | ArrayTypeDescriptor
  | MapDescriptor
  | SetDescriptor
  | RecordDescriptor
  | UnknownTypeDescriptor;

export default TypeDescriptor;

/* ==============================
 *  Type → runtime value mapping
 * ============================== */

export type TypeDescriptorValue<T extends TypeDescriptor> =
  T extends StringConstructor
    ? string
    : T extends NumberConstructor
      ? number
      : T extends BooleanConstructor
        ? boolean
        : T extends DateConstructor
          ? Date
          : T extends ClassConstructor
            ? InstanceType<T>
            : T extends ArrayTypeDescriptor
              ? Array<TypeDescriptorValue<T["of"]>>
              : T extends UnknownTypeDescriptor
                ? unknown
                : never;

/* =====================
 *  Constants & helpers
 * ===================== */

export const Unknown: UnknownTypeDescriptor = { kind: "unknown" };

export function arrayOf(of: TypeDescriptor): ArrayTypeDescriptor {
  return { kind: "array", of };
}

export function mapOf(k: TypeDescriptor, v: TypeDescriptor): MapDescriptor {
  return { kind: "map", key: k, value: v };
}

export function setOf(of: TypeDescriptor): SetDescriptor {
  return { kind: "set", of };
}

export function recordOf(of: TypeDescriptor): RecordDescriptor {
  return { kind: "record", of };
}

export function dynamicType(resolver: TypeDescriptorResolver): ResolvableType {
  return { kind: "resolvable", resolver };
}

export function describeType(type: TypeDescriptor): string {
  if (typeof type === "function") {
    return type.name || "[anonymous constructor]";
  }

  switch (type.kind) {
    case "array":
      return `Array<${describeType(type.of)}>`;
    case "map":
      return `Map<${describeType(type.key)}, ${describeType(type.value)}>`;
    case "set":
      return `Set<${describeType(type.of)}>`;
    case "record":
      return `Record<string, ${describeType(type.of)}>`;
    case "unknown":
      return "unknown";
    case "resolvable":
      return "[resolvable]";
    default:
      return "[invalid type]";
  }
}

/* ============
 *  Resolution
 * ============ */

export async function literalOf(
  descriptor: TypeDescriptor,
  value: SerializedData,
): Promise<NonResolvableTypeDescriptor> {
  if (isResolvableType(descriptor)) {
    return (await descriptor.resolver(value)) ?? Unknown;
  }

  return descriptor as NonResolvableTypeDescriptor;
}

/* ========
 *  Guards
 * ======== */

export function isPrimitive(
  type: TypeDescriptor,
): type is PrimitiveConstructor {
  return (
    type === String ||
    type === Number ||
    type === Boolean ||
    type === Date ||
    type === BigInt ||
    type === RegExp ||
    type === URL ||
    type === Error ||
    isTypedArrayConstructor(type)
  );
}

export function isTypedArrayConstructor(
  value: unknown,
): value is TypedArrayConstructor {
  return (
    value === Uint8Array ||
    value === Uint16Array ||
    value === Uint32Array ||
    value === Int8Array ||
    value === Int16Array ||
    value === Int32Array ||
    value === Float32Array ||
    value === Float64Array ||
    value === BigInt64Array ||
    value === BigUint64Array
  );
}

export const isResolvableType = (t: TypeDescriptor): t is ResolvableType =>
  hasKind(t, "resolvable") && typeof t.resolver === "function";

export const isArrayType = (t: TypeDescriptor): t is ArrayTypeDescriptor =>
  hasKind(t, "array") && "of" in t && isTypeDescriptor(t.of);

export const isMapType = (t: TypeDescriptor): t is MapDescriptor =>
  hasKind(t, "map") &&
  "key" in t &&
  isTypeDescriptor(t.key) &&
  "value" in t &&
  isTypeDescriptor(t.value);

export const isSetType = (t: TypeDescriptor): t is SetDescriptor =>
  hasKind(t, "set") && "of" in t && isTypeDescriptor(t.of);

export const isRecordType = (t: TypeDescriptor): t is RecordDescriptor =>
  hasKind(t, "record") && "of" in t && isTypeDescriptor(t.of);

export const isUnknownType = (t: TypeDescriptor): t is UnknownTypeDescriptor =>
  hasKind(t, "unknown");

export function isTypeDescriptor(type: unknown): type is TypeDescriptor {
  if (typeof type === "function") return true;

  if (typeof type !== "object" || type === null) return false;

  const t = type as AbstractTypeDescriptor;

  switch (t.kind) {
    case "array":
      return isTypeDescriptor(t.of);

    case "map":
      return isTypeDescriptor(t.key) && isTypeDescriptor(t.value);

    case "set":
      return isTypeDescriptor(t.of);

    case "record":
      return isTypeDescriptor(t.of);

    case "unknown":
      return true;

    case "resolvable":
      return typeof t.resolver === "function";

    default:
      return false;
  }
}

function hasKind<K extends AbstractTypeDescriptor["kind"]>(
  value: unknown,
  kind: K,
): value is { kind: K } {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    value.kind === kind
  );
}
