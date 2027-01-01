// Animations d'Iris : public/iris-celebrations.js est la copie de packages/celebrations/standalone/celebrations.js.
// Ne pas le modifier ici : corriger dans Iris, puis recopier.
interface Options { message?: string; duration?: number; dim?: number }
declare global {
  interface Window { IrisCelebrations?: { surprise(o?: Options): unknown } }
}

/** Feu d'artifice, confettis ou ballons, jamais deux fois de suite le même. */
export const feter = (message: string) => { window.IrisCelebrations?.surprise({ message }); };
