import { visualize, type Demo } from './visual';
import { simulate } from './runner';
self.onmessage = async ({ data }: { data: { source?: string; args: unknown[]; demo?: Demo } }) => {
  try {
    self.postMessage(
      data.source
        ? await simulate(data.source, data.args)
        : data.demo
          ? await visualize(data.demo)
          : null,
    );
  } catch {
    self.postMessage(null);
  }
};
