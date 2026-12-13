/**
 * Single source of truth for the DeepSeek Harness compatibility matrix.
 *
 * The bridge pins exact pre-release versions so a release is reproducible.
 * When upstream publishes a stable version, bump every field here, update
 * `package.json` (exact version), run `pnpm ci:local` plus the compatibility
 * probe, then refresh `verifiedAt`. See `docs/COMPATIBILITY.md`.
 */
export interface DshCompatibility {
  /** DeepSeek Harness CLI (`dsh`) version verified against this bot release. */
  harness: string;
  /** `@deepseek-ai/dsh-sdk-client` version the bridge is pinned to. */
  sdkClient: string;
  /** `@deepseek-ai/dsh-sdk-jsonrpc-server` version installed into SDK runtime profiles. */
  sdkServer: string;
  /** `@deepseek-ai/dsh-acp` version installed into ACP runtime profiles. */
  acp: string;
  /** Node.js engine requirement. */
  node: string;
  /** ISO date of the last end-to-end verification. */
  verifiedAt: string;
}

export const DSH_COMPATIBILITY: DshCompatibility = {
  harness: '0.2.2-rc.5',
  sdkClient: '0.2.2-rc.5',
  sdkServer: '0.2.2-rc.5',
  acp: '0.2.2-rc.5',
  node: '>=24.9.0',
  verifiedAt: '2026-12-13',
};
