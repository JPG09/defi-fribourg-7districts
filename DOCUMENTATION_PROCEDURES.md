# Documentation des Procédures — Defi_Code & Defi_Bloc

## 1. `js/vip.js` (Pass Mécène & Persistance)
- `checkActivation()` : Récupère le pseudo et le code transmis lors du changement de jeu (`?vip_p=...&vip_t=...`) et les sauvegarde durablement dans `localStorage`.
- `verifyAndUnlock(code, pseudo)` : Vérifie le code unique `FR27-XXXX` dans Google Sheets (`Codes`), le verrouille sur `UTILISE` et inscrit le Mécène dans `Mecenes`.
- `isVIP()` : Contrôle que le Pass Mécène est actif sur l'appareil (reste valide indéfiniment tant que le cache navigateur n'est pas effacé).
- `buildSyncUrl(url)` : Ajoute le pseudo et le ticket Mécène au lien de bascule entre `Defi_Code` et `Defi_Bloc`.

## 2. `js/cloud.js` (Base Google Sheets)
- `pull()` : Charge les scores et la liste des Mécènes depuis Google Apps Script.
- `pushScore(entry)` / `pushMecene(pseudo, ticket)` : Enregistre les performances et les soutiens validés.

## 3. `js/game.js` & `js/viral.js` (Defi_Code)
- `newGame()` / `submitGuess()` : Gère les grilles 4 ou 5 ronds, le chronomètre et la validation des combinaisons.
- `exportTop30()` : Filtre uniquement les scores **Defi_Code** (exclut *Defi_Bloc*) et génère le Top 30 imprimable.

## 4. `js/tetris_app.js` (Defi_Bloc)
- `spawnPiece()` / `holdSwap()` / `sweepLines()` : Gère les pièces, la réserve, les lignes complétées et les combos.
- `bindHold()` : Pilote la manette 3D et ajuste la vitesse selon le curseur de sensibilité (`10 %` à `100 %`).
