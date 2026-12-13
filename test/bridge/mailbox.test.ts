import { afterEach, describe, expect, it, vi } from 'vitest';
import { notifyMailbox } from '../../src/bridge/mailbox.js';

const connect = vi.hoisted(() => vi.fn());
vi.mock('node:net', () => ({ createConnection: connect }));

describe('mailbox command notifications', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
  it('is opt-in and rejects non-message input', () => {
    vi.stubEnv('DSH_LARK_MAILBOX', '');
    expect(notifyMailbox('om_example')).toBe(false);
    vi.stubEnv('DSH_LARK_MAILBOX', '1');
    expect(notifyMailbox('om_example\nextra')).toBe(false);
    expect(connect).not.toHaveBeenCalled();
  });
  it('sends only a message identifier to the fixed local socket', () => {
    vi.stubEnv('DSH_LARK_MAILBOX', '1');
    const end = vi.fn();
    const once = vi.fn((name: string, cb: () => void) => { if (name === 'connect') cb(); });
    connect.mockReturnValue({ once, end, setTimeout: vi.fn(), unref: vi.fn() });
    expect(notifyMailbox('om_example')).toBe(true);
    expect(connect).toHaveBeenCalledWith({ path: '/run/dsh-mail126/commands.sock' });
    expect(end).toHaveBeenCalledWith('om_example\n');
  });
});
