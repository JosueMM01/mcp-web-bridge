export type ExecutionAction = 'auto' | 'confirm';

export interface PolicyOverrides {
  [toolName: string]: ExecutionAction;
}

export class PolicyEngine {
  constructor(private overrides: PolicyOverrides = {}) {}

  evaluate(
    toolName: string,
    annotations: { readOnlyHint?: boolean; destructiveHint?: boolean } = {},
  ): ExecutionAction {
    // 1. Check overrides first
    if (this.overrides[toolName]) {
      return this.overrides[toolName];
    }

    // 2. Destructive actions must be confirmed
    if (annotations.destructiveHint) {
      return 'confirm';
    }

    // 3. Clear reads can be auto
    if (annotations.readOnlyHint) {
      return 'auto';
    }

    // 4. Fail closed (default to confirm)
    return 'confirm';
  }
}
