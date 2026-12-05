import {
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const bookStatusEnum = pgEnum("BookStatus", [
  "CONSIDERING_PURCHASE",
  "PURCHASED_UNREAD",
  "READING",
  "COMPLETED",
])

export const bookStatusValues = bookStatusEnum.enumValues

export const books = pgTable("Book", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull().default(""),
  pagesRead: integer("pagesRead").notNull().default(0),
  totalPages: integer("totalPages").notNull().default(0),
  purchasedAt: timestamp("purchasedAt", { precision: 3 }),
  startedAt: timestamp("startedAt", { precision: 3 }),
  finishedAt: timestamp("finishedAt", { precision: 3 }),
  note: text("note").notNull().default(""),
  status: bookStatusEnum("status").notNull().default("CONSIDERING_PURCHASE"),
  userId: text("userId").notNull(),
  createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3 }).notNull().defaultNow(),
})
