declare global {
  namespace App {
    interface Locals {
      /** Set by ensureRequestSessionId, so one request never issues two sessions. */
      sessionId?: string;
    }
    interface PageData {
      /** What the page says about itself to search engines; the root layout renders it. */
      seo?: { title: string; description: string };
    }
  }
}

export {};
