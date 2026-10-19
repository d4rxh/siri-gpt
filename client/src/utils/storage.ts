import { Conversation, UserSettings } from '../types';

const CONVERSATIONS_KEY = 'sirigpt_conversations';
const SETTINGS_KEY = 'sirigpt_settings';

export const storage = {
  getSettings(): Partial<UserSettings> {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  saveSettings(settings: UserSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  },

  getConversations(): Conversation[] {
    try {
      const data = localStorage.getItem(CONVERSATIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveConversations(conversations: Conversation[]): void {
    try {
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
    } catch (e) {
      console.warn('LocalStorage save conversations failed', e);
    }
  },

  getConversation(id: string): Conversation | null {
    const list = this.getConversations();
    return list.find((c) => c.id === id) || null;
  },

  saveConversation(conv: Conversation): void {
    const list = this.getConversations();
    const index = list.findIndex((c) => c.id === conv.id);
    if (index >= 0) {
      list[index] = conv;
    } else {
      list.unshift(conv);
    }
    this.saveConversations(list);
  },

  deleteConversation(id: string): void {
    const list = this.getConversations().filter((c) => c.id !== id);
    this.saveConversations(list);
  },

  clearAllConversations(): void {
    try {
      localStorage.removeItem(CONVERSATIONS_KEY);
    } catch (e) {
      console.warn('LocalStorage clear failed', e);
    }
  },
};
