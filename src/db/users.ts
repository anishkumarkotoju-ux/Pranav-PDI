import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const INITIAL_ADMIN_EMAIL = 'anishkumarkotoju@gmail.com';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      if (existing[0].email !== email) {
        const updated = await db
          .update(users)
          .set({ email })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return existing[0];
    }

    const defaultRole = email.toLowerCase() === INITIAL_ADMIN_EMAIL ? 'admin' : 'owner';
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName?.trim() || email.split('@')[0] || 'Vehicle Owner',
        role: defaultRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Unable to synchronize user account.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName?: string;
    notificationsEnabled?: boolean;
    defaultRegion?: string;
    distanceUnit?: string;
  }
) {
  try {
    const result = await db
      .update(users)
      .set(updates)
      .where(eq(users.uid, uid))
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in updateUserProfile:', error);
    throw new Error('Unable to update user preferences.', { cause: error });
  }
}
