/** Uploads an image chosen on the phone and returns the address it is stored under. */
export interface ImageService {
  upload(localUri: string): Promise<string>;
}

/** A newly chosen image lives on the phone; a saved one comes from the server. */
export function isLocalImage(uri: string): boolean {
  return /^(file|content|ph|assets-library):/.test(uri);
}
