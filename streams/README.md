# @solid-effect/streams

Reactive streams integration between Effect-TS and SolidJS.

## Installation

```bash
pnpm add @solid-effect/streams solid-js effect
```

## Usage

```tsx
import { Stream, Schedule } from "effect";
import { useStream } from "@solid-effect/streams";

function Counter() {
  const count = useStream(
    Stream.iterate(0, n => n + 1).pipe(
      Stream.schedule(Schedule.spaced("1 second"))
    ),
    0
  );

  return <h1>Count: {count()}</h1>;
}
```

## API

- `createStreamSignal(stream, options?)` - Convert stream to signal
- `useStream(stream, initialValue?, options?)` - Simplified hook
- `createStreamEffect(stream, fn, options?)` - Run effects on emissions
- `signalToStream(signal, options?)` - Convert signal to stream

## License

MIT
