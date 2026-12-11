# horizon_population

Cette ressource FiveM autonome réduit à zéro la densité des piétons, des PNJ de scénario, du trafic et des véhicules stationnés générés par GTA. Elle nettoie aussi les entités ambiantes déjà présentes toutes les 1,5 seconde. Aucune dépendance ESX, QBCore ou SQL.

**Au premier démarrage, la suppression est active sur toute la carte pour tous les joueurs.** Pour limiter la suppression à un lieu, réglez la zone avant d’ouvrir le serveur aux joueurs.

## Installation

1. Utilisez un serveur FiveM récent avec OneSync activé dans txAdmin ou dans la configuration du serveur.
2. Copiez le dossier `horizon_population` dans `resources/[local]/`. Vérifiez que le chemin obtenu est `resources/[local]/horizon_population/fxmanifest.lua`.
3. Ajoutez ces lignes dans `server.cfg` pour autoriser les membres de `group.admin` et lancer la ressource au démarrage.

```cfg
add_ace group.admin command.population allow
ensure horizon_population
```

Si votre compte ne fait pas partie de ce groupe, vous pouvez lui accorder uniquement cette commande. Remplacez `VOTRE_LICENSE` par la partie de votre identifiant située après `license:`. Gardez votre identifiant dans la configuration privée du serveur.

```cfg
add_ace identifier.license:VOTRE_LICENSE command.population allow
```

4. Redémarrez le serveur pour charger les permissions et la ressource. Sur un serveur déjà en marche, vous pouvez aussi exécuter les lignes `add_ace` nécessaires dans la console serveur, puis lancer ces deux commandes.

```text
refresh
ensure horizon_population
```

## Régler la zone

Dans le chat en jeu, tapez `/population` avec un compte autorisé. Choisissez un mode et cliquez sur **Appliquer**. **Échap** ferme le menu sans enregistrer.

- **Sur toute la carte** coupe la population ambiante partout.
- **Dans une zone** utilise votre position au moment de la validation comme centre de la première zone. Saisissez un rayon entier de 10 à 5 000 mètres. Par exemple, placez-vous au milieu du parking et choisissez 150 pour couvrir 150 mètres dans toutes les directions, altitude comprise. Pour modifier le rayon sans déplacer le centre, laissez **Centrer sur ma position** décoché. Cochez cette case pour déplacer la zone.
- **Nulle part · GTA normal** arrête le nettoyage et laisse GTA repeupler progressivement la carte.

Une seule zone est prise en charge. Quitter le mode zone efface son centre. Le serveur conserve le dernier réglage dans les KVP de la ressource et le transmet aux joueurs connectés et aux nouveaux arrivants. Gardez le même nom de dossier.

## Vérification en jeu

1. Vérifiez qu’un joueur sans permission ne peut pas ouvrir le menu.
2. Activez une zone de 100 mètres dans une rue fréquentée. Attendez quelques secondes et vérifiez que les PNJ ambiants disparaissent et que votre véhicule reste présent.
3. Éloignez-vous de plusieurs rues. Vérifiez que le trafic reprend hors zone, puis exécutez `restart horizon_population` dans la console serveur et vérifiez le centre et le rayon dans le menu.
4. Testez le mode global puis le retour à la normale. Pour arrêter complètement le script, utilisez `stop horizon_population` dans la console serveur.

## Limites

Les multiplicateurs de densité dépendent de la position de chaque joueur. Le nettoyage vérifie la position de chaque entité. Du trafic peut donc apparaître brièvement près du bord. Le script ne force pas la prise de contrôle réseau.

Il ignore les joueurs, les entités de mission et les véhicules reconnus comme appartenant à un joueur, occupés par un joueur ou en cours d’accès. Il ne consulte pas votre base de données de garage. Vérifiez sur un serveur de test que vos véhicules persistants sont correctement identifiés par FiveM. Les PNJ créés par d’autres ressources et les interventions spéciales de GTA peuvent rester visibles.

Si la commande est refusée, contrôlez les permissions ACE. Si le trafic persiste, vérifiez le mode choisi, OneSync et les autres scripts qui règlent la densité.
