export interface UploadInput {
  id: string;
  dir: string;
  style?: string;
}

export interface UploadEnvironment {
  fetch: typeof fetch;
  pagesHost: (project: string) => Promise<string>;
  confirm: (text: string) => Promise<boolean>;
  deploy: (target: { project: string; dir: string; branch: string }) => Promise<string>;
}

export function checkBuild(dir: string): Promise<string[]> {
  return Promise.resolve([dir]);
}

export function upload(input: UploadInput, environment: UploadEnvironment): Promise<{ url: string }> {
  return Promise.resolve({ url: `${input.id}${typeof environment}` });
}
