// TODO : Compléter la classe et les méthodes selon les besoins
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
    }

    /**
    * TODO : Extraire la configuration du formulaire de jeu dans un objet prédéfini
    * @param {HTMLFormElement} formElement formulaire de configuration du jeu
    * @returns {{gameSize: string, cardType: string, maxAttempts: number}} configuration de sauvegarde
    */
    generateConfig(formElement) {
        return { gameSize: '', cardType: '', maxAttempts: -1 };
    }
}