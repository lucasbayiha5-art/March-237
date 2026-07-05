# Marché·237 — projet prêt à lancer

## Chemin rapide — l'avoir sur ton téléphone SANS ordinateur ni Play Store
1. Va sur https://codesandbox.io (gratuit, dans le navigateur de ton téléphone ou ordi)
2. "Create" → "Import Project" → uploade ce dossier (ou le .zip)
3. CodeSandbox installe tout et te donne un lien de prévisualisation en direct
4. Ouvre ce lien sur ton téléphone (Chrome pour Android, Safari pour iPhone)
5. Menu du navigateur → **"Ajouter à l'écran d'accueil"**

L'app s'installe comme une icône, en plein écran, sans passer par le Play
Store. C'est une "PWA" (Progressive Web App) — le manifeste et l'icône sont
déjà configurés dans ce projet (`public/manifest.json`, `public/icon.svg`).

Limite : ce lien CodeSandbox n'est pas permanent/professionnel. Pour un lien
stable à partager largement, déploie ensuite sur **Vercel** ou **Netlify**
(gratuits, ~5 minutes, connecte juste ton compte GitHub).

Cette méthode ne remplace pas une vraie présence sur le Play Store (visibilité,
crédibilité, recherche dans le store) — pour ça, suis les étapes plus bas.


Ce dossier est un vrai projet React que tu peux faire tourner sur ton
ordinateur, indépendamment de Claude. Prérequis : Node.js installé
(https://nodejs.org — prends la version LTS).

## 1. Installer les dépendances
Ouvre un terminal dans ce dossier, puis :
```
npm install
```

## 2. Lancer en local pour tester
```
npm run dev
```
Ouvre l'adresse affichée (en général http://localhost:5173) dans ton navigateur.
L'app doit s'afficher et fonctionner exactement comme dans Claude, avec les
données stockées dans le navigateur (localStorage).

⚠️ **Important** : avec `localStorage`, les prix publiés restent sur
l'appareil de chaque utilisateur — ils ne sont pas partagés entre tout le
monde. Pour que ce soit une vraie app communautaire, il faut une étape
supplémentaire (voir plus bas).

## 3. Construire la version de production
```
npm run build
```
Ça crée un dossier `dist/` avec le site optimisé.

## 4. Transformer en app Android (Capacitor)
```
npx cap init "Marché 237" com.marche237.app --web-dir=dist
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
La dernière commande ouvre Android Studio (à installer si besoin :
https://developer.android.com/studio). De là, tu peux lancer l'app sur un
émulateur ou un téléphone branché en USB.

## 5. Publier sur Google Play
1. Compte développeur : https://play.google.com/console (25 $, unique)
2. Dans Android Studio : **Build > Generate Signed Bundle / APK** → choisir
   "Android App Bundle" (.aab)
3. Créer la fiche de l'app sur Play Console (nom, description, captures
   d'écran, icône, politique de confidentialité)
4. Envoyer le fichier `.aab`, remplir le questionnaire de contenu, soumettre

## Étape suivante : rendre les données partagées (Firebase/Supabase)
Le fichier `src/storage.js` isole toute la logique de stockage. Aujourd'hui
il utilise `localStorage` (propre à chaque appareil). Pour un vrai partage
entre utilisateurs :
1. Crée un projet gratuit sur https://firebase.google.com (ou supabase.com)
2. Remplace le contenu de `src/storage.js` par des appels à Firestore /
   Supabase au lieu de `localStorage`
3. Rien d'autre à changer dans `App.jsx` — il utilise toujours `storage.get`
   / `storage.set` de la même façon

## Étape suivante : vrai paiement Mobile Money
Le paiement dans `App.jsx` (fonctions `initiatePayment` et
`checkPaymentStatus`, tout en haut du fichier) est **simulé**. Pour un vrai
paiement, il faut un petit serveur (Node.js/Express) qui appelle l'API
Orange Money ou MTN MoMo avec tes identifiants marchand, et remplacer ces
deux fonctions par des appels à ton serveur (jamais les clés API dans le
code de l'app elle-même).

## Fichiers de ce projet
- `src/App.jsx` — toute l'application (identique à celle de Claude, adaptée
  pour tourner en dehors de l'environnement Claude)
- `src/storage.js` — la couche de stockage à remplacer pour le partage
- `capacitor.config.json` — config pour l'empaquetage Android/iOS
