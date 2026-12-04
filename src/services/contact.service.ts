import { simulate } from "./simulate";

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function createContactService() {
  return {
    send(input: ContactMessage) {
      return simulate(() => ({ received: input.email }));
    },
  };
}
