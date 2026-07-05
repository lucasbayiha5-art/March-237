// Adaptateur de stockage local — remplace window.storage (qui n'existe que
// dans l'environnement Claude) pour que l'app fonctionne de façon autonome.
//
// ATTENTION : localStorage est propre à CHAQUE appareil/navigateur. Les prix
// publiés par un utilisateur ne seront visibles QUE sur son propre téléphone.
// Pour que les prix soient partagés entre tous les utilisateurs (le vrai but
// de l'app), il faut brancher un backend partagé — voir le README, section
// "Étape suivante : rendre les données partagées (Firebase/Supabase)".

const PREFIX = "marche237:";

export const storage = {
  async get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return null;
      return { key, value: raw, shared: false };
    } catch (e) {
      throw new Error("Stockage local indisponible : " + e.message);
    }
  },

  async set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, value);
      return { key, value, shared: false };
    } catch (e) {
      throw new Error("Stockage local indisponible : " + e.message);
    }
  },

  async delete(key) {
    try {
      const existed = localStorage.getItem(PREFIX + key) !== null;
      localStorage.removeItem(PREFIX + key);
      return { key, deleted: existed, shared: false };
    } catch (e) {
      throw new Error("Stockage local indisponible : " + e.message);
    }
  },

  async list(prefix = "") {
    try {
      const keys = Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX + prefix))
        .map((k) => k.slice(PREFIX.length));
      return { keys, prefix, shared: false };
    } catch (e) {
      throw new Error("Stockage local indisponible : " + e.message);
    }
  },
};
