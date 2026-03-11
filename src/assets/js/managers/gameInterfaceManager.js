import { CARD_SIZE, DELAY_BEFORE_FLIP_BACK } from "../utils/consts.js";
import { GameManager, gameGridState } from "./gameManager.js";

export class GameInterfaceManager {
  constructor() {
    this.gameManager = new GameManager();
    this.gameBoardElement = document.getElementById("game-board");
    // TODO : empêcher le bouton droit de la souris
    this.gameBoardElement.addEventListener("contextmenu", (e) => e.preventDefault());
    this.gameInfoElement = document.getElementById("game-info");
    this.firstCardElement = null;
    this.secondCardElement = null;
  }

  /**
   * TODO : Initialiser l’interface du plateau de jeu dans le DOM.
   * Crée dynamiquement les éléments de carte selon la configuration du plateau.
   * @returns {void}
   */
  initGameInterface() {
    const hasSaved = this.gameManager.loadSavedGameState();
    const gameBoard = this.gameManager.gameBoard;
    if (!gameBoard) {
      this.gameInfoElement.textContent =
        "Aucune configuration de jeu trouvée. Veuillez retourner à la page d'accueil pour configurer le jeu.";
      return;
    }
    // TODO : configurer le plateau de jeu dans le DOM
    this.gameBoardElement.innerHTML = "";
    this.gameBoardElement.style.display = "grid";
    this.gameBoardElement.style.gridTemplateColumns = `repeat(${gameBoard.cols}, ${CARD_SIZE}px)`;
    this.gameBoardElement.style.justifyContent = "center";
    this.gameBoardElement.style.gap = "10px";

    gameBoard.cardContents.forEach((cardContent, index) => {
      const cardEl = this.createCardElement(index);
      if (hasSaved && cardContent.visible) {
        cardEl.setAttribute("data-hidden", "false");
        cardEl.querySelector(".game-card-front").style.opacity = "0";
        cardEl.querySelector(".game-card-back").style.opacity = "1";
        cardEl.style.pointerEvents = "none";
      }
      this.gameBoardElement.appendChild(cardEl);
    });
    this.#updateRemainAttempts();
  }

  /**
   * TODO : Créer un élément DOM représentant une carte du jeu.
   * @param {number} index - Index de la carte dans le plateau.
   * @returns {HTMLDivElement} Élément DOM de la carte.
   */
  createCardElement(index) {
    const card = document.createElement("div");
    card.classList.add("game-card-content");
    card.setAttribute("data-hidden", "true");
    card.setAttribute("data-index", index);
    card.style.width = `${CARD_SIZE}px`;
    card.style.height = `${CARD_SIZE}px`;

    const front = document.createElement("div");
    front.classList.add("game-card-front");

    const back = document.createElement("div");
    back.classList.add("game-card-back");
    back.textContent = this.gameManager.gameBoard.cardContents[index].value;

    card.appendChild(front);
    card.appendChild(back);

    card.addEventListener("click", (e) => {
      if (e.button !== 0) return;
      this.onCardElementClick(e);
    });

    return card;
  }

  /**
   * TODO : Retourner ou cacher une carte visuellement.
   * @param {HTMLDivElement} cardElement - Élément DOM de la carte à retourner/cacher.
   * @returns {void}
   */
  toggleCard(cardElement) {
    const isHidden = cardElement.getAttribute("data-hidden") === "true";
    const front = cardElement.querySelector(".game-card-front"); // TODO : déterminer si la carte est actuellement cachée
    const back = cardElement.querySelector(".game-card-back"); // TODO : obtenir les 2 faces de la carte

    front.style.opacity = isHidden ? "0" : "1";
    back.style.opacity = isHidden ? "1" : "0";
    // TODO : inverser l'affichage de la carte
    cardElement.setAttribute("data-hidden", isHidden ? "false" : "true");
  }

  /**
   * TODO : Gérer le clic utilisateur sur une carte du plateau.
   * Retourne la carte, gère la logique de sélection et de comparaison.
   * @param {PointerEvent} event - Événement de clic sur la carte.
   * @returns {Promise<void>}
   */
  async onCardElementClick(event) {
    const cardElement = event.currentTarget;
    if (cardElement.getAttribute("data-hidden") === "false") return;
    if (this.secondCardElement !== null) return;

    this.toggleCard(cardElement);
    this.#updateCardSelection(cardElement);

    const index = parseInt(cardElement.getAttribute("data-index"), 10);
    this.gameManager.updateGameState(this.gameManager.gameBoard.cardContents[index].value);
    this.gameManager.setCardVisible(index);
    this.#updateRemainAttempts();
    this.gameManager.saveGameState();
    // TODO : gérer la logique après la sélection de la deuxième carte
    if (this.secondCardElement !== null) {
      if (this.gameManager.matchedPairFound) {
        this.#handleMatchedPair();
      } else {
        const firstIndex = parseInt(this.firstCardElement.getAttribute("data-index"), 10);
        const secondIndex = parseInt(this.secondCardElement.getAttribute("data-index"), 10);
        await this.#handleUnmatchedPair();
        this.gameManager.gameBoard.cardContents[firstIndex].visible = false;
        this.gameManager.gameBoard.cardContents[secondIndex].visible = false;
        this.#resetSelection();
        this.gameManager.saveGameState();
        
      }
      if (this.gameManager.hasWon()) {
        this.#handleGameWin();
      } else if (this.gameManager.isGameOver()) {
        this.#handleGameOver();
      }
    }
    // TODO : Gérer la fin de la partie possible
  }

  /**
   * Redirige l'utilisateur vers un URL quelconque
   * @param {string} target URL relatif vers lequel rediriger
   * @returns {void}
   */
  navigate(target) {
    window.location.href = target;
  }

  /**
   * TODO : Réinitialiser l’interface du jeu.
   * Réinitialise l’état du jeu, vide le plateau dans le DOM et réinitialise l’interface graphique.
   * @returns {void}
   */
  resetGameInterface() {
    this.gameManager.resetGame();
    this.gameManager.clearGameState();
    this.firstCardElement = null;
    this.secondCardElement = null;
    this.gameBoardElement.innerHTML = "";
    this.initGameInterface();
  }

  /**
   * TODO : Mettre à jour le nombre d'essai restants dans l'interface.
   * @returns {void}
   */
  #updateRemainAttempts() {
    const remainEl = document.getElementById("remain-attempts");
    if (remainEl) {
      const attempts = Math.max(0, this.gameManager.gameState.remainingAttempts);
      remainEl.textContent = attempts;
    }
  }

  /**
   * TODO : Mettre à jour la sélection des cartes lors d'un clic.
   * Définit la première ou la deuxième carte sélectionnée selon l'état du jeu.
   * @param {HTMLDivElement} cardElement - Élément DOM de la carte sélectionnée.
   * @returns {void}
   */
  #updateCardSelection(cardElement) {
    if (this.gameManager.gameState.gridState === gameGridState.NO_CARDS_VISIBLE) {
      this.firstCardElement = cardElement;
    } else {
      this.secondCardElement = cardElement;
    }
  }

  /**
   * TODO : Gérer l'affichage et la logique lorsqu'une paire est trouvée.
   * Désactive les événements sur les deux cartes, met à jour le plateau et sauvegarde la partie.
   * @returns {void}
   */
  #handleMatchedPair() {
    this.firstCardElement.style.pointerEvents = "none";
    this.secondCardElement.style.pointerEvents = "none";
    this.gameManager.matchedPairFound = false;
    this.#resetSelection();
  }

  /**
   * Gère l'affichage et la logique lorsqu'une paire n'est pas trouvée.
   * Retourne les deux cartes après un délai.
   * @returns {Promise<void>}
   */
  async #handleUnmatchedPair() {
    await new Promise((resolve) =>
      setTimeout(() => {
        this.toggleCard(this.firstCardElement);
        this.toggleCard(this.secondCardElement);
        resolve();
      }, DELAY_BEFORE_FLIP_BACK)
    );
  }

  /**
   * Réinitialise la sélection des cartes (aucune carte sélectionnée).
   * @returns {void}
   */
  #resetSelection() {
    this.firstCardElement = null;
    this.secondCardElement = null;
  }

  /**
   * TODO : Gérer la fin de partie lorsque le joueur a perdu.
   * Affiche une confirmation pour recommencer ou retourne à l'accueil.
   * @returns {void}
   */
  #handleGameOver() {
    const res = confirm(
      "Partie terminée ! Vous avez épuisé toutes vos tentatives.\n Voulez-vous commencer une nouvelle partie ?"
    );
    // TODO : gérer le choix de l'utilisateur
    if (res) {
      this.resetGameInterface();
    } else {
      this.gameManager.clearGameState();
      this.navigate("index.html");
    }
  }

  /**
   * TODO : Gérer la fin de partie lorsque le joueur a gagné.
   * Affiche un message de victoire, demande le nom du joueur sauvegarde son score,
   * supprime la partie et redirige vers les résultats.
   * @returns {void}
   */
  #handleGameWin() {
    const name = window.prompt(
      "Félicitations ! Vous avez gagné !\nVeuillez entrer votre nom pour la sauvegarde de votre score."
    );
    // TODO : gérer la sauvegarde du score si un nom est fourni
    if (name && name.trim() !== "") {
      this.gameManager.saveScore(name.trim());
    }
    this.gameManager.clearGameState();
    this.navigate("results.html");
  }
}
