# ATHLETIX — migration Android

## Objectif
Créer une application Android installable nommée **ATHLETIX**, à partir de l'application web existante, avec les notifications locales Android programmées 30 minutes avant les séances.

## Protection des données — règle impérative
Les données actuelles restent dans le stockage local du navigateur. Le stockage de l'application Android sera distinct : il ne faut donc **ni désinstaller l'ancienne PWA, ni effacer les données Chrome** avant d'avoir effectué et vérifié la migration.

L'export ATHLETIX de cette branche crée une sauvegarde JSON complète :
- historique des séries et séances ;
- statistiques et données de récupération ;
- événements du calendrier, y compris les répétitions ;
- paramètres de rappels existants.

L'import accepte également les anciennes sauvegardes ATHLETIX au format historique.

## Préparer l'environnement Android
Prérequis : Node.js LTS, Android Studio et Android SDK.

1. Depuis la branche `android-migration`, exécuter `npm install`.
2. Exécuter `npm run android:add` pour préparer les fichiers web et générer le projet Android Capacitor.
3. Exécuter `npm run android:open` pour ouvrir le projet dans Android Studio.
4. Construire un APK de test depuis Android Studio.

Après chaque modification du site, exécuter `npm run android:sync` avant de reconstruire.

## Migration des données au premier lancement
1. Dans l'ancienne ATHLETIX, ouvrir la section Sauvegarde et choisir **Exporter mes données**.
2. Conserver le fichier JSON sur le téléphone.
3. Installer l'APK Android sans supprimer l'ancienne application/site.
4. Dans la nouvelle ATHLETIX, utiliser **Importer une sauvegarde** et sélectionner le fichier.
5. Vérifier les séances, l'historique, le calendrier, les statistiques et les réglages.
6. Ne supprimer l'ancien accès qu'après vérification complète.

## Notifications locales — comportement cible
- Programmer un rappel 30 minutes avant chaque événement de type hockey, match ou renforcement.
- Utiliser l'heure locale du téléphone.
- Ne pas créer de rappel si l'événement n'a pas d'heure : demander de compléter l'heure dans le calendrier.
- Reprogrammer les rappels après création, modification ou suppression d'un événement et au démarrage de l'application.
- Éviter les doublons en utilisant un identifiant stable par événement et date d'occurrence.
- Demander l'autorisation Android de notifications et, si nécessaire, les autorisations de planification exacte. Respecter les restrictions d'économie de batterie et les paramètres du téléphone.

**État :** socle Capacitor et procédure de sauvegarde préparés. Le projet Android natif doit encore être généré avec Capacitor/Android Studio, puis le pont de planification locale et les tests sur appareil doivent être réalisés. Aucun APK n'est encore construit ou validé.
