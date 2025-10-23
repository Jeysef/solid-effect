import { Effect, Fiber, Runtime, Stream } from "effect";
import { Accessor, createSignal, onCleanup } from "solid-js";

/**
 * Converts an Effect Stream into a Solid Signal
 * Automatically subscribes to stream emissions and updates the signal
 */
export function createStreamSignal<A, E = never, R = never>(
  stream: Stream.Stream<A, E, R>,
  options?: {
    initialValue?: A;
    runtime?: Runtime.Runtime<R>;
    onError?: (error: E) => void;
  }
): [get: Accessor<A | undefined>, cleanup: () => void] {
  const [value, setValue] = createSignal<A | undefined>(options?.initialValue);

  const runtime =
    options?.runtime ?? (Runtime.defaultRuntime as Runtime.Runtime<R>);

  let fiber: Fiber.RuntimeFiber<void, E> | undefined;

  const runEffect = Stream.runForEach(stream, (a) =>
    Effect.sync(() => {
      setValue(() => a);
    })
  ).pipe(
    options?.onError
      ? Effect.catchAll((error: E) =>
          Effect.sync(() => options.onError!(error))
        )
      : Effect.catchAll(() => Effect.void)
  );

  fiber = Runtime.runFork(runtime)(runEffect);

  const cleanup = () => {
    if (fiber) {
      Runtime.runSync(runtime)(Fiber.interrupt(fiber));
    }
  };

  onCleanup(cleanup);

  return [value, cleanup];
}

/**
 * Simplified hook for stream subscription with automatic cleanup
 */
export function useStream<A, E = never, R = never>(
  stream: Stream.Stream<A, E, R>,
  initialValue?: A,
  options?: {
    runtime?: Runtime.Runtime<R>;
    onError?: (error: E) => void;
  }
): Accessor<A | undefined> {
  const [value] = createStreamSignal(stream, {
    initialValue,
    ...options,
  });
  return value;
}
