import { PERMISOS, normalizarPermisos, tieneAlguno, tienePermiso } from './permisos';

describe('tienePermiso', () => {
  it('concede solo lo que está en la lista', () => {
    expect(tienePermiso(['dashboard.read'], 'dashboard.read')).toBe(true);
    expect(tienePermiso(['dashboard.read'], 'clients.read')).toBe(false);
  });

  it('niega mientras los permisos no han cargado', () => {
    expect(tienePermiso(null, 'dashboard.read')).toBe(false);
    expect(tienePermiso(undefined, 'dashboard.read')).toBe(false);
  });

  it('niega un permiso que la app no conoce, aunque venga en la lista', () => {
    expect(tienePermiso(['root.all'], 'root.all')).toBe(false);
  });

  it('escribir no implica leer', () => {
    expect(tienePermiso(['services.write'], 'services.read')).toBe(false);
  });
});

describe('tieneAlguno', () => {
  it('basta con uno', () => {
    expect(
      tieneAlguno(['appointments.own.read'], ['appointments.read', 'appointments.own.read']),
    ).toBe(true);
  });

  it('niega con la lista vacía o sin cargar', () => {
    expect(tieneAlguno(['dashboard.read'], [])).toBe(false);
    expect(tieneAlguno(null, ['dashboard.read'])).toBe(false);
  });
});

describe('normalizarPermisos', () => {
  it('descarta desconocidos, repetidos y valores que no son texto', () => {
    expect(normalizarPermisos(['faq.read', 'faq.read', 'root.all', 7, null])).toEqual(['faq.read']);
  });

  it('devuelve vacío si la respuesta no es una lista', () => {
    expect(normalizarPermisos(undefined)).toEqual([]);
    expect(normalizarPermisos({ 0: 'faq.read' })).toEqual([]);
  });

  it('el catálogo no tiene duplicados', () => {
    expect(new Set(PERMISOS).size).toBe(PERMISOS.length);
  });
});
