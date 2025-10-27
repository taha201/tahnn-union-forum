import { eq, desc, and, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  forumTopics, forumReplies, forumCategories,
  chatMessages, chatRooms,
  reports, alliances, unionStructure, mediaFiles
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "avatar", "bio"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (user.unionRole !== undefined) {
      values.unionRole = user.unionRole;
      updateSet.unionRole = user.unionRole;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

// Forum queries
export async function getForumCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(forumCategories).orderBy(forumCategories.order);
}

export async function getForumTopics(categoryId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  if (categoryId) {
    return await db.select().from(forumTopics)
      .where(eq(forumTopics.categoryId, categoryId))
      .orderBy(desc(forumTopics.createdAt));
  }
  return await db.select().from(forumTopics).orderBy(desc(forumTopics.createdAt));
}

export async function getForumTopicById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(forumTopics).where(eq(forumTopics.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getForumReplies(topicId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(forumReplies)
    .where(eq(forumReplies.topicId, topicId))
    .orderBy(forumReplies.createdAt);
}

// Chat queries
export async function getChatRooms() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(chatRooms).orderBy(chatRooms.name);
}

export async function getChatRoomById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(chatRooms).where(eq(chatRooms.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getChatMessages(roomId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(chatMessages)
    .where(eq(chatMessages.roomId, roomId))
    .orderBy(desc(chatMessages.createdAt))
    .limit(limit);
}

// Reports queries
export async function getReports(limit: number = 20) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(reports)
    .orderBy(desc(reports.createdAt))
    .limit(limit);
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Union structure queries
export async function getUnionMembers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(unionStructure)
    .orderBy(unionStructure.position);
}

export async function getAlliances() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(alliances)
    .where(eq(alliances.status, 'active'))
    .orderBy(alliances.name);
}


// Media files queries
export async function getMediaByTopicId(topicId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mediaFiles)
    .where(eq(mediaFiles.topicId, topicId))
    .orderBy(desc(mediaFiles.createdAt));
}

export async function getMediaByReplyId(replyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mediaFiles)
    .where(eq(mediaFiles.replyId, replyId))
    .orderBy(desc(mediaFiles.createdAt));
}

export async function addMediaFile(data: {
  topicId?: number;
  replyId?: number;
  uploadedBy: number;
  fileName: string;
  fileUrl: string;
  fileKey: string;
  mimeType?: string;
  fileSize?: number;
  mediaType: 'image' | 'video' | 'document';
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(mediaFiles).values(data);
}

