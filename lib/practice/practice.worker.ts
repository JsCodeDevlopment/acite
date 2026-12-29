import { runExercise } from './runner';
import type { Exercise } from './exercises';
self.onmessage = async ({
  data,
}: {
  data: { spec: Exercise; code: string; review: boolean; language: 'typescript' | 'javascript' };
}) => {
  self.postMessage(await runExercise(data.code, data.spec, data.review, data.language));
};
