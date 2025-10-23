import { Stream } from "effect";

export type StreamOr<T> = T | Stream.Stream<T, any, any>;
