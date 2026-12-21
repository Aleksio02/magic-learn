export type AccountAction =
  | { kind: 'requestReset' | 'requestVerification'; email: string }
  | { kind: 'verify'; email: string; code: string }
  | { kind: 'reset'; email: string; code: string; newPassword: string }
  | { kind: 'change'; currentPassword: string; newPassword: string }

export interface AccountClient {
  mode: 'preview' | 'remote' | 'disabled'
  submit: (action: AccountAction, signal: AbortSignal) => Promise<void>
}
