class CityDown
{
static API = "https://ap2soulbot.site/api/rt";


constructor()
{
  this.ville = ""; // nom de la ville de l'utilisateur
  this.population = 0; // Nb d'habitant ville de l'utilisateur

  this.cause = ""; // Cause choisie, par ex si c'est ww2, on fera un tableau associatif: tab["ww2"] qui renvoie l'endpoint de lapi

  this.data = []; // Toutes les lignes de l'objet reçue par l'API (convertie CSV->JSON)

  this.victimes = 0; // Nb de victime totale de la cause somme des années
  this.ratio = 0; // Ratio qui va nous permettre de calculer les nb de block

  this.chart = null;

  this.recentDate = 99999; // Valeur par défaut à un grand nb car sinon 0 serait toujours la date la plus ancienne
  this.ancienDate = 0; // Valeur par défaut à un petit nombre sinon un grand nb serai toujours la plus récente
}



// commune via GPS passant par geoapigouv.fr
getLocalisation()
{
  navigator.geolocation.getCurrentPosition(this.#onPosition.bind(this));
}

async #onPosition(position)
{
  const LAT = position.coords.latitude;
  const LON = position.coords.longitude;
  const REPONS = await fetch(`https://geo.api.gouv.fr/communes?lat=${LAT}&lon=${LON}&fields=nom,code,population`);
  const VILLES = await REPONS.json();
  this.setVille(VILLES[0]); // on recup la premiere proposition car lapi renvoie une liste des villes les plus probables et generalement c le premier
}

// OU

// recherche de ville
async searchVille(nom) {
  const REP = await fetch(`https://geo.api.gouv.fr/communes?nom=${nom}&fields=nom,code,population&boost=population&limit=1`);
  const VILLES = await REP.json();
  this.setVille(VILLES[0]);

}




// ce qu'il nous faut venant du client: sa ville, la cause qu'il veut. Rien de plus


// CLIENT


// ville sélectionnée

setVille(ville) {
  if (!ville) { // ville pas trouvé
    this.ville = "";
    this.population = 0;
    return;
  }
  this.ville = ville.nom;
  this.population = ville.population;

  if (this.victimes !== 0) this.#calculRatio();
}

// cause sélectionnée

/*
setCause(cause) {
  this.cause = cause;
  this.loadCSV(cause);
}
*/



// récupère les données JSON
async loadCause(ID) {
  const REP = await fetch(`${CityDown.API}/get/cause/${ID}`);
  const DATA = await REP.json();

  this.data = DATA;
  this.cause = DATA.cause;
  this.victimes = DATA.victimes;
  this.ancienDate = DATA.date_debut;
  this.recentDate = DATA.date_fin


  if (this.population !== 0) this.#calculRatio();
}


// R = T / P
#calculRatio() {
  this.ratio = (parseInt(this.victimes) / parseInt(this.population))
}

// affiche T et R
showStat() {
  if (this.ratio < 1) return `<p>Statistiques: <br> Soit ${(this.ratio * 100).toFixed(1)} % de la population de ${this.ville} !</p>`
  return `<p>Statistiques: <br> Soit ${(this.ratio).toFixed(0)} fois plus de victime que la population de ${this.ville} !</p>`
}

// affiche les blocs
showBlocs(nombre) {



  let html = '<div class="row g-1">'; // corp html de base à concaténer, g-1 = 4px d'espace entre les carrés
  for (let i = 0; i < nombre; i++) { // La boucle tourne 50x maxi
    html += `
    <div class="col-auto">
        <div class="${i === 0 ? 'bg-dark' : 'bg-secondary'} taille"></div>
    </div>
`; // Seul le premier carré est noir, le reste est gris
  }
  html += '</div>';  // On ferme la div qu'on a ouvert au dessus

  return html;
}

async showCauses() {
    let html = '<select class="form-select" id="graph_select"><option value="" disabled selected>Choisis une cause</option>';

    const REP = await fetch(`${CityDown.API}/get/all`);
    const DATA = await REP.json();

    for (const id in DATA) {
        html += `<option value="${id}">${DATA[id].cause}</option>`;
    }

    html += '</select>';

    return html;
}


// Renvoie la variable privé ratio
getRatio() {
    return this.ratio;
}

// courbe par année
showGraph() {

}



// partage le résultat
shareResultat() {

}

// sauvegarde dans le localStorage
saveData() {

}

// relit le localStorage
loadData() {

}

getVille() {
  return this.ville;
}
getPopulation() {
  return this.population;
}
showBas() {
  return `<br><p>Plage de date: ${this.ancienDate} - ${this.recentDate}<br>Source: ${this.data.source}</p>`
}

}




export default CityDown;