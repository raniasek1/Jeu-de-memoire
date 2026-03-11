// TODO : Compléter la classe et les méthodes selon les besoins
import { GAME_STATE_KEY } from "../utils/consts.js";
export class ConfigurationInterfaceManager {
    constructor(storeService, gameConfigKey) {
        this.storeService = storeService;
        this.gameConfigKey = gameConfigKey;
    }

    /**
     * TODO : Initialiser la page de configuration du jeu et gérer la soumission du formulaire
     */
    initializeConfigurationPage() {
        const form = document.getElementById("game-config-form");
        // TODO : gérer la soumission du formulaire
        const savedConfig = this.storeService.loadData(this.gameConfigKey);
        if (savedConfig) {
            const gameSizeEl = document.getElementById("game-size");
            const maxAttemptsEl = document.getElementById("max-attempts");
            if (gameSizeEl) gameSizeEl.value = savedConfig.gameSize;
            if (maxAttemptsEl) maxAttemptsEl.value = savedConfig.maxAttempts;
            const radios = form.querySelectorAll("input[name='cardType']");
            radios.forEach(r => { r.checked = r.value === savedConfig.cardType; });
        }
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const newConfig = this.generateConfig(form);
            const oldConfig = this.storeService.loadData(this.gameConfigKey);
            const configChanged = !oldConfig ||
                oldConfig.gameSize !== newConfig.gameSize ||
                oldConfig.cardType !== newConfig.cardType ||
                oldConfig.maxAttempts !== newConfig.maxAttempts;
            if (configChanged) {
                this.storeService.clearData(GAME_STATE_KEY, localStorage);
            }
            
            this.storeService.saveData(this.gameConfigKey, newConfig);
            window.location.href = "game.html";
        });
    }

    /**
    * TODO : Extraire la configuration du formulaire de jeu dans un objet prédéfini
    * @param {HTMLFormElement} formElement formulaire de configuration du jeu
    * @returns {{gameSize: string, cardType: string, maxAttempts: number}} configuration de sauvegarde
    */
    generateConfig(formElement) {
        const gameSizeEl = formElement.querySelector("[name='gameSize']");
        const cardTypeEl = formElement.querySelector("[name='cardType']:checked");
        const maxAttempsEl = formElement.querySelector("[name='maxAttempts']");
        return { 
            gameSize: gameSizeEl ? gameSizeEl.value : '', 
            cardType: cardTypeEl ? cardTypeEl.value : '', 
            maxAttempts: maxAttempsEl ? parseInt(maxAttempsEl.value, 10) : 0,
        };
    }
}