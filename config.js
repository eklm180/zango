// Réglages du site. Garde bien les apostrophes et les virgules.
window.VIBE = {
  // Le « Client ID » de ton application Discord (discord.com/developers). Il est public.
  // Ne mets JAMAIS le « Client Secret » ici.
  discordClientId: '',

  // Ton accès direct, en attendant la vraie connexion Discord.
  // Ouvre ton site en ajoutant #client-moi à la fin de l'adresse : tu restes connecté sur ce navigateur.
  // Ce n'est pas une protection : ne montre rien de privé avec. Il s'arrête dès que discordClientId est rempli.
  apercu: { pseudo: 'Fondateur', id: '968070080279760947' },

  // L'adresse de ton panel, par exemple 'https://panel.ton-site.fr'. Laisse vide pour cacher le bouton.
  panel: '',

  // Les mises à jour affichées dans l'espace client, la plus récente en premier.
  // Tout le monde peut lire ce fichier : n'écris rien de privé.
  // Exemple :
  // { version: '1.1', date: '2026-12-23', titre: 'Nouvelle banque', points: [['nouveau', 'Virements'], ['corrige', 'Bug du garage']] },
  misesAJour: [
  ],
};
