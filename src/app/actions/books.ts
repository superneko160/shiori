"use server"

import type {
  BookResult,
  BooksResult,
  CreateBookInput,
  SortDirection,
  SortOption,
  UpdateBookInput,
} from "@/app/types"
import { db } from "@/app/database/client"
import { bookStatusValues, books as bookTable } from "@/app/database/schema"
import { getDateValue, getNumberValue, getStringValue } from "@/app/utils/form"
import { and, asc, count, desc, eq, ilike } from "drizzle-orm"

export async function getBooks(
  userId: string,
  page = 1,
  limit = 10,
  searchQuery = "",
  sortBy: SortOption = "updatedAt",
  sortDirection: SortDirection = "desc",
  status = "ALL",
): Promise<BooksResult> {
  try {
    const skip = (page - 1) * limit
    const conditions = [eq(bookTable.userId, userId)]
    if (searchQuery) conditions.push(ilike(bookTable.title, `%${searchQuery}%`))
    if (
      status !== "ALL" &&
      bookStatusValues.includes(status as (typeof bookStatusValues)[number])
    ) {
      conditions.push(
        eq(bookTable.status, status as (typeof bookStatusValues)[number]),
      )
    }
    const where = and(...conditions)
    const orderBy =
      sortDirection === "asc" ? asc(bookTable[sortBy]) : desc(bookTable[sortBy])
    const [books, total] = await Promise.all([
      db
        .select()
        .from(bookTable)
        .where(where)
        .orderBy(orderBy)
        .limit(limit)
        .offset(skip),
      db.select({ value: count() }).from(bookTable).where(where),
    ])
    const totalBooks = total[0]?.value ?? 0
    return { books, totalBooks, totalPages: Math.ceil(totalBooks / limit) }
  } catch (error) {
    console.error(error)
    return { error: "書籍の取得に失敗しました" }
  }
}

export async function getBook(id: number): Promise<BookResult> {
  try {
    const [book] = await db
      .select()
      .from(bookTable)
      .where(eq(bookTable.id, id))
      .limit(1)
    return book ?? { error: "書籍が見つかりませんでした" }
  } catch (error) {
    console.error(error)
    return { error: "書籍の取得に失敗しました" }
  }
}

export async function createBook(formData: FormData, userId: string) {
  try {
    const [book] = await db
      .insert(bookTable)
      .values(validateBookData(formData, userId))
      .returning()
    return { success: true, book }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error: "書籍の登録に失敗しました。もう一度お試しください",
    }
  }
}

function validateBookData(formData: FormData, userId: string): CreateBookInput {
  const title = formData.get("title")
  if (!title || typeof title !== "string") throw new Error("タイトルは必須です")
  const status = formData.get("status")
  if (
    !status ||
    !bookStatusValues.includes(status as (typeof bookStatusValues)[number])
  ) {
    throw new Error("無効なステータスです")
  }
  return {
    title,
    author: getStringValue(formData, "author"),
    status: status as CreateBookInput["status"],
    purchasedAt: getDateValue(formData, "purchasedAt"),
    userId,
  }
}

export async function updateBook(id: number, formData: FormData) {
  try {
    const { id: _id, ...values } = validateUpdateBookData(id, formData)
    const [book] = await db
      .update(bookTable)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(bookTable.id, id))
      .returning()
    if (!book) throw new Error("Book not found")
    return { success: true, book }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error: "書籍の更新に失敗しました。もう一度お試しください",
    }
  }
}

function validateUpdateBookData(
  id: number,
  formData: FormData,
): UpdateBookInput {
  const title = formData.get("title")
  if (!title || typeof title !== "string") throw new Error("タイトルは必須です")
  const status = formData.get("status")
  if (
    !status ||
    !bookStatusValues.includes(status as (typeof bookStatusValues)[number])
  ) {
    throw new Error("無効なステータスです")
  }
  return {
    id,
    title,
    author: getStringValue(formData, "author"),
    pagesRead: getNumberValue(formData, "pagesRead"),
    totalPages: getNumberValue(formData, "totalPages"),
    status: status as UpdateBookInput["status"],
    purchasedAt: getDateValue(formData, "purchasedAt"),
    startedAt: getDateValue(formData, "startedAt"),
    finishedAt: getDateValue(formData, "finishedAt"),
    note: getStringValue(formData, "note"),
  }
}

export async function deleteBook(id: number) {
  try {
    const [book] = await db
      .delete(bookTable)
      .where(eq(bookTable.id, id))
      .returning()
    if (!book) return { success: false, error: "削除対象の書籍が存在しません" }
    return { success: true, book }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error: "書籍の削除に失敗しました。もう一度お試しください",
    }
  }
}
