import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// === Users ===
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"),
  deletedAt: integer("deleted_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Accounts ===
export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  displayName: text("display_name").notNull(),
  credentialsEnc: text("credentials_enc").notNull(),
  status: text("status").notNull().default("active"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  settings: text("settings"),
  deletedAt: integer("deleted_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Messages ===
export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull().references(() => accounts.id),
  platform: text("platform").notNull(),
  externalId: text("external_id").notNull(),
  sender: text("sender").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull().default("dm"),
  receivedAt: integer("received_at", { mode: "timestamp" }).notNull(),
  repliedAt: integer("replied_at", { mode: "timestamp" }),
  replyText: text("reply_text"),
  status: text("status").notNull().default("pending"),
});

// === Response Templates ===
export const responseTemplates = sqliteTable("response_templates", {
  id: text("id").primaryKey(),
  accountId: text("account_id").references(() => accounts.id),
  platform: text("platform"),
  trigger: text("trigger"),
  text: text("text").notNull(),
  groupId: text("group_id"),
  priority: integer("priority").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Response Rotation State ===
export const responseRotationStates = sqliteTable("response_rotation_states", {
  id: text("id").primaryKey(),
  groupId: text("group_id").notNull(),
  lastIndex: integer("last_index").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Jobs ===
export const jobs = sqliteTable("jobs", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  payload: text("payload").notNull(),
  status: text("status").notNull().default("pending"),
  runAt: integer("run_at", { mode: "timestamp" }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Settings ===
export const settings = sqliteTable("settings", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  aiProvider: text("ai_provider"),
  aiApiKeyEnc: text("ai_api_key_enc"),
  aiModel: text("ai_model"),
  aiEnabled: integer("ai_enabled", { mode: "boolean" }).notNull().default(false),
  aiBaseUrl: text("ai_base_url"),
});

// === Usage ===
export const usage = sqliteTable("usage", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  periodStart: integer("period_start", { mode: "timestamp" }).notNull(),
  periodEnd: integer("period_end", { mode: "timestamp" }).notNull(),
  messagesCount: integer("messages_count").notNull().default(0),
  aiTokensUsed: integer("ai_tokens_used").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Notifications ===
export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Password Reset ===
export const passwordResets = sqliteTable("password_resets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  tokenHash: text("token_hash").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  usedAt: integer("used_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Rate Limit ===
export const rateLimits = sqliteTable("rate_limits", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull().references(() => accounts.id),
  windowStart: integer("window_start", { mode: "timestamp" }).notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Plans ===
export const plans = sqliteTable("plans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("IRR"),
  durationDays: integer("duration_days").notNull(),
  maxAccounts: integer("max_accounts").notNull(),
  maxMessagesPerMonth: integer("max_messages_per_month").notNull(),
  aiEnabled: integer("ai_enabled", { mode: "boolean" }).notNull().default(false),
  aiTokenLimit: integer("ai_token_limit").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Subscriptions ===
export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  planId: text("plan_id").notNull().references(() => plans.id),
  startsAt: integer("starts_at", { mode: "timestamp" }).notNull(),
  endsAt: integer("ends_at", { mode: "timestamp" }).notNull(),
  status: text("status").notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Admin Cards ===
export const adminCards = sqliteTable("admin_cards", {
  id: text("id").primaryKey(),
  cardNumber: text("card_number").notNull(),
  cardHolder: text("card_holder").notNull(),
  bankName: text("bank_name").notNull(),
  dailyLimit: integer("daily_limit").notNull().default(0),
  usedToday: integer("used_today").notNull().default(0),
  resetAt: integer("reset_at", { mode: "timestamp" }),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  rotationOrder: integer("rotation_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Payments ===
export const payments = sqliteTable("payments", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  planId: text("plan_id").notNull().references(() => plans.id),
  amount: integer("amount").notNull(),
  uniqueCode: text("unique_code").notNull(),
  totalAmount: integer("total_amount").notNull(),
  cardId: text("card_id").references(() => adminCards.id),
  receiptUrl: text("receipt_url"),
  status: text("status").notNull().default("pending"),
  reason: text("reason"),
  reviewedBy: text("reviewed_by"),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Store Accounts ===
export const storeAccounts = sqliteTable("store_accounts", {
  id: text("id").primaryKey(),
  platform: text("platform").notNull(),
  displayName: text("display_name").notNull(),
  credentialsEnc: text("credentials_enc").notNull(),
  price: integer("price").notNull(),
  status: text("status").notNull().default("available"),
  soldToUserId: text("sold_to_user_id").references(() => users.id),
  soldAt: integer("sold_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Purchases ===
export const purchases = sqliteTable("purchases", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  storeAccountId: text("store_account_id").notNull().references(() => storeAccounts.id),
  paymentId: text("payment_id").references(() => payments.id),
  status: text("status").notNull().default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Audit Logs ===
export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  metadata: text("metadata"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Feature Flags ===
export const featureFlags = sqliteTable("feature_flags", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  description: text("description"),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// === Blog Posts ===
export const blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  author: text("author").notNull().default("AutoDC Team"),
  tags: text("tags"),
  readingTime: integer("reading_time").notNull().default(8),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});