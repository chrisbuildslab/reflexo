// Écran de verrouillage : création du mot de passe (premier lancement) ou déverrouillage.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { etatStockage, creerMotDePasse, deverrouiller, toutEffacer } from '../utils/storage.js';
import { chiffrementDisponible } from '../utils/crypto.js';
import { $, app, boutonConfirme } from '../utils/dom.js';
import { icone } from '../components/icons.js';

const V = T.verrou;

// surSucces : appelé une fois les données déchiffrées.
export function afficherVerrou(surSucces) {
  document.body.classList.add('verrouille');
  if (!chiffrementDisponible()) {
    app().innerHTML = `<div class="verrou"><div class="verrou-boite"><p>${V.indisponible}</p></div></div>`;
    return;
  }
  const nouveau = etatStockage() === 'nouveau';
  app().innerHTML = `
    <div class="verrou"><form class="verrou-boite" id="vf" novalidate>
      <span class="verrou-ico">${icone('cadenas')}</span>
      <h1>${nouveau ? V.creerTitre : V.titre}</h1>
      <p class="verrou-sous">${nouveau ? V.creerAide : V.chiffre}</p>
      <label for="mdp" class="sr-only">${V.motDePasse}</label>
      <input id="mdp" type="password" autocomplete="${nouveau ? 'new-password' : 'current-password'}" placeholder="${V.motDePasse}" required>
      ${nouveau ? `<label for="mdp2" class="sr-only">${V.confirmer}</label><input id="mdp2" type="password" autocomplete="new-password" placeholder="${V.confirmer}" required>` : ''}
      <p id="verr" class="verrou-erreur" role="alert"></p>
      <button class="pri large" id="vok" type="submit">${nouveau ? V.creer : V.deverrouiller}</button>
      <p class="verrou-sous">${nouveau ? V.avertissement : V.auto(CONFIG.verrouillageMinutes)}</p>
      ${nouveau ? '' : `<details class="verrou-oubli"><summary>${V.oublie}</summary><p>${V.oublieAide}</p><button type="button" id="veff">${V.toutEffacer}</button></details>`}
    </form></div>`;

  const champ = $('mdp'), erreur = $('verr'), bouton = $('vok');
  champ.focus();
  const montrer = t => { erreur.textContent = t; };
  champ.addEventListener('input', () => montrer(''));

  $('vf').onsubmit = async e => {
    e.preventDefault();
    const mdp = champ.value;
    if (nouveau) {
      if (mdp.length < CONFIG.motDePasseMin) return montrer(V.tropCourt(CONFIG.motDePasseMin));
      if (mdp !== $('mdp2').value) return montrer(V.differents);
    }
    bouton.disabled = true; bouton.textContent = V.patience;
    try {
      if (nouveau) await creerMotDePasse(mdp); else await deverrouiller(mdp);
      document.body.classList.remove('verrouille');
      surSucces();
    } catch (err) {
      bouton.disabled = false; bouton.textContent = nouveau ? V.creer : V.deverrouiller;
      montrer(V.incorrect);
      champ.select();
    }
  };
  boutonConfirme('veff', V.confirmerEffacer, () => { toutEffacer(); afficherVerrou(surSucces); });
}
