import {
  pgTable,
  bigint,
  varchar,
  timestamp,
  uuid,
  index,
  text,
  integer,
  smallint,
  primaryKey,
  unique,
  check,
  pgEnum,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

export const userRole = pgEnum("user_role", ["admin", "user"]);

export const users = pgTable("users", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),

  username: varchar("username", { length: 30 }).notNull().unique(),

  email: varchar("email", { length: 255 }).notNull().unique(),

  password: varchar("password", { length: 255 }).notNull(),

  role: userRole("role").default("user").notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    revokedAt: timestamp("revoked_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("refresh_tokens_user_id_idx").on(table.userId)],
);

export const songs = pgTable("songs", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),

  title: text("title").notNull(),
  performer: text("performer"),

  relativePath: text("relative_path").notNull().unique(),

  durationMs: integer("duration_ms").notNull(),
  fileSizeBytes: bigint("file_size_bytes", { mode: "number" }).notNull(),

  codec: text("codec"),
  bitrateMode: text("bitrate_mode"),
  bitrate: integer("bitrate"),
  sampleRate: integer("sample_rate"),
  channels: smallint("channels"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const playlists = pgTable(
  "playlists",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),

    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: text("name").notNull(),
    description: text("description"),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("playlists_user_id_idx").on(table.userId)],
);

export const playlistSongs = pgTable(
  "playlist_songs",
  {
    playlistId: bigint("playlist_id", { mode: "number" })
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),

    songId: bigint("song_id", { mode: "number" })
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),

    position: integer("position").notNull(),

    addedAt: timestamp("added_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.playlistId, table.songId],
    }),

    unique("playlist_songs_position_unique").on(
      table.playlistId,
      table.position,
    ),

    check("playlist_songs_position_check", sql`${table.position} >= 0`),

    index("playlist_songs_song_id_idx").on(table.songId),
  ],
);

export type UserRole = (typeof userRole.enumValues)[number];

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
export type Song = typeof songs.$inferSelect;
export type NewSong = typeof songs.$inferInsert;
export type Playlist = typeof playlists.$inferSelect;
export type NewPlaylist = typeof playlists.$inferInsert;
export type PlaylistSong = typeof playlistSongs.$inferSelect;
export type NewPlaylistSong = typeof playlistSongs.$inferInsert;
