import { GameManager, gameGridState } from '../../src/assets/js/managers/gameManager.js';
import { jest } from '@jest/globals';

describe('GameManager tests', () => {
    let gameManager;
    let storeServiceMock;
    let scoreManagerMock;
    let config = { gameSize: '2x3', cardType: 'letters', maxAttempts: 5 };

    beforeEach(() => {
        storeServiceMock = {
            loadData: jest.fn(),
        };

        gameManager = new GameManager();
    });

    // TODO : Compléter les tests pour la classe GameManager
    it('initGameBoard should return a game configuration object', () => {
        expect(true).toBe(false);
    });

    it('initGameState should return a game state object', () => {
        storeServiceMock.loadData.mockReturnValue(config);
        const state = gameManager.initGameState();
        expect(state.gridState).toBe(gameGridState.NO_CARDS_VISIBLE);
        expect(state.previousCardValue).toBeNull();
        expect(state.remainingAttempts).toBe(config.maxAttempts);
        expect(state.matchedPairsCount).toBe(0);
    });

    // TODO : Tester si la création du contenu des cartes est valide
    describe('createCardContent tests', () => {

        it('createCardContent should create pairs of cards containing letters', () => {
            expect(true).toBe(false);
        });

        it('createCardContent should create pairs of cards containing numbers only', () => {
            expect(true).toBe(false);
        });

        it('createCardContent should only have invisible cards', () => {
            expect(true).toBe(false);
        });
    });


    // TODO : Tester la gestion de l'état du jeu
    describe('updateGameState tests', () => {
        let defaultState = { gridState: gameGridState.NO_CARDS_VISIBLE, previousCardValue: null, remainingAttempts: 5, matchedPairsCount: 0 };

        beforeEach(() => {
            storeServiceMock.loadData.mockReturnValue(config);
            // TODO : configurer l'état initial du jeu avant chaque test
            gameManager.gameState = null; // TODO : Changer
        });

        it('updateGameState should change the state correctly on first click', () => {
            const cardValue = 'A';
            expect(true).toBe(false);
        });

        it('updateGameState should change the state correctly on second click with a match', () => {
            const cardValue = 'A';
            expect(true).toBe(false);
        });

        it('updateGameState should change the state correctly on second click without a match', () => {
            const firstCardValue = 'A';
            expect(true).toBe(false);
        });
    });

    it('setCardVisible should change the visibility of the selected card', () => {
        gameManager.gameBoard = {
            cardContents: [
                { value: 'A', visible: false },
                { value: 'B', visible: false },
                { value: 'A', visible: false },
                { value: 'B', visible: false },
            ]
        };

        gameManager.setCardVisible(1);
        expect(gameManager.gameBoard.cardContents[1].visible).toBe(true);

    });

    // TODO : Tester les conditions de fin de partie
    describe('end condition tests', () => {
        it('isGameOver should return true when no attempts remain', () => {
            expect(true).toBe(false);

        });
        it('hasWon should return true when all pairs are matched', () => {
            expect(true).toBe(false);
        });
    });

    // TODO : Tester la réinitialisation de la partie
    it('resetGame should reinitialize the game state and board', () => {
        expect(true).toBe(false);
    });

    // TODO : Tester l'interaction avec la dépendance scoreManager
    it('saveScore should interact with scoreManager to save the score', () => {
        expect(true).toBe(false);
    });

    describe('End to end test', () => {

        it('should simulate a full game session', () => {
            storeServiceMock.loadData.mockReturnValue(config);
            gameManager.resetGame();

            gameManager.gameBoard.cardContents = [
                { value: 'A', visible: false },
                { value: 'B', visible: false },
                { value: 'A', visible: false },
                { value: 'B', visible: false },
                { value: 'C', visible: false },
                { value: 'C', visible: false },
            ];

            const selections = [0, 1, 0, 2, 1, 3, 4, 5]; // Erreur à la 1ère tentative, puis succès
            selections.forEach(index => {
                // TODO : Simuler la sélection d'une carte
                const cardValue = gameManager.gameBoard.cardContents[index].value;
            });

            expect(gameManager.hasWon()).toBe(true);
            expect(gameManager.isGameOver()).toBe(false);
            expect(gameManager.gameState.remainingAttempts).toBe(4);
        });
    });

});