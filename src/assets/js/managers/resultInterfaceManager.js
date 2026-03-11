import { StoreService } from "../services/storeService.js";
import { ScoreManager } from "./scoreManager.js";
import { formatDate } from "../utils/helper.js";

export class ResultInterfaceManager {
  constructor() {
    this.storeService = new StoreService();
    this.scoreManager = new ScoreManager(this.storeService);
    this.averageScoreContent = document.getElementById("average-score-content");
    this.resultTableBody = document.getElementById("result-table-body");
    this.avgScoreBtn = document.getElementById("avg-score-btn");
    this.deleteScoreBtn = document.getElementById("delete-score-btn");

    // TODO : Récupérer les éléments HTML nécessaires pour l'affichage des scores et des boutons
  }

  /**
   * TODO : Ajouter les gestionnaires d'événements sur les deux boutons
   * TODO : Charger les scores et les afficher dans le tableau
   * TODO : Afficher un message si aucun score n'est disponible
   * Initialise l'interface des résultats
   */
  initResultInterface() {
    this.avgScoreBtn.addEventListener("click", () => this.#computeAverageScore());
    this.deleteScoreBtn.addEventListener("click", () => this.#deleteScore());
    const scores = this.scoreManager.getAllScores();
    if (scores.length === 0) {
      this.#clearTableScore();
    } else {
      scores.forEach((score) => {
        this.resultTableBody.appendChild(this.#createTableRowElement(score));
      });
    }
  }

  /**
   * TODO : Générer dynamiquement les lignes du tableau de scores
   * Génère une ligne de tableau HTML pour un score donné. 
   * Chaque cellule est créée et remplie avec les données appropriées dans un élément <tr>.
   * @param {{name: string, score: number, gameSize: string, date: string}} score
   * @returns {HTMLTableRowElement} élément <tr> de la ligne du tableau
   */
  #createTableRowElement(score) {
    const rowElement = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = score.name;

    const scoreCell = document.createElement("td");
    scoreCell.textContent = score.score;

    const sizeCell = document.createElement("td");
    sizeCell.textContent = score.gameSize;

    const dateCell = document.createElement("td");
    dateCell.textContent = formatDate(new Date(score.date));

    rowElement.appendChild(nameCell);
    rowElement.appendChild(scoreCell);
    rowElement.appendChild(sizeCell);
    rowElement.appendChild(dateCell);

    return rowElement;
  }

  /**
   * TODO : Ajouter la logique pour supprimer les scores et mettre à jour l'affichage
   * Supprime tous les scores enregistrés et met à jour l'affichage du tableau.
   */
  #deleteScore() {
    this.scoreManager.clearAllScores();
    this.#clearTableScore();
    this.averageScoreContent.innerHTML = "";
  }

  /**
   * TODO : Réinitialiser la vue du tableau des scores et du contenu des moyennes
   * Affiche un message indiquant qu'aucun score n'est disponible.
   */
  #clearTableScore() {
    const headers = this.resultTableBody.querySelector("tr:first-child").cloneNode(true);
    this.resultTableBody.innerHTML = "";
    this.resultTableBody.appendChild(headers);

    const noScoreMsg = document.createElement("tr");
    const td = document.createElement("td");
    td.setAttribute("colspan", "4");
    td.textContent = "Aucun score disponible.";
    noScoreMsg.appendChild(td);
    this.resultTableBody.appendChild(noScoreMsg);
  }

  /**
   * Calcule et affiche la moyenne des scores par taille de jeu.
   * TODO : Trouver et corriger le problème avec le calcul de la moyenne par scoreManager
   */
  #computeAverageScore() {
    const scoreSumPerGameSize = this.scoreManager.computeAveragePerGameSize();
    if (!scoreSumPerGameSize) return;
    this.averageScoreContent.innerHTML = "";
    for (const key in scoreSumPerGameSize) {
      const averageScore = document.createElement("li");
      averageScore.textContent = `La moyenne de score pour la taille du jeu ${key} est de ${
        scoreSumPerGameSize[key].average.toFixed(2)
      }`;
      this.averageScoreContent.appendChild(averageScore);
    }
  }
}
