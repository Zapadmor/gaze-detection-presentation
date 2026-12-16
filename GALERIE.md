# Galerie des figures

Générée par `scripts/make_gallery.py`. Sources : `report/figures/` et `data/`.
Vue 3D interactive : [report/figures/faisceaux_3d.html](report/figures/faisceaux_3d.html) (à télécharger puis ouvrir dans un navigateur).


## Principe, brique par brique

**1. Repères : base, caméra, origine du regard**

![Repères : base, caméra, origine du regard](report/figures/schema_1_reperes.png)

**2. Rayon œil-caméra : où la position de l'œil change la direction**

![Rayon œil-caméra : où la position de l'œil change la direction](report/figures/schema_2_rayon_oeil_camera.png)

**3. Parallaxe : ce que change l'origine du regard**

![Parallaxe : ce que change l'origine du regard](report/figures/schema_3_parallaxe.png)

**4. Ce que fait L2CS seul (azimut écrasé, élévation décalée)**

![Ce que fait L2CS seul (azimut écrasé, élévation décalée)](report/figures/schema_4_biais_brut.png)

**5. La loi du biais (processus gaussien)**

![La loi du biais (processus gaussien)](report/figures/schema_5_correction.png)

**6. Validation : tirage image par image contre blocs de 10 s**

![Validation : tirage image par image contre blocs de 10 s](report/figures/schema_6_validation.png)

**7. Transfert de caméra : scénarios a à d**

![Transfert de caméra : scénarios a à d](report/figures/schema_7_transfert.png)

## Faisceaux et origine du regard

**8. Faisceaux réels, vues de dessus et de côté (test du 10/12)**

![Faisceaux réels, vues de dessus et de côté (test du 10/12)](report/figures/faisceaux_dessus_cote.png)

**9. Origine du regard : Smart Eye contre caméra seule (x, y, z)**

![Origine du regard : Smart Eye contre caméra seule (x, y, z)](report/figures/origine_xyz.png)

**10. Résidu dû à l'origine selon la distance de la cible**

![Résidu dû à l'origine selon la distance de la cible](report/figures/parallaxe.png)

## Données

**11. Image de la caméra RGB dans la Zoé (10/12)**

![Image de la caméra RGB dans la Zoé (10/12)](report/figures/camera.jpg)

**12. Démo : Smart Eye (bleu) contre caméra corrigée (rose), 8 s du test**

![Démo : Smart Eye (bleu) contre caméra corrigée (rose), 8 s du test](data/demo.gif)

## Loi du biais

**13. Loi du biais en azimut (calibration)**

![Loi du biais en azimut (calibration)](report/figures/loi_biais_azimut.png)

**14. Loi du biais en élévation (calibration)**

![Loi du biais en élévation (calibration)](report/figures/loi_biais_elevation.png)

**15. Biais prédit contre biais mesuré, sur le test**

![Biais prédit contre biais mesuré, sur le test](report/figures/biais_predit_test.png)

## Résultats avant / après

**16. Azimut sur le test, de L2CS seul au processus gaussien**

![Azimut sur le test, de L2CS seul au processus gaussien](report/figures/avant_apres_azimut.png)

**17. Élévation sur le test, de L2CS seul au processus gaussien**

![Élévation sur le test, de L2CS seul au processus gaussien](report/figures/avant_apres_elevation.png)

## Biais et variance

**18. Biais et variance selon le modèle (k-fold par blocs)**

![Biais et variance selon le modèle (k-fold par blocs)](report/figures/bv_complexite.png)

**19. Optimum : balayage de l'échelle et du bruit du GP**

![Optimum : balayage de l'échelle et du bruit du GP](report/figures/bv_optimum.png)

**20. Biais et variance selon la quantité de données**

![Biais et variance selon la quantité de données](report/figures/bv_apprentissage.png)

## Confiance

**21. Erreur selon la confiance, sur le test**

![Erreur selon la confiance, sur le test](report/figures/confiance.png)
