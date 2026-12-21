export const sitePath = (path: `/${string}`) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;
export const asset = (path: string) => sitePath(`/assets/${path}`);
