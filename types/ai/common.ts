import { DeepPartial } from "ai";

/**
 * Create a type from an object with all keys and nested keys set to optional.
 * The helper supports normal objects and Zod schemas (which are resolved automatically).
 * It always recurses into arrays.
 */
export type HoduiDeepPartial<T> = DeepPartial<T>;
