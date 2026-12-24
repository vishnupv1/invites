export function inviteApiBase(local?: boolean): string;
export function renderInviteOgFromCode(options: {
  code: string;
  apiBase: string;
  readCover: (id: string) => Promise<Buffer>;
  readFont: (file: string) => Promise<Buffer>;
}): Promise<Buffer | null>;
