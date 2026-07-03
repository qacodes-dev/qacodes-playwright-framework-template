import { randomUUID } from 'node:crypto';

/**
 * userFactory.ts — generates valid, unique user objects so parallel workers
 * never collide on shared data. Every user carries a unique suffix
 * (timestamp + counter + UUID fragment). Data factories live here; they hold no
 * UI or locator knowledge.
 */

export interface TestUser {
  /** Stable unique id for correlating logs/artifacts. */
  id: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  username: string;
  password: string;
}

let sequence = 0;

function uniqueSuffix(): string {
  sequence += 1;
  return `${Date.now().toString(36)}-${sequence}-${randomUUID().slice(0, 8)}`;
}

/**
 * Build a valid, unique user. `overrides` let a test pin any field it cares
 * about while keeping the rest unique and isolated.
 */
export function makeUser(overrides: Partial<TestUser> = {}): TestUser {
  const suffix = uniqueSuffix();
  return {
    id: suffix,
    firstName: `Test-${suffix}`,
    lastName: `User-${suffix}`,
    postalCode: String(10_000 + (sequence % 89_999)),
    username: `user_${suffix}`,
    password: 'secret_sauce',
    ...overrides,
  };
}
