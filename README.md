# Android TV Controller – v1.0.0

Intégration Domotique pour Android TV / Google TV et Freebox Player Pop via le protocole Android TV Remote v2.
Elle fonctionne en réseau local routé, sans compte Google, ADB, service cloud ou redirection de ports Internet.

## Installer

Ce dossier est un module externe Domotique API v1. Il peut être placé à la racine d'un dépôt GitHub public puis installé depuis **Modules > Installer un module**. Sélectionner la version/tag du dépôt et confirmer la confiance dans son code.

Le module utilise la capacité native `androidTv: true`, fournie par la version du core Domotique incluant `modules/android-tv.mjs` et `modules/android-capability.mjs`. Une version antérieure du core ne suffit pas. Recompiler le conteneur Domotique pour installer la dépendance protocolaire verrouillée dans package-lock.json.

Alternative : dans **Extensions fournies avec Domotique**, installer Android TV Controller sans dépôt GitHub. Choisir l'une des deux méthodes : l'identifiant d'un module est lié à son dépôt d'origine.

## Configurer et appairer

1. Dans Modules, ouvrir Android TV Controller.
2. Renseigner une adresse IPv4 privée par Player (jusqu'à quatre). Exemple : `192.168.0.103`.
3. Enregistrer les réglages, puis activer le module.
4. Mettre le Player sous tension. Sélectionner l'appareil concerné, cliquer sur **1. Demander le code**.
5. Lire le code hexadécimal de six caractères affiché sur la TV et le saisir dans les 90 secondes.
6. Cliquer sur **2. Confirmer l'appairage**. Le certificat client et l'identité de la TV sont enregistrés dans le stockage chiffré existant (base SQLite + modules-key.bin).
7. Dans Appareils, renommer les appareils si besoin. Dans le tableau de bord, utiliser les actions dans la card bouton, la Télécommande universelle, les scénarios ou les automatisations.

Les ports du protocole sont volontairement fixes : TCP 6467 (appairage), TCP 6466 (commande). L'appairage est réservé aux administrateurs et ne peut pas être exécuté par une card ou un scénario classique.

## États

| Code | Signification |
| --- | --- |
| available | Session Remote prête |
| paired | Identifiants enregistrés pour cette adresse IP |
| pairing-status | État de connexion ou d'appairage |
| power | Dernier état d'alimentation reçu |
| power-known | État d'alimentation actuel connu |
| active-app | Identifiant du package Android visible |
| app-name | Nom lisible pour certains packages (dont Free TV) |
| volume-available | Volume réellement remonté par le Player |
| volume, volume-max, mute | Dernières valeurs reçues si le volume est disponible |

Les événements alimentent Domotique en continu. Si une connexion est perdue, `available` et `power-known` passent à faux ; une dernière valeur peut rester mémorisée (elle ne doit pas être interprétée comme une mesure actuelle). Sur le Pop testé, le volume maximal était 0 ; utiliser le module Samsung pour gérer le volume de la télévision.

## Actions

Navigation, touches de chaîne et chiffres, alimentation (bascule et actions conditionnées à l'état connu), média, touches de couleur, volume, envoi d'une touche Android personnalisée, saisie de texte et lien d'application. L'action `channel` envoie les chiffres successivement. `send-key` accepte par exemple `KEYCODE_HOME` ou `HOME`.

Le lancement d'applications (`open-app`) transmet un lien ou identifiant au Player. Son fonctionnement, les touches de couleur, le texte et certaines touches sont dépendants du modèle et du logiciel actif. Les chaînes nécessitent généralement Free TV au premier plan. La mise sous tension depuis un arrêt complet (absence de service réseau) n'est pas garantie.

Une session TLS persistante évite de refaire une connexion pour chaque touche. Les commandes sont ordonnées par le worker Domotique. Un envoi ne signifie pas que le Player a exécuté l'action ; ne pas rejouer automatiquement une commande potentiellement envoyée. La reconnexion est automatique ; si l'identité du certificat change, un nouvel appairage est exigé.

## Développement

Le module n'a pas de dépendance npm dans le bac à sable : il délègue ses actions autorisées et sa télémétrie au moteur du core. Celui-ci utilise les schémas MIT du package @kud/androidtv-remote (0.1.2) et gère le transport TLS et le découpage protobuf. Les versions transitives sont verrouillées et corrigées dans le core.

Tests : `node --test modules/android-tv.test.mjs modules/module-actions.test.mjs`.
