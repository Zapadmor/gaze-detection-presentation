// Source unique de la narration : notes Slidev (pnpm sync-notes) et script oral PDF (pnpm presentation-script).
// Les chiffres viennent de ../data/resultats.json via v(), jamais écrits en dur.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const R = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../data/resultats.json'), 'utf-8'))
const at = (p: string): any => p.split('.').reduce((o: any, k) => o?.[k], R)
/** Valeur formatée à la française : v('test.gp.ang_mean') -> "4,9 degrés" */
export function v(p: string, d = 1, unit = ' degrés'): string {
  const x = at(p)
  if (typeof x !== 'number') throw new Error(`Chemin absent de resultats.json : ${p}`)
  return Math.abs(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) + unit
}

export type SpeakerId = 'loudiern' | 'maksen' | 'yanis'

export interface Speaker { id: SpeakerId; fullName: string; part: string; color: string }

export const SPEAKERS: Speaker[] = [
  { id: 'loudiern', fullName: 'Loudiern Tharon', part: 'Acquisition', color: '#C9A600' },
  { id: 'maksen', fullName: 'Maksen Ghrous', part: 'Algorithme', color: '#E24D8B' },
  { id: 'yanis', fullName: 'Yanis Remmache', part: 'Calibration', color: '#2A78D6' },
]

export interface SlideScript {
  num: number
  title: string
  speaker: SpeakerId
  clicks: number
  /** Texte dit, avec [CLIC] aux moments où l'on avance */
  speech: string
  annex?: boolean
}

export const WPM = 135
export const CLICK_SEC = 1.5

export const SLIDE_SCRIPTS: SlideScript[] = [
  { num: 1, title: 'Couverture', speaker: 'loudiern', clicks: 0, speech:
    `Bonjour. Notre projet pose une question simple : peut-on suivre le regard d'un conducteur avec une caméra bon marché, au lieu d'un oculomètre infrarouge dédié et coûteux ? Nous l'avons fait dans la Renault Zoé de la plateforme, avec le Smart Eye comme juge de paix.` },
  { num: 2, title: "L'équipe", speaker: 'loudiern', clicks: 0, speech:
    `Nous sommes trois. Je me suis occupé de l'acquisition : capteurs, rosbags et repères. Maksen a construit la chaîne de traitement et la démonstration temps réel. Yanis a conçu la correction du biais et sa validation. Philippe Bonnifait nous encadre.` },
  { num: 3, title: 'Le problème', speaker: 'loudiern', clicks: 2, speech:
    `Le contexte est la conduite autonome supervisée. Dans une zone de restriction temporaire, par exemple des travaux, le véhicule roule seul mais doit s'assurer que le superviseur regarde la route ; sinon, il s'arrête. Il faut donc savoir, à chaque instant, où se porte le regard. [CLIC] Les systèmes industriels de surveillance du conducteur reposent sur des oculomètres infrarouges dédiés, précis mais coûteux et intégrés. La Zoé de la plateforme en possède un, le Smart Eye, mais elle a aussi une simple caméra RGB, avec une image bien plus pauvre. [CLIC] Notre objectif est donc d'estimer le regard avec cette caméra seule, de mesurer son écart au Smart Eye, que nous prenons comme vérité absolue, puis d'apprendre cet écart pour le corriger, avec une confiance associée à chaque image.` },
  { num: 4, title: "Le banc d'essai", speaker: 'loudiern', clicks: 1, speech:
    `Voici l'image réelle de la caméra RGB : 800 par 600 pixels, en faible lumière, compressée. Les yeux ne font que quelques dizaines de pixels : c'est tout le défi. À côté, le Smart Eye est un oculomètre infrarouge calibré sur le sujet ; il publie le regard à 60 hertz avec un indice de qualité. Les deux flux sont enregistrés dans un même rosbag ROS 2, sur le PC de la voiture : une horloge commune et un rejeu natif, ce qui nous permet de tout retraiter au bureau. [CLIC] La session du 10 décembre dure ${v('session.duree_s', 0, ' secondes')}, après une recalibration complète du Smart Eye et un meilleur éclairage. Les ${v('session.t_calib_s', 0, ' premières secondes')} servent à l'ajustement ; la fin de l'enregistrement sert au test, soit ${v('test.gp.n', 0, ' images')} que le modèle n'a jamais vues.` },
  { num: 5, title: 'Repères et synchronisation', speaker: 'loudiern', clicks: 2, speech:
    `Pour comparer deux capteurs, il faut le même repère et la même horloge. Tout est exprimé dans le repère base du véhicule : x vers l'avant, y vers la gauche, z vers le haut. L'azimut est positif quand le conducteur regarde à sa gauche. La caméra, elle, regarde vers l'arrière, vers le conducteur : son repère optique est retourné, et une erreur de signe à cet endroit fausse tout. Sa pose et ses paramètres internes nous ont été fournis, et nous les avons injectés dans les rosbags. [CLIC] Il restait un décalage temporel entre les deux capteurs. Nous l'avons estimé par intercorrélation des azimuts sur la calibration : il vaut ${v('delai_ms', 0, ' millisecondes')}. [CLIC] Ce détail compte : une saccade va à plusieurs centaines de degrés par seconde, donc dix millisecondes d'écart suffisent à créer plusieurs degrés d'erreur. Nous n'apprenons donc que sur les fixations, de bonne qualité. Je passe la parole à Maksen pour la chaîne de traitement.` },
  { num: 6, title: 'La chaîne de traitement', speaker: 'maksen', clicks: 6, speech:
    `Merci. La chaîne part de l'image de la caméra. [CLIC] MediaPipe détecte le visage, 478 points et la pose de la tête. [CLIC] L2CS-Net, un réseau pré-entraîné que nous ne réentraînons pas, estime le regard, que l'on ramène dans le repère du véhicule. [CLIC] En parallèle, on mesure la position de l'iris dans l'œil, une information géométrique indépendante du réseau. [CLIC] Ces entrées alimentent la correction du biais, [CLIC] qui produit le regard corrigé et une confiance. [CLIC] Le Smart Eye ne sert qu'à apprendre cette correction et à l'évaluer.` },
  { num: 7, title: 'Le biais brut', speaker: 'maksen', clicks: 1, speech:
    `Avant toute correction, L2CS se trompe en moyenne de ${v('test.raw.ang_mean')} sur le test. L'erreur est surtout en élévation, avec une médiane de ${v('test.raw.el_median')} , probablement parce que la caméra voit le visage légèrement par en dessous. Ce graphique montre le biais en azimut sur les images de calibration, en fonction de la direction estimée. On voit qu'il varie de plus de quarante degrés selon la zone regardée. La ligne verte, un biais constant, ne peut pas représenter ces amas. [CLIC] Il faut donc apprendre une loi, qui dépend de la direction du regard, mais aussi de l'iris et de la pose de tête. C'est le travail de Yanis.` },
  { num: 8, title: 'Le modèle : processus gaussien', speaker: 'yanis', clicks: 2, speech:
    `Merci. Nous apprenons le biais avec un processus gaussien, un par axe. Il prend sept entrées : l'azimut et l'élévation donnés par L2CS, la position de l'iris dans l'œil et l'ouverture des paupières, et la pose de la tête. [CLIC] Le noyau additionne trois termes. Une tendance linéaire, qui extrapole raisonnablement entre et au-delà des zones vues. Un terme RBF, qui capte les écarts locaux. Et un terme de bruit, qui régularise. Nous fixons ces réglages au lieu de les optimiser sur les données, pour limiter le sur-apprentissage ; je montrerai qu'ils sont à l'optimum. [CLIC] Enfin, les données sont équilibrées : au plus 25 images par case de trois degrés, pour qu'une cible fixée longtemps ne domine pas. Un dernier avantage : le processus gaussien donne aussi son incertitude, que nous réutilisons pour la confiance.` },
  { num: 9, title: 'Le piège de la validation', speaker: 'yanis', clicks: 1, speech:
    `Un point de méthode qui nous a coûté du temps. Un tirage classique 80/20, image par image, nous annonçait ${v('fuite_80_20_mediane')} de médiane. C'était trop beau, et faux : à 30 images par seconde, deux images consécutives sont presque identiques. L'une se retrouve en apprentissage, sa voisine en test, et le modèle la reconnaît au lieu de généraliser. [CLIC] Nous évaluons donc de deux façons honnêtes : un test temporel séparé, sur la fin de l'enregistrement, et une validation croisée par blocs de dix secondes, avec une seconde retirée autour de chaque bloc évalué, répétée plusieurs fois.` },
  { num: 10, title: 'Résultats', speaker: 'yanis', clicks: 4, speech:
    `Voici les résultats sur le test, en erreur angulaire moyenne avec intervalle de confiance. L2CS seul fait ${v('test.raw.ang_mean')}. [CLIC] Un biais constant corrige surtout l'élévation : ${v('test.const.ang_mean')}. [CLIC] Une loi quadratique descend à ${v('test.law.ang_mean')}. [CLIC] Et notre processus gaussien, avec l'iris et la tête, atteint ${v('test.gp.ang_mean')}, avec une médiane de ${v('test.gp.ang_median')}. [CLIC] L'erreur est divisée par trois, et c'est significatif. La validation croisée par blocs, sur tout l'enregistrement, confirme : ${v('cv.angulaire.moyenne')} en moyenne. À droite, les médianes séparées : moins de trois degrés en azimut comme en élévation.` },
  { num: 11, title: 'Avant / après', speaker: 'yanis', clicks: 0, speech:
    `Voici ce que cela donne dans le temps. En noir, le Smart Eye ; en couleur, la caméra, de L2CS seul en haut jusqu'au processus gaussien en bas. En haut, L2CS plafonne vers moins quarante degrés quand le conducteur regarde le rétroviseur droit, alors que le Smart Eye descend à moins cinquante-cinq. En bas, après correction, la courbe rose suit la référence, y compris dans ces grands angles. La médiane en azimut passe de ${v('test.raw.az_median')} à ${v('test.gp.az_median')}.` },
  { num: 12, title: 'Biais et variance', speaker: 'yanis', clicks: 1, speech:
    `Avec si peu de données, la vraie question est : notre modèle sous-apprend-il ou sur-apprend-il ? Nous avons répété la validation croisée par blocs cinq fois, avec des découpages différents. Chaque image reçoit ainsi plusieurs prédictions, ce qui permet de décomposer l'erreur en biais au carré plus variance. Les modèles simples, à gauche, ont une erreur d'entraînement haute et proche de la validation : c'est du sous-apprentissage. La loi quadratique a une variance énorme, ${v('biais_variance.complexite.az.quadratique.variance', 1, ' degrés carrés')} en azimut : elle sur-apprend, car un polynôme extrapole mal. [CLIC] Notre processus gaussien a l'erreur de validation la plus basse, et presque toute son erreur est du biais. Des modèles entraînés sur des données différentes se trompent de la même façon : ce n'est pas du sur-apprentissage, c'est une information qui manque dans nos entrées.` },
  { num: 13, title: "Recherche de l'optimum", speaker: 'yanis', clicks: 1, speech:
    `Pour vérifier le réglage, nous avons balayé ses deux paramètres : l'échelle, qui règle la souplesse, puis le bruit, qui règle la régularisation. À gauche des courbes, le modèle est trop raide : l'erreur d'entraînement est haute, c'est le sous-apprentissage. À droite, il est trop souple : l'erreur d'entraînement s'effondre mais la validation remonte, c'est le sur-apprentissage. [CLIC] Le réglage retenu, une échelle de ${v('optimum.az.echelle.optimum', 0, '')}, est exactement au minimum, sur les deux axes. Et ce minimum est plat, ce qui est rassurant pour une nouvelle session. La conclusion est claire : pour progresser, il faut de nouvelles entrées ou d'autres sessions, pas davantage de la même donnée. Je rends la parole à Maksen.` },
  { num: 14, title: 'Démonstration', speaker: 'maksen', clicks: 0, speech:
    `Voici huit secondes du test, extraites de la démonstration. À gauche, l'image de la caméra avec les deux flèches de regard. À droite, le plan azimut-élévation : en bleu, le Smart Eye ; en rose, notre modèle. Les cercles sont les erreurs de référence de la littérature. Le point rose reste la plupart du temps dans le cercle des méthodes calibrées, même quand le regard se déplace.` },
  { num: 15, title: 'Confiance et temps réel', speaker: 'maksen', clicks: 1, speech:
    `Chaque image reçoit aussi une confiance. Elle est apprise par une régression logistique sur trois indices : le désaccord entre l'estimation par l'iris et celle par L2CS, l'incertitude du processus gaussien, et l'instabilité récente du regard. Elle repère très bien les images inexploitables, avec une AUC de ${v('confiance.auc_inexploitable_hors_bloc', 2, '')}, contre ${v('confiance.auc_inexploitable_heuristique', 2, '')} pour notre première heuristique. En revanche, elle ne sait pas trier les petites erreurs entre elles. On s'en sert donc pour rejeter, pas pour pondérer. [CLIC] Côté temps réel, la démonstration rejoue le rosbag à sa cadence d'origine : ${v('temps_reel.fps_demo', 1, ' images par seconde')} sur un processeur de portable, sans GPU. La correction ne coûte que ${v('temps_reel.correction_ms', 1, ' millisecondes')} ; le goulot est le réseau, et son export ONNX est en cours.` },
  { num: 16, title: 'Pourquoi environ 4° suffit', speaker: 'maksen', clicks: 1, speech:
    `Reste une question : quatre à cinq degrés, est-ce suffisant ? D'abord, c'est le niveau de l'état de l'art calibré : FAZE et L2CS sont entre trois et quatre degrés, mais devant un écran, en conditions faciles. En voiture et sans calibration, IVGaze est à ${v('litterature.3.erreur', 1)}. [CLIC] Surtout, l'usage n'exige pas mieux. On ne cherche pas un point précis : on veut savoir quelle zone est regardée, route, rétroviseurs, compteur ou écran, et combien de temps les yeux quittent la route. Ces zones sont espacées de quinze à quarante degrés, et la décision se prend sur une durée, ce qui filtre les erreurs isolées. Loudiern va conclure.` },
  { num: 17, title: 'Garde-fous pour la voiture', speaker: 'loudiern', clicks: 2, speech:
    `Pour passer à une vraie voiture, le système doit savoir dire « je ne sais pas » plutôt que de se tromper en silence. D'abord le cadre : la fonction reste informative, elle n'agit jamais sur la conduite, et en cas de panne elle affiche simplement « indisponible ». [CLIC] Ensuite, chaque image est vérifiée : visage détecté, yeux ouverts, image nette, pose de tête dans le domaine appris, incertitude du modèle et amplitude de la correction bornées. [CLIC] Enfin, au niveau du système : la zone est décidée sur au moins deux cents millisecondes, un chien de garde surveille la latence et la cadence, et le modèle est lié à sa caméra et recalibré pour chaque conducteur, car le transfert d'une session à l'autre n'est pas acquis.` },
  { num: 18, title: 'Suite et conclusion', speaker: 'loudiern', clicks: 1, speech:
    `Pour la suite : dès demain, une nouvelle campagne, avec une calibration plus longue, des regards tête fixe et tête tournée, un test après être sorti puis remonté dans la voiture, et un second sujet. Le protocole d'évaluation sera figé avant de voir les données. Le 15 janvier, nous présenterons la démonstration en rejeu temps réel, avec les états de sortie et les premiers garde-fous. [CLIC] En résumé : une caméra bas coût, recalibrée sur un oculomètre, passe de ${v('test.raw.ang_mean')} à ${v('test.gp.ang_mean')} d'erreur moyenne. C'est le niveau des méthodes calibrées, et c'est assez pour savoir où regarde le conducteur. Merci de votre attention ; nous sommes prêts pour vos questions.` },
  { num: 19, title: 'Annexe : questions', speaker: 'yanis', clicks: 0, annex: true, speech:
    `Diapositive de réserve pour les questions.` },
]

export function wordCount(s: string): number {
  return s.replace(/\[CLIC\]/g, '').split(/\s+/).filter(Boolean).length
}
export function seconds(s: SlideScript): number {
  return Math.round((wordCount(s.speech) / WPM) * 60 + s.clicks * CLICK_SEC + 2)
}
export function clock(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}
