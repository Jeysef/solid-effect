import { Effect, Fiber, Runtime, Stream } from "effect";
import { createComputed, onCleanup } from "solid-js";

/**
 * Creates an effect that runs whenever a stream emits
 * Combines Solid's createEffect with Effect Stream subscriptions
 */
export function createStreamEffect<A, E = never, R = never>(
  stream: Stream.Stream<A, E, R>,
  fn: (value: A) => void,
  options?: {
    runtime?: Runtime.Runtime<R>;
    onError?: (error: E) => void;
  }
) {
  const runtime =
    options?.runtime ?? (Runtime.defaultRuntime as Runtime.Runtime<R>);

  createComputed(() => {
    let fiber: Fiber.RuntimeFiber<void, E> | undefined;

    const onError = options?.onError;

    const runEffect = Stream.runForEach(stream, (a) =>
      Effect.sync(() => fn(a))
    ).pipe(
      Effect.catchAll((error: E) =>
        onError ? Effect.sync(() => onError(error)) : Effect.void
      )
    );

    fiber = Runtime.runFork(runtime)(runEffect);

    onCleanup(() => {
      if (fiber) {
        Runtime.runSync(runtime)(Fiber.interrupt(fiber));
      }
    });
  });
}
