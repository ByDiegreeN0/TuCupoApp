/** Sube una imagen elegida en el teléfono y devuelve la dirección con la que se guarda. */
export interface ServicioImagenes {
  subir(uriLocal: string): Promise<string>;
}

/** Una imagen recién elegida vive en el teléfono; una ya guardada viene del servidor. */
export function esImagenLocal(uri: string): boolean {
  return /^(file|content|ph|assets-library):/.test(uri);
}
