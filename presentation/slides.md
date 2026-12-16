---
theme: none
title: Regard du conducteur par caméra RGB bas coût
info: |
  Soutenance AI36 (UTC) : estimation du regard du conducteur par caméra RGB, recalibrée sur un Smart Eye
  Loudiern Tharon · Maksen Ghrous · Yanis Remmache
aspectRatio: 16/9
canvasWidth: 980
fonts:
  provider: none
colorSchema: light
highlighter: shiki
twoslash: false
drawings:
  enabled: false
transition: fade
mdc: true
layout: cover
---

<!-- SLIDE 01 - Couverture -->
<div style="width:100%;height:100%;padding:36px 52px 34px;display:grid;grid-template-columns:1fr 360px;gap:40px;">
<div style="display:flex;flex-direction:column;justify-content:space-between;min-width:0;">
<div style="display:flex;align-items:center;gap:14px;">
<img src="/logos/utc.svg" alt="Logo UTC" style="height:40px;width:auto;" />
<div class="kicker">AI36 · Semestre A26 · Génie Informatique</div>
</div>
<div>
<div style="width:64px;height:5px;background:var(--utc);margin-bottom:18px;"></div>
<h1 style="font-size:3.1rem;font-weight:700;line-height:1.02;letter-spacing:-0.035em;margin:0;">Où regarde le conducteur&nbsp;?</h1>
<p style="font-size:1.05rem;color:var(--encre-2);margin:16px 0 0;max-width:520px;line-height:1.5;">Estimation du regard par une <b style="color:var(--encre);">caméra RGB bas coût</b>, recalibrée sur un oculomètre Smart Eye, dans une Renault Zoé.</p>
</div>
<div style="border-top:1.5px solid var(--encre);padding-top:12px;display:flex;justify-content:space-between;gap:20px;">
<div><div class="kicker" style="margin-bottom:4px;">Équipe</div><div style="font-size:0.86rem;font-weight:600;">Loudiern Tharon · Maksen Ghrous · Yanis Remmache</div></div>
<div style="text-align:right;"><div class="kicker" style="margin-bottom:4px;">Encadrant</div><div style="font-size:0.86rem;font-weight:600;">Philippe Bonnifait</div></div>
</div>
</div>
<div style="display:flex;flex-direction:column;justify-content:center;gap:8px;">
<img src="/media/camera.jpg" alt="Image de la caméra RGB dans la Zoé" style="width:100%;border-radius:4px;display:block;" />
<div class="legende">Image réelle de la caméra RGB, 10 décembre 2026 : 800×600, faible lumière.</div>
</div>
</div>

<!--
[1 · Loudiern Tharon | 00:00-00:22 (22 s, 46 mots, 0 clic)]

Bonjour. Notre projet pose une question simple : peut-on suivre le regard d'un conducteur avec une caméra bon marché, au lieu d'un oculomètre infrarouge dédié et coûteux ? Nous l'avons fait dans la Renault Zoé de la plateforme, avec le Smart Eye comme juge de paix.
-->

---
layout: default
heading: "L'équipe"
section: "Présentation"
---

<!-- SLIDE 02 - Équipe -->
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px;height:100%;align-content:center;">
<div class="bloc utc">
<div class="kicker" style="color:var(--utc-fonce);">Acquisition</div>
<h3 style="font-size:1.1rem;margin-top:8px;">Loudiern Tharon</h3>
<ul style="margin-top:12px;"><li>Rosbags ROS 2 dans la Zoé</li><li>Repères, calibration caméra, synchronisation</li><li>Protocole et campagnes de mesure</li></ul>
</div>
<div class="bloc modele">
<div class="kicker" style="color:var(--modele);">Algorithme</div>
<h3 style="font-size:1.1rem;margin-top:8px;">Maksen Ghrous</h3>
<ul style="margin-top:12px;"><li>Visage, pose de tête, iris</li><li>Regard L2CS-Net</li><li>Démonstration temps réel, confiance</li></ul>
</div>
<div class="bloc loi">
<div class="kicker" style="color:var(--loi);">Calibration</div>
<h3 style="font-size:1.1rem;margin-top:8px;">Yanis Remmache</h3>
<ul style="margin-top:12px;"><li>Modèle du biais RGB / Smart Eye</li><li>Processus gaussien</li><li>Validation, biais et variance</li></ul>
</div>
</div>

<!--
[2 · Loudiern Tharon | 00:22-00:42 (20 s, 40 mots, 0 clic)]

Nous sommes trois. Je me suis occupé de l'acquisition : capteurs, rosbags et repères. Maksen a construit la chaîne de traitement et la démonstration temps réel. Yanis a conçu la correction du biais et sa validation. Philippe Bonnifait nous encadre.
-->

---
layout: default
heading: "Le problème : savoir si le superviseur regarde la route"
section: "Contexte"
clicks: 2
---

<!-- SLIDE 03 - Problème -->
<div class="grille" style="height:100%;align-content:center;padding-top:6px;">
<div class="span-4 bloc"><div class="kicker">Contexte</div><h3 style="margin-top:6px;">Conduite autonome supervisée</h3><p>En zone de travaux, le véhicule vérifie que le superviseur <b>regarde la route</b>, sinon il s'arrête.</p></div>
<div v-click class="span-4 bloc alerte"><div class="kicker">Constat</div><h3 style="margin-top:6px;">Oculomètre coûteux</h3><p>Les systèmes industriels utilisent un oculomètre infrarouge dédié. La Zoé en a un (Smart Eye), <b>et</b> une caméra RGB bas coût, à l'image bien plus pauvre.</p></div>
<div v-click class="span-4 bloc modele"><div class="kicker">Objectif</div><h3 style="margin-top:6px;">Faire avec la caméra RGB</h3><p>Estimer le regard, mesurer l'écart au Smart Eye <b>pris comme vérité absolue</b>, l'apprendre et le corriger, avec une confiance par image.</p></div>
</div>

<!--
[3 · Loudiern Tharon | 00:42-01:43 (61 s, 127 mots, 2 clics)]

Le contexte est la conduite autonome supervisée. Dans une zone de restriction temporaire, par exemple des travaux, le véhicule roule seul mais doit s'assurer que le superviseur regarde la route ; sinon, il s'arrête. Il faut donc savoir, à chaque instant, où se porte le regard. [CLIC] Les systèmes industriels de surveillance du conducteur reposent sur des oculomètres infrarouges dédiés, précis mais coûteux et intégrés. La Zoé de la plateforme en possède un, le Smart Eye, mais elle a aussi une simple caméra RGB, avec une image bien plus pauvre. [CLIC] Notre objectif est donc d'estimer le regard avec cette caméra seule, de mesurer son écart au Smart Eye, que nous prenons comme vérité absolue, puis d'apprendre cet écart pour le corriger, avec une confiance associée à chaque image.
-->

---
layout: default
heading: "Le banc d'essai : deux capteurs dans la Zoé"
section: "Acquisition"
clicks: 1
---

<!-- SLIDE 04 - Banc -->
<div class="grille" style="height:100%;">
<div class="span-6" style="display:flex;flex-direction:column;gap:6px;min-height:0;">
<img src="/media/camera.jpg" alt="Image de la caméra RGB" class="figure" style="object-fit:cover;border-radius:4px;" />
<div class="legende">Caméra RGB : 800×600, ~30 Hz, yeux de quelques dizaines de pixels.</div>
</div>
<div class="span-6" style="display:flex;flex-direction:column;gap:14px;">
<div class="bloc"><h3>Smart Eye : la vérité</h3><p>Oculomètre infrarouge calibré sur le sujet, ~60 Hz, avec un indice de qualité.</p></div>
<div class="bloc"><h3>Caméra RGB : le capteur étudié</h3><p>Compressée, faible lumière, placée devant le conducteur et tournée vers lui.</p></div>
<div class="bloc"><h3>Un seul rosbag ROS 2</h3><p>Une horloge commune, rejeu natif, calibration caméra injectée.</p></div>
<div v-click class="retenir">Session du 10/12 : <b><V k="session.duree_s" :d="0" u=" s" /></b>. Ajustement sur 0–<V k="session.t_calib_s" :d="0" u=" s" />, test sur <V k="session.t_test_s.0" :d="0" u="" />–<V k="session.t_test_s.1" :d="0" u=" s" /> (<V k="test.gp.n" :d="0" u=" images" /> jamais vues).</div>
</div>
</div>

<!--
[4 · Loudiern Tharon | 01:43-02:46 (63 s, 134 mots, 1 clic)]

Voici l'image réelle de la caméra RGB : 800 par 600 pixels, en faible lumière, compressée. Les yeux ne font que quelques dizaines de pixels : c'est tout le défi. À côté, le Smart Eye est un oculomètre infrarouge calibré sur le sujet ; il publie le regard à 60 hertz avec un indice de qualité. Les deux flux sont enregistrés dans un même rosbag ROS 2, sur le PC de la voiture : une horloge commune et un rejeu natif, ce qui nous permet de tout retraiter au bureau. [CLIC] La session du 10 décembre dure 210 secondes, après une recalibration complète du Smart Eye et un meilleur éclairage. Les 163 premières secondes servent à l'ajustement ; la fin de l'enregistrement sert au test, soit 1 326 images que le modèle n'a jamais vues.
-->

---
layout: default
heading: "Même repère, même horloge"
section: "Acquisition"
clicks: 2
---

<!-- SLIDE 05 - Repères et synchronisation -->
<div class="grille" style="height:100%;align-content:center;">
<div class="span-4 bloc utc"><div class="kicker">Repère base</div><h3 style="margin-top:6px;">x avant, y gauche, z haut</h3><p>Azimut θ = atan2(y, x), positif vers la gauche du conducteur ; élévation φ = asin(z).</p><p style="margin-top:8px;">La caméra regarde vers l'arrière : son repère optique est retourné (z = −x<sub>link</sub>). Pose et intrinsèques sont injectées dans les rosbags.</p></div>
<div v-click class="span-4 bloc loi"><div class="kicker">Horloge</div><h3 style="margin-top:6px;">Décalage δ = <V k="delai_ms" :d="0" u=" ms" /></h3><p>Smart Eye interpolé aux instants des images ; δ estimé par intercorrélation des azimuts sur la calibration.</p></div>
<div v-click class="span-4 bloc modele"><div class="kicker">Sélection</div><h3 style="margin-top:6px;">Fixations seulement</h3><p>Une saccade dépasse plusieurs centaines de °/s : 10 ms d'écart = plusieurs degrés. On apprend sur ω &lt; 30°/s et qualité Smart Eye ≥ 0,5.</p></div>
</div>

<!--
[5 · Loudiern Tharon | 02:46-04:00 (74 s, 156 mots, 2 clics)]

Pour comparer deux capteurs, il faut le même repère et la même horloge. Tout est exprimé dans le repère base du véhicule : x vers l'avant, y vers la gauche, z vers le haut. L'azimut est positif quand le conducteur regarde à sa gauche. La caméra, elle, regarde vers l'arrière, vers le conducteur : son repère optique est retourné, et une erreur de signe à cet endroit fausse tout. Sa pose et ses paramètres internes nous ont été fournis, et nous les avons injectés dans les rosbags. [CLIC] Il restait un décalage temporel entre les deux capteurs. Nous l'avons estimé par intercorrélation des azimuts sur la calibration : il vaut 35 millisecondes. [CLIC] Ce détail compte : une saccade va à plusieurs centaines de degrés par seconde, donc dix millisecondes d'écart suffisent à créer plusieurs degrés d'erreur. Nous n'apprenons donc que sur les fixations, de bonne qualité. Je passe la parole à Maksen pour la chaîne de traitement.
-->

---
layout: default
heading: "La chaîne de traitement"
section: "Algorithme"
clicks: 6
---

<!-- SLIDE 06 - Pipeline -->
<div style="height:100%;display:flex;flex-direction:column;justify-content:center;">
<PipelineDiagram />
</div>

<!--
[6 · Maksen Ghrous | 04:00-04:48 (48 s, 84 mots, 6 clics)]

Merci. La chaîne part de l'image de la caméra. [CLIC] MediaPipe détecte le visage, 478 points et la pose de la tête. [CLIC] L2CS-Net, un réseau pré-entraîné que nous ne réentraînons pas, estime le regard, que l'on ramène dans le repère du véhicule. [CLIC] En parallèle, on mesure la position de l'iris dans l'œil, une information géométrique indépendante du réseau. [CLIC] Ces entrées alimentent la correction du biais, [CLIC] qui produit le regard corrigé et une confiance. [CLIC] Le Smart Eye ne sert qu'à apprendre cette correction et à l'évaluer.
-->

---
layout: default
heading: "Le biais brut n'est pas un simple décalage"
subtitle: "Biais en azimut sur les images de calibration : il dépend de la zone regardée."
section: "Algorithme"
clicks: 1
---

<!-- SLIDE 07 - Biais brut -->
<div class="grille" style="height:100%;">
<div class="span-8" style="min-height:0;"><img src="/media/loi_biais_azimut.png" alt="Loi du biais en azimut" class="figure" /></div>
<div class="span-4" style="display:flex;flex-direction:column;gap:14px;justify-content:center;">
<div><div class="kicker">L2CS seul, sur le test</div><div class="chiffre" style="font-size:3rem;color:var(--brut);margin-top:6px;"><V k="test.raw.ang_mean" /></div><div class="legende">erreur angulaire moyenne</div></div>
<div v-click class="retenir">Un biais constant (ligne verte) ne suffit pas : il faut une <b>loi</b> qui dépend du regard, de l'iris et de la tête.</div>
</div>
</div>

<!--
[7 · Maksen Ghrous | 04:48-05:40 (52 s, 109 mots, 1 clic)]

Avant toute correction, L2CS se trompe en moyenne de 14,5 degrés sur le test. L'erreur est surtout en élévation, avec une médiane de 12,0 degrés , probablement parce que la caméra voit le visage légèrement par en dessous. Ce graphique montre le biais en azimut sur les images de calibration, en fonction de la direction estimée. On voit qu'il varie de plus de quarante degrés selon la zone regardée. La ligne verte, un biais constant, ne peut pas représenter ces amas. [CLIC] Il faut donc apprendre une loi, qui dépend de la direction du regard, mais aussi de l'iris et de la pose de tête. C'est le travail de Yanis.
-->

---
layout: default
heading: "Le modèle : un processus gaussien par axe"
section: "Calibration"
clicks: 2
---

<!-- SLIDE 08 - Modèle GP -->
<div class="grille" style="height:100%;align-content:center;">
<div class="span-4 bloc"><div class="kicker">Entrées (7)</div><h3 style="margin-top:6px;">Regard, iris, tête</h3><ul><li>Azimut et élévation L2CS</li><li>Iris dans l'œil : h, v, ouverture</li><li>Pose de tête : lacet, tangage</li></ul></div>
<div v-click class="span-4 bloc modele"><div class="kicker">Noyau</div><h3 style="margin-top:6px;">Linéaire + RBF + bruit</h3><ul><li>Tendance linéaire : extrapole entre les zones</li><li>RBF (échelle <V k="hyper.length" :d="0" u="" />) : écarts locaux</li><li>Bruit (<V k="hyper.noise" u="" />) : régularise</li></ul></div>
<div v-click class="span-4 bloc utc"><div class="kicker">Données</div><h3 style="margin-top:6px;">Équilibrées</h3><ul><li>Au plus 25 images par case de 3°×3°</li><li><V k="n_calib" :d="0" u=" images" /> d'ajustement</li><li>Hyperparamètres fixés, non optimisés sur les données</li></ul></div>
</div>
<div class="legende" style="margin-top:14px;">Correction : θ<sub>corr</sub> = θ̂ − f<sub>θ</sub>(x), et de même en élévation. Le GP fournit aussi une incertitude, utilisée par la confiance.</div>

<!--
[8 · Yanis Remmache | 05:40-06:45 (65 s, 134 mots, 2 clics)]

Merci. Nous apprenons le biais avec un processus gaussien, un par axe. Il prend sept entrées : l'azimut et l'élévation donnés par L2CS, la position de l'iris dans l'œil et l'ouverture des paupières, et la pose de la tête. [CLIC] Le noyau additionne trois termes. Une tendance linéaire, qui extrapole raisonnablement entre et au-delà des zones vues. Un terme RBF, qui capte les écarts locaux. Et un terme de bruit, qui régularise. Nous fixons ces réglages au lieu de les optimiser sur les données, pour limiter le sur-apprentissage ; je montrerai qu'ils sont à l'optimum. [CLIC] Enfin, les données sont équilibrées : au plus 25 images par case de trois degrés, pour qu'une cible fixée longtemps ne domine pas. Un dernier avantage : le processus gaussien donne aussi son incertitude, que nous réutilisons pour la confiance.
-->

---
layout: default
heading: "Le piège de la validation"
subtitle: "Deux images consécutives sont presque identiques : le découpage doit respecter le temps."
section: "Calibration"
clicks: 1
---

<!-- SLIDE 09 - Validation -->
<div class="grille" style="height:100%;align-content:center;">
<div class="span-8" style="display:flex;align-items:center;"><ValidationDiagram /></div>
<div class="span-4" style="display:flex;flex-direction:column;gap:12px;">
<div class="bloc alerte"><h3>80/20 image par image</h3><p>Annonce <b><V k="fuite_80_20_mediane" /></b> de médiane : <b>faux</b>, le modèle reconnaît des images voisines.</p></div>
<div class="bloc ok"><h3>Ce que nous faisons</h3><p>Test temporel séparé + validation croisée par blocs de 10 s, 1 s de purge, répétée.</p></div>
</div>
</div>

<!--
[9 · Yanis Remmache | 06:45-07:31 (46 s, 96 mots, 1 clic)]

Un point de méthode qui nous a coûté du temps. Un tirage classique 80/20, image par image, nous annonçait 2,7 degrés de médiane. C'était trop beau, et faux : à 30 images par seconde, deux images consécutives sont presque identiques. L'une se retrouve en apprentissage, sa voisine en test, et le modèle la reconnaît au lieu de généraliser. [CLIC] Nous évaluons donc de deux façons honnêtes : un test temporel séparé, sur la fin de l'enregistrement, et une validation croisée par blocs de dix secondes, avec une seconde retirée autour de chaque bloc évalué, répétée plusieurs fois.
-->

---
layout: default
heading: "Résultats : l'erreur divisée par trois"
subtitle: "Erreur angulaire moyenne sur le test (images jamais vues), intervalle de confiance à 95 %."
section: "Calibration"
clicks: 4
---

<!-- SLIDE 10 - Résultats -->
<div class="grille" style="height:100%;">
<div class="span-8" style="display:flex;align-items:center;"><ResultChart /></div>
<div class="span-4" style="display:flex;flex-direction:column;gap:12px;justify-content:center;">
<table class="ed-table"><thead><tr><th>Médiane</th><th class="num">avant</th><th class="num">après</th></tr></thead>
<tbody><tr><td class="nom">Azimut</td><td class="num"><V k="test.raw.az_median" /></td><td class="num"><V k="test.gp.az_median" /></td></tr>
<tr><td class="nom">Élévation</td><td class="num"><V k="test.raw.el_median" /></td><td class="num"><V k="test.gp.el_median" /></td></tr>
<tr><td class="nom">Angulaire</td><td class="num"><V k="test.raw.ang_median" /></td><td class="num"><V k="test.gp.ang_median" /></td></tr></tbody></table>
<div class="retenir">Validation croisée par blocs : <b><V k="cv.angulaire.moyenne" /></b> en moyenne, <V k="cv.angulaire.mediane" /> en médiane.</div>
</div>
</div>

<!--
[10 · Yanis Remmache | 07:31-08:19 (48 s, 90 mots, 4 clics)]

Voici les résultats sur le test, en erreur angulaire moyenne avec intervalle de confiance. L2CS seul fait 14,5 degrés. [CLIC] Un biais constant corrige surtout l'élévation : 8,3 degrés. [CLIC] Une loi quadratique descend à 7,0 degrés. [CLIC] Et notre processus gaussien, avec l'iris et la tête, atteint 4,9 degrés, avec une médiane de 4,3 degrés. [CLIC] L'erreur est divisée par trois, et c'est significatif. La validation croisée par blocs, sur tout l'enregistrement, confirme : 4,2 degrés en moyenne. À droite, les médianes séparées : moins de trois degrés en azimut comme en élévation.
-->

---
layout: default
heading: "Avant / après sur le test"
subtitle: "Azimut : Smart Eye en noir, caméra RGB en couleur, de L2CS seul (haut) au processus gaussien (bas)."
section: "Calibration"
---

<!-- SLIDE 11 - Avant / après -->
<div style="height:100%;min-height:0;display:flex;justify-content:center;"><img src="/media/avant_apres_azimut.png" alt="Azimut avant et après correction" class="figure" /></div>

<!--
[11 · Yanis Remmache | 08:19-08:56 (37 s, 79 mots, 0 clic)]

Voici ce que cela donne dans le temps. En noir, le Smart Eye ; en couleur, la caméra, de L2CS seul en haut jusqu'au processus gaussien en bas. En haut, L2CS plafonne vers moins quarante degrés quand le conducteur regarde le rétroviseur droit, alors que le Smart Eye descend à moins cinquante-cinq. En bas, après correction, la courbe rose suit la référence, y compris dans ces grands angles. La médiane en azimut passe de 3,8 degrés à 2,7 degrés.
-->

---
layout: default
heading: "Biais ou variance ?"
subtitle: "Validation croisée k-fold par blocs (5 plis × 5 répétitions) : erreur = biais² + variance."
section: "Calibration"
clicks: 1
---

<!-- SLIDE 12 - Biais / variance -->
<div class="grille" style="height:100%;">
<div class="span-8" style="min-height:0;"><img src="/media/bv_complexite.png" alt="Biais et variance selon le modèle" class="figure" /></div>
<div class="span-4" style="display:flex;flex-direction:column;gap:12px;justify-content:center;">
<div class="bloc brut"><h3>Modèles simples</h3><p>Erreur d'entraînement haute : sous-apprentissage.</p></div>
<div class="bloc loi"><h3>Loi quadratique</h3><p>Variance de <V k="biais_variance.complexite.az.quadratique.variance" u=" deg²" /> en azimut : sur-apprentissage.</p></div>
<div v-click class="bloc modele"><h3>GP retenu</h3><p>Erreur la plus basse ; <V k="biais_variance.complexite.az.GP échelle 1 (retenu).biais2" u=" deg²" /> de biais² pour <V k="biais_variance.complexite.az.GP échelle 1 (retenu).variance" u=" deg²" /> de variance.</p></div>
</div>
</div>

<!--
[12 · Yanis Remmache | 08:56-09:58 (62 s, 132 mots, 1 clic)]

Avec si peu de données, la vraie question est : notre modèle sous-apprend-il ou sur-apprend-il ? Nous avons répété la validation croisée par blocs cinq fois, avec des découpages différents. Chaque image reçoit ainsi plusieurs prédictions, ce qui permet de décomposer l'erreur en biais au carré plus variance. Les modèles simples, à gauche, ont une erreur d'entraînement haute et proche de la validation : c'est du sous-apprentissage. La loi quadratique a une variance énorme, 36,3 degrés carrés en azimut : elle sur-apprend, car un polynôme extrapole mal. [CLIC] Notre processus gaussien a l'erreur de validation la plus basse, et presque toute son erreur est du biais. Des modèles entraînés sur des données différentes se trompent de la même façon : ce n'est pas du sur-apprentissage, c'est une information qui manque dans nos entrées.
-->

---
layout: default
heading: "Recherche de l'optimum"
subtitle: "Balayage de l'échelle (souplesse) puis du bruit (régularisation) du processus gaussien."
section: "Calibration"
clicks: 1
---

<!-- SLIDE 13 - Optimum -->
<div class="grille" style="height:100%;">
<div class="span-8" style="min-height:0;"><img src="/media/bv_optimum.png" alt="Optimum biais/variance" class="figure" /></div>
<div class="span-4" style="display:flex;flex-direction:column;gap:12px;justify-content:center;">
<div class="bloc"><h3>← Sous-apprentissage</h3><p>Échelle ≥ 3 : modèle trop raide, biais dominant.</p></div>
<div class="bloc"><h3>Sur-apprentissage →</h3><p>Échelle ou bruit trop petits : entraînement ≈ 0, validation qui remonte.</p></div>
<div v-click class="retenir">Optimum : échelle <b><V k="optimum.az.echelle.optimum" :d="0" u="" /></b> sur les deux axes, le réglage retenu. Minimum plat : il faut de <b>nouvelles entrées ou sessions</b>, pas plus de la même donnée.</div>
</div>
</div>

<!--
[13 · Yanis Remmache | 09:58-10:51 (53 s, 112 mots, 1 clic)]

Pour vérifier le réglage, nous avons balayé ses deux paramètres : l'échelle, qui règle la souplesse, puis le bruit, qui règle la régularisation. À gauche des courbes, le modèle est trop raide : l'erreur d'entraînement est haute, c'est le sous-apprentissage. À droite, il est trop souple : l'erreur d'entraînement s'effondre mais la validation remonte, c'est le sur-apprentissage. [CLIC] Le réglage retenu, une échelle de 1, est exactement au minimum, sur les deux axes. Et ce minimum est plat, ce qui est rassurant pour une nouvelle session. La conclusion est claire : pour progresser, il faut de nouvelles entrées ou d'autres sessions, pas davantage de la même donnée. Je rends la parole à Maksen.
-->

---
layout: default
heading: "Démonstration : Smart Eye contre caméra corrigée"
subtitle: "Extrait de 8 s du test. Bleu : Smart Eye ; rose : notre modèle ; cercles : erreurs de la littérature."
section: "Démonstration"
---

<!-- SLIDE 14 - Démo -->
<div style="height:100%;min-height:0;display:flex;justify-content:center;align-items:center;">
<video src="/media/demo.mp4" autoplay loop muted playsinline style="max-height:100%;max-width:100%;border-radius:4px;"></video>
</div>

<!--
[14 · Maksen Ghrous | 10:51-11:23 (32 s, 67 mots, 0 clic)]

Voici huit secondes du test, extraites de la démonstration. À gauche, l'image de la caméra avec les deux flèches de regard. À droite, le plan azimut-élévation : en bleu, le Smart Eye ; en rose, notre modèle. Les cercles sont les erreurs de référence de la littérature. Le point rose reste la plupart du temps dans le cercle des méthodes calibrées, même quand le regard se déplace.
-->

---
layout: default
heading: "Confiance et temps réel"
section: "Algorithme"
clicks: 1
---

<!-- SLIDE 15 - Confiance et temps réel -->
<div class="grille" style="height:100%;">
<div class="span-6" style="display:flex;flex-direction:column;gap:12px;justify-content:center;">
<div class="bloc modele"><div class="kicker">Confiance apprise</div><h3 style="margin-top:6px;">Désaccord iris / L2CS, incertitude du GP, instabilité</h3><p>Repère les images inexploitables : AUC <b><V k="confiance.auc_inexploitable_hors_bloc" :d="2" u="" /></b> (heuristique : <V k="confiance.auc_inexploitable_heuristique" :d="2" u="" />).</p><p style="margin-top:6px;">Ne classe pas les petites erreurs (AUC <V k="confiance.auc_erreurs_fines_test" :d="2" u="" />) : elle sert à <b>rejeter</b>.</p></div>
</div>
<div v-click class="span-6" style="display:flex;flex-direction:column;gap:16px;justify-content:center;">
<div><div class="kicker">Rejeu temps réel, CPU de portable</div><div class="chiffre" style="font-size:3rem;margin-top:6px;"><V k="temps_reel.fps_demo" u=" img/s" /></div></div>
<table class="ed-table"><tbody>
<tr><td class="nom">L2CS-Net (goulot)</td><td class="num">≈ <V k="temps_reel.l2cs_ms" :d="0" u=" ms" /></td></tr>
<tr><td class="nom">Correction du biais</td><td class="num"><V k="temps_reel.correction_ms" u=" ms" /></td></tr>
</tbody></table>
<div class="legende">Export ONNX du réseau en cours pour gagner en cadence.</div>
</div>
</div>

<!--
[15 · Maksen Ghrous | 11:23-12:19 (56 s, 119 mots, 1 clic)]

Chaque image reçoit aussi une confiance. Elle est apprise par une régression logistique sur trois indices : le désaccord entre l'estimation par l'iris et celle par L2CS, l'incertitude du processus gaussien, et l'instabilité récente du regard. Elle repère très bien les images inexploitables, avec une AUC de 0,98, contre 0,76 pour notre première heuristique. En revanche, elle ne sait pas trier les petites erreurs entre elles. On s'en sert donc pour rejeter, pas pour pondérer. [CLIC] Côté temps réel, la démonstration rejoue le rosbag à sa cadence d'origine : 9,8 images par seconde sur un processeur de portable, sans GPU. La correction ne coûte que 5,2 millisecondes ; le goulot est le réseau, et son export ONNX est en cours.
-->

---
layout: default
heading: "Pourquoi environ 4° suffit"
subtitle: "Erreur angulaire moyenne : notre modèle face aux références (conditions différentes, à titre indicatif)."
section: "Usage"
clicks: 1
---

<!-- SLIDE 16 - Pourquoi 4° -->
<div class="grille" style="height:100%;">
<div class="span-7" style="display:flex;align-items:center;"><LitChart /></div>
<div class="span-5" style="display:flex;flex-direction:column;gap:12px;justify-content:center;">
<div class="bloc"><h3>Niveau de l'état de l'art calibré</h3><p>Obtenu devant un écran ; en voiture sans calibration, IVGaze est à <V k="litterature.3.erreur" :d="2" />.</p></div>
<div v-click class="bloc utc"><h3>L'usage n'en demande pas plus</h3><p>On veut la <b>zone</b> regardée (route, rétroviseurs, compteur, écran), espacées de 15 à 40°, et <b>combien de temps</b> les yeux quittent la route.</p></div>
</div>
</div>

<!--
[16 · Maksen Ghrous | 12:19-13:10 (51 s, 107 mots, 1 clic)]

Reste une question : quatre à cinq degrés, est-ce suffisant ? D'abord, c'est le niveau de l'état de l'art calibré : FAZE et L2CS sont entre trois et quatre degrés, mais devant un écran, en conditions faciles. En voiture et sans calibration, IVGaze est à 6,7 degrés. [CLIC] Surtout, l'usage n'exige pas mieux. On ne cherche pas un point précis : on veut savoir quelle zone est regardée, route, rétroviseurs, compteur ou écran, et combien de temps les yeux quittent la route. Ces zones sont espacées de quinze à quarante degrés, et la décision se prend sur une durée, ce qui filtre les erreurs isolées. Loudiern va conclure.
-->

---
layout: default
heading: "Garde-fous avant une vraie voiture"
subtitle: "Le système doit savoir dire « je ne sais pas » plutôt que se tromper en silence."
section: "Usage"
clicks: 2
---

<!-- SLIDE 17 - Garde-fous -->
<div class="grille" style="height:100%;align-content:center;">
<div class="span-4 bloc utc"><div class="kicker">Cadre</div><h3 style="margin-top:6px;">Informatif seulement</h3><ul><li>Jamais d'action sur la conduite</li><li>SOTIF (ISO 21448)</li><li>En panne : « indisponible »</li></ul></div>
<div v-click class="span-4 bloc modele"><div class="kicker">Par image</div><h3 style="margin-top:6px;">Entrée et modèle</h3><ul><li>Visage, yeux ouverts, image nette</li><li>Pose dans le domaine appris</li><li>Incertitude du GP bornée, correction &lt; 45°</li></ul></div>
<div v-click class="span-4 bloc loi"><div class="kicker">Dans le temps</div><h3 style="margin-top:6px;">Système</h3><ul><li>Zone décidée sur ≥ 200 ms</li><li>Chien de garde : latence, cadence</li><li>Modèle lié à sa caméra, recalibré par conducteur</li></ul></div>
</div>
<div class="legende" style="margin-top:14px;">Sorties : OK · inconnu · dégradé · indisponible. Détail dans le rapport, section 9.</div>

<!--
[17 · Loudiern Tharon | 13:10-14:11 (61 s, 126 mots, 2 clics)]

Pour passer à une vraie voiture, le système doit savoir dire « je ne sais pas » plutôt que de se tromper en silence. D'abord le cadre : la fonction reste informative, elle n'agit jamais sur la conduite, et en cas de panne elle affiche simplement « indisponible ». [CLIC] Ensuite, chaque image est vérifiée : visage détecté, yeux ouverts, image nette, pose de tête dans le domaine appris, incertitude du modèle et amplitude de la correction bornées. [CLIC] Enfin, au niveau du système : la zone est décidée sur au moins deux cents millisecondes, un chien de garde surveille la latence et la cadence, et le modèle est lié à sa caméra et recalibré pour chaque conducteur, car le transfert d'une session à l'autre n'est pas acquis.
-->

---
layout: default
heading: "Suite et conclusion"
section: "Conclusion"
clicks: 1
---

<!-- SLIDE 18 - Conclusion -->
<div class="grille" style="height:100%;">
<div class="span-5" style="display:flex;flex-direction:column;gap:12px;">
<div class="bloc"><div class="kicker">17 décembre</div><h3 style="margin-top:6px;">Nouvelle campagne</h3><p>Calibration plus longue, tête fixe et tournée, test après être sorti du véhicule, second sujet.</p></div>
<div class="bloc"><div class="kicker">15 janvier 2027</div><h3 style="margin-top:6px;">Démonstration</h3><p>Rejeu temps réel avec états de sortie et premiers garde-fous.</p></div>
</div>
<div v-click class="span-7" style="display:flex;flex-direction:column;justify-content:center;gap:14px;">
<div class="kicker">En résumé</div>
<div style="display:flex;align-items:baseline;gap:18px;"><span class="chiffre" style="font-size:2.6rem;color:var(--brut);"><V k="test.raw.ang_mean" /></span><span style="font-size:1.6rem;color:var(--encre-muette);">→</span><span class="chiffre" style="font-size:3.6rem;color:var(--modele);"><V k="test.gp.ang_mean" /></span></div>
<p style="font-size:0.92rem;line-height:1.5;color:var(--encre-2);margin:0;">Une caméra bas coût recalibrée sur un oculomètre atteint le niveau des méthodes calibrées : assez pour savoir <b style="color:var(--encre);">où regarde le conducteur</b>.</p>
</div>
</div>

<!--
[18 · Loudiern Tharon | 14:11-15:04 (53 s, 111 mots, 1 clic)]

Pour la suite : dès demain, une nouvelle campagne, avec une calibration plus longue, des regards tête fixe et tête tournée, un test après être sorti puis remonté dans la voiture, et un second sujet. Le protocole d'évaluation sera figé avant de voir les données. Le 15 janvier, nous présenterons la démonstration en rejeu temps réel, avec les états de sortie et les premiers garde-fous. [CLIC] En résumé : une caméra bas coût, recalibrée sur un oculomètre, passe de 14,5 degrés à 4,9 degrés d'erreur moyenne. C'est le niveau des méthodes calibrées, et c'est assez pour savoir où regarde le conducteur. Merci de votre attention ; nous sommes prêts pour vos questions.
-->

---
layout: default
heading: "Annexe : questions fréquentes"
section: "Annexe"
---

<!-- SLIDE 19 - Annexe -->
<div class="grille" style="height:100%;align-content:center;">
<div class="span-6 bloc"><h3>Pourquoi ne pas réentraîner L2CS ?</h3><p>Une session de quelques minutes ne suffit pas à réentraîner un ResNet-50 ; corriger sa sortie demande peu de données et reste interprétable.</p></div>
<div class="span-6 bloc"><h3>Le modèle marche-t-il sur une autre session ?</h3><p>Pas encore prouvé : l'ancienne loi transférée au 3/12 dégradait l'erreur (<V k="transfert_03_12.avant" /> → <V k="transfert_03_12.apres_loi_10_12" />). D'où la recalibration par session.</p></div>
<div class="span-6 bloc"><h3>Pourquoi un processus gaussien ?</h3><p>Peu de données, relation non linéaire, et une incertitude gratuite qui sert à la confiance.</p></div>
<div class="span-6 bloc"><h3>Apport de l'iris et de la tête ?</h3><p>Validation croisée imbriquée : <V k="ablation_cv_moyenne.sans_tete_ni_tendance" /> sans tête ni tendance, <V k="ablation_cv_moyenne.tete_et_tendance" /> avec les deux.</p></div>
</div>

<!--
[19 · Yanis Remmache | 15:04-15:09 (5 s, 6 mots, 0 clic)]

Diapositive de réserve pour les questions.
-->
