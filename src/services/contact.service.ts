import { simulate } from "./simulate";

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function createContactService() {
  return {
    /** Demo only: waits like a real request and resolves. Nothing is stored or sent. */
    send(input: ContactMessage) {
      return simulate(() => ({ received: input.email }));
    },
  };
}
