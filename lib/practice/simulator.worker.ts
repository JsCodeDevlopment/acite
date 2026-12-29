import { simulate } from './runner';
self.onmessage = async ({ data }: { data: { source: string; args: unknown[] } }) => {
  try {
    self.postMessage(await simulate(data.source, data.args));
  } catch {
    self.postMessage(null);
  }
};
