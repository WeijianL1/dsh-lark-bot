import { Context } from '@deepseek-ai/cordis';
import type { JsonRpcLineTransport } from '@deepseek-ai/dsh-sdk-protocol';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { inject, LarkSdkJsonRpcServer } from '../../../src/adapters/dsh/sdk-server.js';

describe('LarkSdkJsonRpcServer', () => {
  it('keeps native session and working-directory services alongside upload admission', () => {
    expect(inject).toEqual(expect.arrayContaining(['agents', 'workingDirectory', 'attachments']));
  });

  it('admits uploaded bytes through the runtime attachment store', async () => {
    const saveImages = vi.fn().mockResolvedValue([{
      attachmentId: 'stored-image',
      mediaType: 'image/png',
      bytes: 8,
      width: 1,
      height: 1,
      name: 'incoming.png',
    }]);
    const ctx = new Context();
    ctx.provide('attachments', { saveImages });
    onTestFinished(async () => { await ctx.fiber.dispose(); });
    const transport = { notify: vi.fn() } as unknown as JsonRpcLineTransport;
    const server = new LarkSdkJsonRpcServer(ctx, transport, {});

    await expect(server.handleRequest('attachment/upload', {
      images: [{
        mediaType: 'image/png',
        data: Buffer.from('89504e470d0a1a0a', 'hex').toString('base64'),
        name: 'incoming.png',
      }],
    })).resolves.toEqual({
      attachments: [expect.objectContaining({ attachmentId: 'stored-image' })],
    });
    expect(saveImages).toHaveBeenCalledOnce();
    expect(saveImages.mock.calls[0]?.[0]?.[0]).toMatchObject({
      mediaType: 'image/png',
      name: 'incoming.png',
    });
    expect(Buffer.from(saveImages.mock.calls[0]?.[0]?.[0]?.data)).toEqual(
      Buffer.from('89504e470d0a1a0a', 'hex'),
    );
  });

  it('rejects malformed upload requests before attachment storage', async () => {
    const saveImages = vi.fn();
    const ctx = new Context();
    ctx.provide('attachments', { saveImages });
    onTestFinished(async () => { await ctx.fiber.dispose(); });
    const server = new LarkSdkJsonRpcServer(
      ctx,
      { notify: vi.fn() } as unknown as JsonRpcLineTransport,
      {},
    );

    await expect(server.handleRequest('attachment/upload', { images: [] }))
      .rejects.toThrow(/non-empty array/);
    expect(saveImages).not.toHaveBeenCalled();
  });
});
