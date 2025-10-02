import logger from "@/lib/loggers";

export class ExtensionStorage {
  /**
   * Get a value from extension storage
   */
  static async get<T>(
    key: string,
    area: StorageArea = "sync"
  ): Promise<T | null> {
    try {
      const result = await browser.storage[area].get(key);
      return result[key] ?? null;
    } catch (error) {
      logger.error(`Failed to get ${key} from ${area} storage:`, error);
      return null;
    }
  }

  /**
   * Get a value with a default fallback
   */
  static async getWithDefault<T>(
    key: string,
    defaultValue: T,
    area: StorageArea = "sync"
  ): Promise<T> {
    const value = await this.get<T>(key, area);
    return value ?? defaultValue;
  }

  /**
   * Set a value in extension storage
   */
  static async set<T>(
    key: string,
    value: T,
    area: StorageArea = "sync"
  ): Promise<boolean> {
    try {
      await browser.storage[area].set({ [key]: value });
      return true;
    } catch (error) {
      console.error(`Failed to set ${key} in ${area} storage:`, error);
      return false;
    }
  }

  /**
   * Remove a key from storage
   */
  static async remove(
    key: string,
    area: StorageArea = "sync"
  ): Promise<boolean> {
    try {
      await browser.storage[area].remove(key);
      return true;
    } catch (error) {
      console.error(`Failed to remove ${key} from ${area} storage:`, error);
      return false;
    }
  }

  /**
   * Get multiple keys at once
   */
  static async getMultiple<T extends Record<string, unknown>>(
    keys: (keyof T)[],
    area: StorageArea = "sync"
  ): Promise<Partial<T>> {
    try {
      const result = await browser.storage[area].get(keys as string[]);
      return result as Partial<T>;
    } catch (error) {
      console.error(`Failed to get multiple keys from ${area} storage:`, error);
      return {};
    }
  }

  /**
   * Set multiple key-value pairs at once
   */
  static async setMultiple<T extends Record<string, unknown>>(
    data: T,
    area: StorageArea = "sync"
  ): Promise<boolean> {
    try {
      await browser.storage[area].set(data);
      return true;
    } catch (error) {
      console.error(`Failed to set multiple keys in ${area} storage:`, error);
      return false;
    }
  }

  /**
   * Clear all data from storage area
   */
  static async clear(area: StorageArea = "sync"): Promise<boolean> {
    try {
      await browser.storage[area].clear();
      return true;
    } catch (error) {
      console.error(`Failed to clear ${area} storage:`, error);
      return false;
    }
  }

  /**
   * Get all data from storage area
   */
  static async getAll<T extends Record<string, unknown>>(
    area: StorageArea = "sync"
  ): Promise<T> {
    try {
      const result = await browser.storage[area].get();
      return result as T;
    } catch (error) {
      console.error(`Failed to get all data from ${area} storage:`, error);
      return {} as T;
    }
  }

  /**
   * Listen for changes to specific keys
   */
  static onChange<T>(
    keys: string | string[],
    callback: (changes: {
      [key: string]: { oldValue?: T; newValue?: T };
    }) => void,
    area?: StorageArea
  ): () => void {
    const keyArray = Array.isArray(keys) ? keys : [keys];

    const listener = (
      changes: { [key: string]: Browser.storage.StorageChange },
      areaName: string
    ) => {
      if (area && areaName !== area) return;

      const relevantChanges: { [key: string]: { oldValue?: T; newValue?: T } } =
        {};
      let hasRelevantChanges = false;

      keyArray.forEach((key) => {
        if (changes[key]) {
          relevantChanges[key] = {
            oldValue: changes[key].oldValue,
            newValue: changes[key].newValue,
          };
          hasRelevantChanges = true;
        }
      });

      if (hasRelevantChanges) {
        callback(relevantChanges);
      }
    };

    browser.storage.onChanged.addListener(listener);

    // Return cleanup function
    return () => browser.storage.onChanged.removeListener(listener);
  }

  /**
   * Check if extension storage is available
   */
  static isAvailable(): boolean {
    return typeof browser !== "undefined" && !!browser.storage;
  }
}
