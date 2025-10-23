import { Chunk, Effect, Stream } from "effect";
import { Accessor, createComputed } from "solid-js";

/**
 * Converts a Solid Signal into an Effect Stream
 */
export function signalToStream<T>(
  signal: Accessor<T>,
  options?: {
    bufferSize?: number;
  }
): Stream.Stream<T, never, never> {
  return Stream.async<T>((emit) => {
    const buffer: T[] = [];
    const maxBuffer = options?.bufferSize ?? 100;

    createComputed(() => {
      const value = signal();

      if (buffer.length < maxBuffer) {
        buffer.push(value);

        if (buffer.length > 0) {
          emit.chunk(Chunk.fromIterable(buffer));
          buffer.length = 0;
        }
      }
    });

    return Effect.sync(() => {
      buffer.length = 0;
    });
  });
}
