// FokusFreq APP uses client-side storage only
// This file is kept minimal for the fullstack template structure

export interface IStorage {
  // No server-side storage needed - app uses localStorage
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
