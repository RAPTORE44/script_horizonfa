# Horizon FA · Les sons du Nord

Dans le territoire criminel du Nord, un tir au loin produit un écho et un véhicule en mouvement laisse entendre un grondement. Tournez la caméra pour entendre la direction du son en stéréo. À l’extérieur, le vent varie doucement, avec des chants d’oiseaux le jour et des grillons de 20 h à 6 h.

La ressource synthétise ces effets avec Web Audio dans une page FiveM invisible. Elle conserve les sons d’origine de GTA à proximité. Elle fonctionne indépendamment de `horizon_population` et du framework RP.

## Installation

1. Activez OneSync sur un serveur FiveM récent.
2. Copiez le dossier complet dans `resources/[local]/horizon_audio_nord`. Vérifiez que `fxmanifest.lua` est directement dans ce dossier.
3. Ajoutez cette ligne à votre `server.cfg`.

```cfg
ensure horizon_audio_nord
```

4. Redémarrez le serveur ou tapez `refresh` puis `ensure horizon_audio_nord` dans la console serveur.

## Régler le territoire et les sons

Ouvrez `config.js`, enregistrez vos changements puis lancez `restart horizon_audio_nord` dans la console serveur.

| Paramètre | Valeur initiale | Effet |
| --- | --- | --- |
| `minY` | 2500 | Frontière est-ouest. Tout point de coordonnée Y supérieure ou égale est dans le Nord. Augmentez ce nombre pour déplacer la frontière vers le nord. |
| `tirs` | 90 à 1 200 m, volume 0.65 | Échos des tirs des joueurs, hors tirs détectés comme silencieux. |
| `moteurs` | 60 à 650 m, volume 0.32 | Moteurs allumés des véhicules conduits par des joueurs au-delà de 7,2 km/h. Les trois sons les plus forts sont retenus. |
| `nature` | 0.28 | Volume de la nature en extérieur. |

Pour chaque effet distant, gardez `debut` inférieur à `portee` en mètres. L’effet apparaît progressivement sur 50 m puis s’atténue jusqu’à la portée maximale. Réglez chaque volume entre 0 et 1. Par exemple, pour mieux entendre les moteurs, passez leur volume à 0.45.

Chaque joueur peut taper `/sonnord 50` pour réduire de moitié les effets ajoutés, `/sonnord 0` pour les couper ou `/sonnord 100` pour les rétablir. Ce réglage est local et revient à 100 au redémarrage de la ressource.

## Essai à deux joueurs

- Placez les deux joueurs dans la même instance au nord, en extérieur, à environ 300 m de distance. Comparez les volumes 0 et 100 pendant que l’autre joueur roule puis produit un tir en jeu. Tournez la caméra pour vérifier la stéréo.
- À 800 m, seul l’écho du tir doit encore être ajouté. Au-delà de 1 200 m, seule la nature doit rester parmi les effets ajoutés.
- Faites passer un joueur au sud de la frontière. Les effets distants entre ces joueurs doivent cesser. Le joueur au nord conserve l’ambiance naturelle.
- Si rien ne change, vérifiez OneSync, les coordonnées Y, le volume personnel et les erreurs dans la console F8 et la console serveur.

## Limites

Les deux joueurs doivent être au nord et dans la même instance. La ressource ne modifie ni les voix, ni les sons des PNJ. Les effets sont synthétiques et ne reproduisent pas chaque modèle de véhicule. Les obstacles ne sont pas simulés. Le client signale les tirs, le serveur limite leur fréquence et calcule les distances. Ces sons servent uniquement à l’ambiance RP.
