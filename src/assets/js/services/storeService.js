export class StoreService {
  constructor() { }

  /**
   * TODO : Sauvegarder une donnée dans le storage.
   * @param {string} key - La clé sous laquelle sauvegarder la donnée.
   * @param {any} value - La valeur à sauvegarder (sera convertie en JSON).
   * @param {Storage} storage - Le type de stockage (sessionStorage ou localStorage).
   */

  saveData(key, data, storage = sessionStorage) {
    storage.setItem(key, JSON.stringify(data));
  }

  /**
   * TODO : Charger une donnée depuis le storage.
   * @param {string} key - La clé de la donnée à charger.
   * @param {Storage} storage - Le type de stockage (sessionStorage ou localStorage).
   * @returns {any|null} La valeur associée à la clé, ou null si absente ou invalide.
   */
  loadData(key, storage = sessionStorage) {
    try {
      const item = storage.getItem(key);
      if (item === null) return null;
      return JSON.parse(item);
    } catch {
      return null;
    }
  }

  /**
   * TODO : Supprimer une donnée du storage.
   * @param {string} key - La clé de la donnée à supprimer.
   * @param {Storage} storage - Le type de stockage (sessionStorage ou localStorage).
   */
  clearData(key, storage = sessionStorage) {
    storage.removeItem(key);
  }

  /**
   * Vide complètement le storage.
   * @param {Storage} storage - Le type de stockage (sessionStorage ou localStorage).
   */
  clearAllData(storage = sessionStorage) {
    storage.clear();
  }
}