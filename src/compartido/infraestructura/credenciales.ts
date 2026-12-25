/** Token de la sesión abierta. Lo fija `autenticacion` y lo leen los repositorios. */
let actual: string | null = null;

export const credenciales = {
  token: () => actual,
  fijar: (token: string | null) => {
    actual = token;
  },
};
