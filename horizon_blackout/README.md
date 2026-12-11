# Horizon Blackout

Paleto Bay, Sandy Shores ou Grapeseed peut subir une panne électrique. Le serveur choisit une seule ville à la fois. Après 30 à 60 minutes de fonctionnement normal, l’éclairage artificiel se coupe pendant 3 à 8 minutes. Le délai suivant commence au retour du courant. Les durées sont en temps réel.

Les joueurs présents dans le secteur reçoivent une notification GTA. Ceux qui arrivent pendant la panne en voient aussi les effets. Les phares restent utilisables. La ressource fonctionne indépendamment des autres scripts Horizon FA.

## Installation

1. Activez OneSync sur un serveur FiveM récent pour synchroniser la panne via GlobalState.
2. Copiez le dossier dans `resources/[local]/horizon_blackout`, avec `fxmanifest.lua` directement à l’intérieur.
3. Ajoutez ces lignes à `server.cfg` puis redémarrez le serveur.

```cfg
add_ace group.admin command.blackout allow
ensure horizon_blackout
```

Votre compte doit appartenir à `group.admin` ou disposer de la permission ACE `command.blackout`. La console serveur accepte les mêmes commandes sans le premier slash. Les réponses aux administrateurs en jeu utilisent le chat FiveM.

## Commandes

| Commande | Effet |
| --- | --- |
| `/blackout status` | Affiche le secteur et le temps restant ou le délai avant la prochaine panne. |
| `/blackout on paleto 5` | Coupe Paleto Bay pendant cinq minutes. |
| `/blackout on sandy 10` | Coupe Sandy Shores pendant dix minutes. |
| `/blackout on grapeseed 2` | Coupe Grapeseed pendant deux minutes. |
| `/blackout off` | Rétablit le courant et relance le délai automatique si activé. |

Une nouvelle panne remplace la précédente. La durée manuelle accepte de 1 à 60 minutes entières, avec 5 minutes par défaut.

## Réglages

Modifiez `config.js` puis lancez `restart horizon_blackout` dans la console. Le redémarrage annule la panne en cours.

- `automatique: false` permet de réserver les pannes aux événements organisés par le staff.
- `attente` et `duree` indiquent le minimum et le maximum en minutes entières positives, dans cet ordre.
- Chaque zone possède un identifiant utilisable dans la commande, un nom, un centre GTA en X et Y et un rayon en mètres. L’altitude est ignorée.

## Vérification

De nuit, placez un joueur à Paleto Bay et un autre à Sandy Shores. Lancez `/blackout on paleto 1`. Vérifiez que seul le premier joueur voit la panne, que les phares fonctionnent et que le courant revient après une minute. Testez également la sortie du secteur et le refus de la commande pour un joueur sans permission.

FiveM applique l’effet à toute la vue du joueur selon sa position, vérifiée toutes les demi-secondes. Depuis la limite, des lumières au-delà du rayon peuvent donc sembler éteintes et inversement. Certains décors lumineux personnalisés restent visibles. Si un script météo impose aussi l’état de l’éclairage artificiel, désactivez sa gestion des coupures pour éviter les conflits.

Pour vérifier la logique hors jeu, exécutez `node test.cjs` depuis ce dossier. Le test simule les fonctions FiveM et le passage du temps.
