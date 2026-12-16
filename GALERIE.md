# Galerie des figures

Générée par `scripts/make_gallery.py`. Sources : `report/figures/` et `data/`.

## Données

**1. Image de la caméra RGB dans la Zoé (10/12)**

![Image de la caméra RGB dans la Zoé (10/12)](report/figures/camera.jpg)

**2. Démo : Smart Eye (bleu) contre caméra corrigée (rose), 8 s du test**

![Démo : Smart Eye (bleu) contre caméra corrigée (rose), 8 s du test](data/demo.gif)

## Loi du biais

**3. Loi du biais en azimut (calibration)**

![Loi du biais en azimut (calibration)](report/figures/loi_biais_azimut.png)

**4. Loi du biais en élévation (calibration)**

![Loi du biais en élévation (calibration)](report/figures/loi_biais_elevation.png)

**5. Biais prédit contre biais mesuré, sur le test**

![Biais prédit contre biais mesuré, sur le test](report/figures/biais_predit_test.png)

## Résultats avant / après

**6. Azimut sur le test, de L2CS seul au processus gaussien**

![Azimut sur le test, de L2CS seul au processus gaussien](report/figures/avant_apres_azimut.png)

**7. Élévation sur le test, de L2CS seul au processus gaussien**

![Élévation sur le test, de L2CS seul au processus gaussien](report/figures/avant_apres_elevation.png)

## Biais et variance

**8. Biais et variance selon le modèle (k-fold par blocs)**

![Biais et variance selon le modèle (k-fold par blocs)](report/figures/bv_complexite.png)

**9. Optimum : balayage de l'échelle et du bruit du GP**

![Optimum : balayage de l'échelle et du bruit du GP](report/figures/bv_optimum.png)

**10. Biais et variance selon la quantité de données**

![Biais et variance selon la quantité de données](report/figures/bv_apprentissage.png)

## Confiance

**11. Erreur selon la confiance, sur le test**

![Erreur selon la confiance, sur le test](report/figures/confiance.png)
