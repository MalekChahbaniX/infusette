import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261211210421 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "feature_toggle" drop constraint if exists "feature_toggle_key_unique";`);
    this.addSql(`create table if not exists "feature_toggle" ("id" text not null, "key" text not null, "enabled" boolean not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "feature_toggle_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_feature_toggle_key_unique" ON "feature_toggle" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_feature_toggle_deleted_at" ON "feature_toggle" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "feature_toggle" cascade;`);
  }

}
