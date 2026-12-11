# Horizon Réseau

La couverture téléphonique disparaît dès Y ≥ 2500, comme la frontière de Horizon Audio Nord, et dans chaque cercle configuré. Le joueur reçoit une notification de perte ou de retour du réseau. La radio RP et la voix de proximité restent indépendantes.

**Le raccordement du téléphone est indispensable.** La ressource seule calcule la couverture et bloque la commande native GTA du téléphone. Les téléphones FiveM utilisant leur propre interface, leurs touches et leurs événements doivent consulter cette couverture.

## 1. Installer la ressource

Activez OneSync. Copiez le dossier dans `resources/[local]/horizon_reseau`. Placez ces lignes dans `server.cfg` avant le démarrage du téléphone.

```cfg
add_ace group.admin command.zonereseau allow
ensure horizon_reseau
```

## 2. Raccorder le téléphone

### qb-phone 1.5.0

Le fichier `qb-phone.patch` cible [qbcore-framework/qb-phone](https://github.com/qbcore-framework/qb-phone) avec client.lua et server.lua à la racine. Sauvegardez ce dossier. Si les deux ressources sont côte à côte, ouvrez un terminal dans le dossier **qb-phone** avec Git installé et exécutez ces commandes avant de démarrer le serveur.

```sh
git apply --check ../horizon_reseau/qb-phone.patch
git apply ../horizon_reseau/qb-phone.patch
```

Si la vérification échoue, arrêtez-vous et adaptez le correctif à votre version. Pour annuler le correctif, utilisez `git apply -R ../horizon_reseau/qb-phone.patch`. Redémarrez les deux ressources après installation et vérifiez le raccordement après chaque mise à jour de qb-phone.

Le correctif ferme l’écran, interrompt l’appel en cours et empêche la réouverture hors couverture. Le serveur vérifie les appels et les messages du flux UpdateMessages pour les joueurs connectés. Un message bloqué peut encore apparaître localement chez l’expéditeur. Il n’y a pas de file de livraison garantie. Les applications tierces, courriels et notifications indépendantes nécessitent leurs propres contrôles.

### Autres téléphones

Ne leur appliquez pas le correctif qb-phone. Intégrez ces contrôles Lua dans votre téléphone en utilisant ses fonctions de fermeture et de fin d’appel.

```lua
-- Client, avant toute ouverture
if not exports['horizon_reseau']:HasService() then return end
```

Écoutez aussi l’événement client local `horizon_reseau:changed`. Son argument vaut false lors de la perte du réseau et true au retour. Fermez le téléphone et raccrochez lorsque cet argument vaut false.

```lua
-- Serveur, dans les gestionnaires d’appel et de message,
-- après avoir identifié le destinataire connecté côté serveur
if not exports['horizon_reseau']:HasService(source) then return end
if not exports['horizon_reseau']:HasService(destinataireId) then return end
```

## 3. Définir les zones

- `/reseau` affiche votre couverture actuelle.
- `/zonereseau ajouter bunker 150` crée un cercle de 150 m autour de votre position. Choisissez un nom unique en minuscules sans espaces et un rayon entier de 1 à 5 000 m.
- `/zonereseau liste` affiche les cercles supplémentaires.
- `/zonereseau supprimer bunker` retire le cercle créé en jeu.

Les commandes administratives utilisent le chat FiveM. Les zones créées en jeu persistent en KVP. Pour changer la frontière ou ajouter des cercles fixes, modifiez `config.js` puis lancez `restart horizon_reseau`. Utilisez `nordY: null` pour garder uniquement les cercles. La hauteur est ignorée. Sortir d’une zone ne rend le réseau que si aucune autre restriction ne s’applique.

## 4. Vérifier

Avec deux joueurs au sud, lancez un appel. Créez une zone autour de l’un des joueurs. Vérifiez la fermeture, la fin de l’appel et l’impossibilité de joindre ce joueur ou de lui livrer un message. Supprimez la zone puis vérifiez qu’un nouvel appel fonctionne. Recommencez en franchissant la frontière du Nord.

Le test local `node test.cjs` simule la couverture, les notifications de changement et la persistance des zones. Il ne lance pas le téléphone.
