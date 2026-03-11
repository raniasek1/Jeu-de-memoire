import { GAME_CONFIG_KEY, GAME_STATE_KEY, LETTERS, NUMBERS } from "../utils/consts.js";
import { shuffleArray } from "../utils/helper.js";
import { StoreService } from "../services/storeService.js";
import { ScoreManager } from "./scoreManager.js";

export const gameGridState = {
  NO_CARDS_VISIBLE: "no_cards_visible",
  ONE_CARD_VISIBLE: "one_card_visible",
};

export class GameManager {
  /**
   * Initialise le gestionnaire de jeu, charge la configuration et l'état du jeu.
   * Si la partie sauvegardée n'est pas valide, elle est supprimée.
   */
  constructor() {
    this.storeService = new StoreService();
    this.scoreManager = new ScoreManager(this.storeService);
    this.matchedPairFound = false;

    const saved = this.storeService.loadData(GAME_STATE_KEY, localStorage);
    const currentConfig = this.storeService.loadData(GAME_CONFIG_KEY);

    const cols = currentConfig ? parseInt(currentConfig.gameSize.split("x")[0], 10) : null;
    const rows = currentConfig ? parseInt(currentConfig.gameSize.split("x")[1], 10) : null;
    const isValidSaved = saved && cols !== null &&
      saved.gameBoard?.cols === cols &&
      saved.gameBoard?.rows === rows &&
      saved.gameBoard?.cardContents?.length === cols * rows;

    if (isValidSaved) {
      this.gameBoard = saved.gameBoard;
      this.gameState = saved.gameState;
    } else {
      this.storeService.clearData(GAME_STATE_KEY, localStorage);
      this.gameBoard = this.initGameBoard();
      this.gameState = this.initGameState();
    }
  }

  /**
   * Initialise le plateau de jeu selon la configuration ou la partie en cours.
   * @returns {null|{
   *   rows: number,
   *   cols: number,
   *   cardContents: Array<{value: string|number, visible: boolean}>,
   *   totalPairs: number
   * }} L'objet représentant le plateau de jeu.
   */
  initGameBoard() {
    const gameConfig = this.storeService.loadData(GAME_CONFIG_KEY);
    if (!gameConfig) return null;
    const { gameSize, cardType } = gameConfig;
    const cols = parseInt(gameSize.split("x")[0], 10);
    const rows = parseInt(gameSize.split("x")[1], 10);
    const totalCards = rows * cols;
    return {
      rows: rows,
      cols: cols,
      cardContents: this.createCardContent(totalCards, cardType),
      totalPairs: (rows * cols) / 2,
    };
  }

  /**
   * Initialise l'état du jeu (tentatives restantes, paires trouvées, etc).
   * @returns {null|{
   *   gridState: string,
   *   previousCardValue: null|string|number,
   *   remainingAttempts: number,
   *   matchedPairsCount: number
   * }} L'objet représentant l'état du jeu.
   */
  initGameState() {
    const gameConfig = this.storeService.loadData(GAME_CONFIG_KEY);
    if (!gameConfig) return null;
    const { maxAttempts } = gameConfig;
    return {
      gridState: gameGridState.NO_CARDS_VISIBLE,
      previousCardValue: null,
      remainingAttempts: maxAttempts,
      matchedPairsCount: 0,
    };
  }

  /**
   * Génère le contenu des cartes du plateau selon le type (lettres ou chiffres).
   * @param {number} totalCards - Nombre total de cartes.
   * @param {string} cardType - Type de carte ("letters" ou "numbers").
   * @returns {Array<{value: string|number, visible: boolean}>} Tableau d'objets représentant les cartes.
   */
  createCardContent(totalCards, cardType) {
    const pool = cardType === "letters" ? LETTERS : NUMBERS;
    const pairsNeeded = totalCards / 2;

    const uniques = shuffleArray([...pool]).slice(0, pairsNeeded);
    const deck = uniques.flatMap((value) => [
      { value, visible: false },
      { value, visible: false },
    ]);

    return shuffleArray(deck);
  }

  /**
   * Met à jour l'état du jeu après la sélection d'une carte.
   * @param {string|number} cardValue - Valeur de la carte sélectionnée.
   */
  updateGameState(cardValue) {
    if (this.gameState.gridState === gameGridState.NO_CARDS_VISIBLE) {
      this.gameState.gridState = gameGridState.ONE_CARD_VISIBLE;
      this.gameState.previousCardValue = cardValue;
      return;
    }
    if (this.gameState.previousCardValue === cardValue) {
      this.gameState.matchedPairsCount += 1;
      this.matchedPairFound = true;
    }
    this.gameState.gridState = gameGridState.NO_CARDS_VISIBLE;
    this.gameState.remainingAttempts -= this.matchedPairFound ? 0 : 1;
    this.gameState.previousCardValue = null;
  }

  /**
   * Rend visible une carte sur le plateau.
   * @param {number} i - Index de la carte.
   */
  setCardVisible(i) {
    this.gameBoard.cardContents[i].visible = true;
  }

  /**
   * Vérifie si la partie est terminée (plus de tentatives).
   * @returns {boolean} true si la partie est terminée.
   */
  isGameOver() {
    return this.gameState.remainingAttempts < 0;
  }

  /**
   * Vérifie si le joueur a gagné (toutes les paires trouvées).
   * @returns {boolean} true si toutes les paires sont trouvées.
   */
  hasWon() {
    return this.gameState.matchedPairsCount === this.gameBoard.totalPairs;
  }

  /**
   * Réinitialise le jeu (plateau et état) pour une nouvelle partie.
   */
  resetGame() {
    this.matchedPairFound = false;
    this.gameBoard = this.initGameBoard();
    this.gameState = this.initGameState();
  }

  /**
   * Sauvegarde le score du joueur avec son nom.
   * @param {string} name Nom du joueur.
   */
  saveScore(name) {
    this.scoreManager.computeAndSaveScore(
      name,
      this.gameState.remainingAttempts
    );
  }
  /** Sauvegarde l'état complet de la partie en cours dans localStorage */
  saveGameState() {
    const savedState = {
      gameBoard: this.gameBoard,
      gameState: this.gameState,
    };
    this.storeService.saveData(GAME_STATE_KEY, savedState, localStorage);
  }
  /** Charge l'état de la partie sauvegardée depuis localStorage */
  loadSavedGameState() {
    const saved = this.storeService.loadData(GAME_STATE_KEY, localStorage);
    return saved !== null;
  }
  /** Supprime l'état de la partie sauvegardée */
  clearGameState() {
    this.storeService.clearData(GAME_STATE_KEY, localStorage);
  }
}
