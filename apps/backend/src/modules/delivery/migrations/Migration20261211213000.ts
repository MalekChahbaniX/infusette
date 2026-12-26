import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261211213000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "courier" drop column if exists "gouvernorats"; alter table if exists "courier" add column "gouvernorats" text[] null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "courier" drop column if exists "gouvernorats"; alter table if exists "courier" add column "gouvernorats" jsonb null;`);
  }

}
