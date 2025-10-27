import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb, getUserByOpenId, getUserById, getForumCategories, getForumTopics, getForumTopicById, getForumReplies, getChatRooms, getChatRoomById, getChatMessages, getReports, getReportById, getUnionMembers, getAlliances, getAllUsers, getMediaByTopicId, getMediaByReplyId, addMediaFile } from "./db";
import { forumTopics, forumReplies, forumCategories, chatMessages, reports, unionStructure, alliances, users, mediaFiles } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Forum procedures
  forum: router({
    getCategories: publicProcedure.query(async () => {
      return await getForumCategories();
    }),

    getTopics: publicProcedure
      .input(z.object({ categoryId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await getForumTopics(input?.categoryId);
      }),

    getTopic: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        
        const topic = await getForumTopicById(input.id);
        if (topic) {
          // Increment views
          await db.update(forumTopics)
            .set({ views: (topic.views ?? 0) + 1 })
            .where(eq(forumTopics.id, input.id));
        }
        return topic;
      }),

    getReplies: publicProcedure
      .input(z.object({ topicId: z.number() }))
      .query(async ({ input }) => {
        return await getForumReplies(input.topicId);
      }),

    createTopic: protectedProcedure
      .input(z.object({
        categoryId: z.number(),
        title: z.string().min(5).max(500),
        content: z.string().min(10),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(forumTopics).values({
          categoryId: input.categoryId,
          authorId: ctx.user.id,
          title: input.title,
          content: input.content,
        });

        return { success: true };
      }),

    createReply: protectedProcedure
      .input(z.object({
        topicId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(forumReplies).values({
          topicId: input.topicId,
          authorId: ctx.user.id,
          content: input.content,
        });

        return { success: true };
      }),
  }),

  // Chat procedures
  chat: router({
    getRooms: publicProcedure.query(async () => {
      return await getChatRooms();
    }),

    getMessages: publicProcedure
      .input(z.object({ roomId: z.number(), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        const messages = await getChatMessages(input.roomId, input.limit);
        return messages.reverse(); // Return in chronological order
      }),

    sendMessage: protectedProcedure
      .input(z.object({
        roomId: z.number(),
        content: z.string().min(1).max(1000),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(chatMessages).values({
          roomId: input.roomId,
          authorId: ctx.user.id,
          content: input.content,
        });

        return { success: true };
      }),
  }),

  // Reports procedures
  reports: router({
    getAll: publicProcedure
      .input(z.object({ limit: z.number().default(20) }).optional())
      .query(async ({ input }) => {
        return await getReports(input?.limit);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getReportById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(5).max(500),
        content: z.string().min(10),
        type: z.enum(["war", "alliance", "economy", "strategy", "announcement"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Only commanders and generals can create reports
        if (!["commander", "general"].includes(ctx.user.unionRole)) {
          throw new Error("Only commanders and generals can create reports");
        }

        await db.insert(reports).values({
          authorId: ctx.user.id,
          title: input.title,
          content: input.content,
          type: input.type,
        });

        return { success: true };
      }),
  }),

  // Union structure procedures
  union: router({
    getMembers: publicProcedure.query(async () => {
      const members = await getUnionMembers();
      const db = await getDb();
      if (!db) return members;

      // Enrich with user data
      const enriched = await Promise.all(
        members.map(async (member) => {
          const user = await getUserById(member.userId);
          return { ...member, user };
        })
      );

      return enriched;
    }),

    getAlliances: publicProcedure.query(async () => {
      return await getAlliances();
    }),

    getHierarchy: publicProcedure.query(async () => {
      const allUsers = await getAllUsers();
      
      // Group by union role
      const hierarchy = {
        commander: allUsers.filter(u => u.unionRole === "commander"),
        general: allUsers.filter(u => u.unionRole === "general"),
        diplomat: allUsers.filter(u => u.unionRole === "diplomat"),
        moderator: allUsers.filter(u => u.unionRole === "moderator"),
        deputy: allUsers.filter(u => u.unionRole === "deputy"),
        elder: allUsers.filter(u => u.unionRole === "elder"),
        member: allUsers.filter(u => u.unionRole === "member"),
      };

      return hierarchy;
    }),
  }),

  // User procedures
  users: router({
    getAll: publicProcedure.query(async () => {
      return await getAllUsers();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getUserById(input.id);
      }),

    updateProfile: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        bio: z.string().optional(),
        avatar: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updateData: Record<string, any> = {};
        if (input.name) updateData.name = input.name;
        if (input.bio) updateData.bio = input.bio;
        if (input.avatar) updateData.avatar = input.avatar;

        await db.update(users).set(updateData).where(eq(users.id, ctx.user.id));

        return { success: true };
      }),
  }),

  // Media procedures
  media: router({
    getByTopic: publicProcedure
      .input(z.object({ topicId: z.number() }))
      .query(async ({ input }) => {
        return await getMediaByTopicId(input.topicId);
      }),

    getByReply: publicProcedure
      .input(z.object({ replyId: z.number() }))
      .query(async ({ input }) => {
        return await getMediaByReplyId(input.replyId);
      }),

    upload: protectedProcedure
      .input(z.object({
        topicId: z.number().optional(),
        replyId: z.number().optional(),
        fileUrl: z.string().url(),
        fileKey: z.string(),
        fileName: z.string(),
        mimeType: z.string().optional(),
        fileSize: z.number().optional(),
        mediaType: z.enum(["image", "video", "document"]),
      }))
      .mutation(async ({ input, ctx }) => {
        return await addMediaFile({
          topicId: input.topicId,
          replyId: input.replyId,
          uploadedBy: ctx.user.id,
          fileUrl: input.fileUrl,
          fileKey: input.fileKey,
          fileName: input.fileName,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          mediaType: input.mediaType,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;

