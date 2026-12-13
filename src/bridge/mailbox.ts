import { createConnection } from 'node:net';

/** Opt-in, local-only notification. The recipient must verify the message
 * against Feishu and apply its own authorization before looking up mail. */
export function notifyMailbox(messageId: string): boolean {
  if (process.env.DSH_LARK_MAILBOX !== '1' || !/^om_[a-zA-Z0-9]{1,100}$/u.test(messageId)) return false;
  const socket = createConnection({ path: '/run/dsh-mail126/commands.sock' });
  socket.once('error', () => socket.destroy());
  socket.setTimeout(1500, () => socket.destroy());
  socket.once('connect', () => socket.end(messageId + '\n'));
  socket.unref();
  return true;
}
