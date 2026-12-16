// Slidev fusionne ce fichier avec sa propre configuration Vite.
// Les composants lisent ../data/resultats.json (source unique des chiffres), hors du dossier du deck.
export default {
  server: { fs: { allow: ['..'] } },
}
