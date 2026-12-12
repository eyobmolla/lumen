import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { coursesTable } from "./courses";

export const materialsTable = pgTable("materials", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id, { onDelete: "cascade" }),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(),
  status: text("status").notNull().default("READY"),
  sizeLabel: text("size_label").notNull().default("0 KB"),
  pageCount: integer("page_count"),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull().defaultNow(),
});