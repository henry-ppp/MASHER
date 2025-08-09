import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    uploadedBy: uuid("uploaded_by").references(() => users.id),
    relatedEntity: varchar("related_entity", { length: 64 }).notNull(),
    entityId: uuid("entity_id").notNull(),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSize: integer("file_size_bytes").notNull(),
    storageUrl: text("storage_url").notNull(),
    version: integer("version").default(1),
    isCurrent: boolean("is_current").default(true),
    uploadedAt: timestamp("uploaded_at").defaultNow(),
  },
  (t) => ({
    uq: uniqueIndex("uq_current_doc").on(
      t.relatedEntity,
      t.entityId,
      t.fileName,
    ),
  }),
);
