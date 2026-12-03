// Categorías de la tienda, tal como están en el panel: principales y subcategorías, en su orden.
// Solo se muestran las que tienen piezas: una categoría vacía no aparece (ni en la tienda ni en el menú).
// Si el panel no tiene categorías cargadas, la tienda y el menú se arman como antes (por tipo y especie).
import { tienda } from './tienda.js';
import { plano } from '../ui/util.js';

let promesa = null;
const todas = () => (promesa ??= tienda.categorias().catch(() => []));

/**
 * @param piezas las piezas a contar (por ejemplo, las criaturas y artefactos de la tienda)
 * @returns [{ handle, name, cuantas, muestra, hijas: [{ handle, name, cuantas, muestra }] }] solo con categorías que tienen piezas
 */
export async function categoriasCon(piezas) {
  const lista = await todas();
  const de = (handle) => piezas.filter((x) => (x.categories ?? []).some((c) => plano(c) === plano(handle)));
  const armar = (c) => {
    const suyas = de(c.handle);
    return { handle: c.handle, name: c.name, cuantas: suyas.length, muestra: suyas.find((x) => x.image) ?? suyas[0] ?? null };
  };
  return lista.filter((c) => !c.parent).map((c) => ({
    ...armar(c),
    hijas: lista.filter((h) => h.parent === c.handle).map(armar).filter((h) => h.cuantas > 0),
  })).filter((c) => c.cuantas > 0 || c.hijas.length);
}

/** Nombre de una categoría por su handle (para el título de /categoria/...). */
export async function nombreDeCategoria(handle) {
  return (await todas()).find((c) => plano(c.handle) === plano(handle))?.name ?? '';
}
