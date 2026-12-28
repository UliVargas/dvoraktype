declare global {
  namespace App {
    interface Locals {
      // One request must never issue two sessions (ensureRequestSessionId)
      sessionId?: string;
    }
    interface PageData {
      seo?: { title: string; description: string };
    }
  }
}

export {};
