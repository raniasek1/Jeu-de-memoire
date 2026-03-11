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
        gameManager.storeService.loadData = jest.fn().mockReturnValue(config);
        const board = gameManager.initGameBoard();
        expect(board).not.toBeNull();
        expect(board.rows).toBe(3);
        expect(board.cols).toBe(2);
        expect(board.totalPairs).toBe(3);
        expect(board.cardContents).toHaveLength(6);
    });

    it('initGameState should return a game state object', () => {
        gameManager.storeService.loadData = jest.fn().mockReturnValue(config);
        const state = gameManager.initGameState();
        expect(state.gridState).toBe(gameGridState.NO_CARDS_VISIBLE);
        expect(state.previousCardValue).toBeNull();
        expect(state.remainingAttempts).toBe(config.maxAttempts);
        expect(state.matchedPairsCount).toBe(0);
    });

    // TODO : Tester si la création du contenu des cartes est valide
    describe('createCardContent tests', () => {

        it('createCardContent should create pairs of cards containing letters', () => {
            const cards = gameManager.createCardContent(6, 'letters');
            const values = cards.map(c => c.value);
            const uniqueValues = [...new Set(values)];
            uniqueValues.forEach(val => {
                expect(values.filter(v => v === val)).toHaveLength(2);
            });
            expect(/^[A-Z]$/.test(uniqueValues[0])).toBe(true);
        });

        it('createCardContent should create pairs of cards containing numbers only', () => {
            const cards = gameManager.createCardContent(4, 'numbers');
            const values = cards.map(c => c.value);
            const uniqueValues = [...new Set(values)];
            uniqueValues.forEach(val => {
                expect(values.filter(v => v === val)).toHaveLength(2);
            });
            expect(/^[0-9]$/.test(uniqueValues[0])).toBe(true);
        });

        it('createCardContent should only have invisible cards', () => {
            const cards = gameManager.createCardContent(6, 'letters');
            cards.forEach(card => {
                expect(card.visible).toBe(false);
            });
        });
    });


    // TODO : Tester la gestion de l'état du jeu
    describe('updateGameState tests', () => {
        let defaultState = { gridState: gameGridState.NO_CARDS_VISIBLE, previousCardValue: null, remainingAttempts: 5, matchedPairsCount: 0 };

        beforeEach(() => {
            // TODO : configurer l'état initial du jeu avant chaque test
            gameManager.gameState = { ...defaultState }; // TODO : Changer
        });

        it('updateGameState should change the state correctly on first click', () => {
            const cardValue = 'A';
            gameManager.updateGameState(cardValue);
            expect(gameManager.gameState.gridState).toBe(gameGridState.ONE_CARD_VISIBLE);
            expect(gameManager.gameState.previousCardValue).toBe(cardValue);
            expect(gameManager.gameState.remainingAttempts).toBe(5);
        });

        it('updateGameState should change the state correctly on second click with a match', () => {
            const cardValue = 'A';
            gameManager.updateGameState(cardValue);
            gameManager.updateGameState(cardValue);
            expect(gameManager.gameState.gridState).toBe(gameGridState.NO_CARDS_VISIBLE);
            expect(gameManager.gameState.matchedPairsCount).toBe(1);
            expect(gameManager.gameState.remainingAttempts).toBe(5);
            expect(gameManager.matchedPairFound).toBe(true);
        });

        it('updateGameState should change the state correctly on second click without a match', () => {
            const firstCardValue = 'A';
            const secondCardValue = 'B';
            gameManager.updateGameState(firstCardValue);
            gameManager.updateGameState(secondCardValue);
            expect(gameManager.gameState.gridState).toBe(gameGridState.NO_CARDS_VISIBLE);
            expect(gameManager.gameState.matchedPairsCount).toBe(0);
            expect(gameManager.gameState.remainingAttempts).toBe(4);
            expect(gameManager.matchedPairFound).toBe(false);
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
            gameManager.gameState = { remainingAttempts: -1 };
            expect(gameManager.isGameOver()).toBe(true);
        });

        it('hasWon should return true when all pairs are matched', () => {
            gameManager.gameBoard = { totalPairs: 3 };
            gameManager.gameState = { matchedPairsCount: 3 };
            expect(gameManager.hasWon()).toBe(true);
        });
    });

    // TODO : Tester la réinitialisation de la partie
    it('resetGame should reinitialize the game state and board', () => {
        gameManager.storeService.loadData = jest.fn().mockReturnValue(config);
        gameManager.resetGame();
        expect(gameManager.gameState.remainingAttempts).toBe(config.maxAttempts);
        expect(gameManager.gameState.matchedPairsCount).toBe(0);
        expect(gameManager.matchedPairFound).toBe(false);
    });

    // TODO : Tester l'interaction avec la dépendance scoreManager
    it('saveScore should interact with scoreManager to save the score', () => {
        gameManager.gameState = { remainingAttempts: 3 };
        gameManager.scoreManager.computeAndSaveScore = jest.fn();
        gameManager.saveScore('TestPlayer');
        expect(gameManager.scoreManager.computeAndSaveScore).toHaveBeenCalledWith('TestPlayer', 3);
    });

    describe('End to end test', () => {

        it('should simulate a full game session', () => {
            gameManager.storeService.loadData = jest.fn().mockReturnValue(config);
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
                gameManager.updateGameState(cardValue);
            });

            expect(gameManager.hasWon()).toBe(true);
            expect(gameManager.isGameOver()).toBe(false);
            expect(gameManager.gameState.remainingAttempts).toBe(4);
        });
    });

});