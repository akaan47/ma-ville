import CityDown from './class.js';
const OBJ = new CityDown();

const BTN_SEARCH = document.getElementById("btn_search");
const VILLE_SEARCH = document.getElementById("ville_search");
const DOC_VILLE = document.getElementById("ville");
const CAUSES = document.getElementById("causes");
const STATISTIQUES = document.getElementById("statistiques");
const GRILL = document.getElementById("grill");
const BAS = document.getElementById("bas");

BTN_SEARCH.addEventListener("click", rechercher);
CAUSES.addEventListener("change", choisirCause); // sur la div car le select existe pas encore

CAUSES.innerHTML = await OBJ.showCauses();

// affiche tout appeler apres la recherche et apres le choix de la cause
function afficher() {
    const V = OBJ.getVille();
    const P = OBJ.getPopulation();

    if (V) { // si on a une ville on l'affiche
        DOC_VILLE.innerHTML = `<p>Ville sélectionnée: ${V} - Population: ${P} habitants</p>`;

        if (OBJ.cause) { // les stats seulement si une cause est choisie
            STATISTIQUES.innerHTML = OBJ.showStat();
            GRILL.innerHTML = OBJ.showBlocs(OBJ.getRatio()); // les carrés vu que ratio renvoi le nb de carré à mettre
            BAS.innerHTML = OBJ.showBas(); // dates + source
        }
    }
    else { // pas de ville ducoup on vide sinon les anciens resultats restent et ça crée de la confusion
        STATISTIQUES.innerHTML = "";
        GRILL.innerHTML = "";
        BAS.innerHTML = "";
    }
}

// recherche de la ville
async function rechercher() {
    console.log("SEARCH")

    await OBJ.searchVille(VILLE_SEARCH.value);
    afficher();
    if (!OBJ.getVille()) DOC_VILLE.innerHTML = "<p>Ville introuvable, essayez la géolocalisation !</p>";
}

// quand on change de cause
async function choisirCause(event) {
    // On attend que les données soient chargées
    await OBJ.loadCause(event.target.value);

    afficher();
}