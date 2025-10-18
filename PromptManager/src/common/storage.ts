import browser from 'webextension-polyfill';

export const saveSettings = async (obj: Record<string, any>) => {
  return await browser.storage.local.set(obj);
};

export const loadSettings = async <T = any>(key: string): Promise<T | null> => {
  const res = await browser.storage.local.get(key);
  if (res && Object.prototype.hasOwnProperty.call(res, key)) {
    return res[key] as T;
  }
  return null;
};
