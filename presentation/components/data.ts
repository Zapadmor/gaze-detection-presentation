// Accès typé à la source unique des chiffres (../../data/resultats.json).
import resultats from '../../data/resultats.json'

export const R = resultats as Record<string, any>

/** Valeur à un chemin pointé, ex. "test.gp.ang_mean". */
export function get(path: string): any {
  return path.split('.').reduce((o: any, k) => (o == null ? undefined : o[k]), R)
}

/** Nombre à la française. */
export function fr(x: number, d = 1): string {
  return x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d })
}
