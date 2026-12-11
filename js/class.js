class MaVille
{
static MAX_BLOCS = 50;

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


  this.online = true; // Si le telephone est connecté à internet ou non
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
  const REP = await fetch(`https://geo.api.gouv.fr/communes?nom=${nom}&fields=nom,code,population`);
  const JSON = await REP.json();
  console.log(JSON);
}




// ce qu'il nous faut venant du client: sa ville, la cause qu'il veut. Rien de plus


// CLIENT


// ville sélectionnée
setVille(ville) {
  this.ville = ville;
}

// cause sélectionnée
setCause(cause) {
  this.cause = cause;
  this.#loadCSV(cause);


}









// récupère le CSV
#loadCSV(cause) {

  // Ici il nous faut une méthode pour faire résolution: cause->endpointURL

  const TAB = {
    "décès liés aux famines dans le monde": "https://ourworldindata.org/grapher/deaths-from-famines-by-main-trigger-and-year.csv"
  };

  const URL = TAB[cause];



  Papa.parse(URL, { 
    download: true,
    header: true,
    complete: this.#complete.bind(this)
  
  
  });
}

#complete (resul) {
    this.data = resul.data; 
    // Une fois les données obtenues :

    // PArtie mise à jour des dates: plages des dates des victimes
    this.#setDates();

    // Partie mise à jour des victimes:
    this.#setVictimes();
    




}

#setDates() {
  const ARRAY_DATES = [];
  for (const LIGNE of this.data) {
      ARRAY_DATES.push(Object.values(LIGNE)[2]) // On ajoute dans le tableau les dates tel que: ["2000", "2001"]..
  }
  for (const DATE of ARRAY_DATES) {
      if (DATE > this.recentDate) this.recentDate = DATE;
      if (DATE < this.ancienDate) this.ancienDate = DATE;
  }
}

#setVictimes() {
  // ICi on passe les lignes d'objet renvoyé par DATA, 1 par 1 et on s'arrête sur la 4eme valeur qui est le nombre
  for (const LIGNE of this.data) {
        this.victimes += parseInt(Object.values(LIGNE)[3]); // On fait la somme des chiffres via une concaténation numérique
  }
}

// R = T / P
calculRatio() {
  this.ratio = (parseInt(this.victimes) / parseInt(this.population))
}

// affiche T et R
showStat() {
  return `<p>${this.victimes} - ${this.ratio}</p>`
}
// affiche les blocs
showBlocs() {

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

// En ligne ou pas
#checkHorsLigne() {
  if (navigator.onLine) 
    this.online = true;
  else this.online = false;
}

}

export default MaVille;