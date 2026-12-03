export type Message = {
  id: string;
  from: string;
  subject: string;
  preview: string;
  body: string;
};

const SENDERS = ['Ayu', 'Budi', 'Citra', 'Dewi', 'Eko'] as const;

export const MESSAGES: Message[] = Array.from({ length: 40 }, (_, index) => {
  const n = index + 1;
  return {
    id: String(n),
    from: SENDERS[index % SENDERS.length] ?? 'Ayu',
    subject: `Project update #${n}`,
    preview: 'Quick status on the iPhone Duo work and next steps.',
    body:
      'This is a sample message used to test the master-detail layout. ' +
      'Fold and unfold the simulator while this screen is open: the list keeps its scroll, ' +
      'and the reply draft below is kept in a store so it survives the fold.',
  };
});

export function findMessage(messageId: string): Message | undefined {
  return MESSAGES.find((message) => message.id === messageId);
}
