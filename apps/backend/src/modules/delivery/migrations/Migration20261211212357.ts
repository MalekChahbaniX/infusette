import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261211212357 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "delivery" drop constraint if exists "delivery_order_id_unique";`);
    this.addSql(`alter table if exists "delivery_company" drop constraint if exists "delivery_company_code_unique";`);
    this.addSql(`create table if not exists "delivery_company" ("id" text not null, "name" text not null, "code" text not null, "contact_name" text null, "phone" text null, "email" text null, "tracking_url" text null, "is_active" boolean not null default true, "notes" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "delivery_company_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_delivery_company_code_unique" ON "delivery_company" ("code") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_delivery_company_deleted_at" ON "delivery_company" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "courier" ("id" text not null, "name" text not null, "phone" text not null, "gouvernorats" jsonb null, "is_active" boolean not null default true, "notes" text null, "company_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "courier_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_courier_company_id" ON "courier" ("company_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_courier_deleted_at" ON "courier" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "delivery" ("id" text not null, "order_id" text not null, "order_display_id" integer not null, "status" text check ("status" in ('pending', 'ready', 'shipped', 'delivered', 'failed', 'returned', 'cancelled')) not null default 'pending', "customer_name" text not null, "phone" text null, "gouvernorat" text null, "city" text null, "address" text null, "postal_code" text null, "delivery_note" text null, "shipping_method" text null, "items_summary" text null, "cod_amount" numeric not null default 0, "currency_code" text not null default 'tnd', "tracking_number" text null, "attempts" integer not null default 0, "cod_collected_at" timestamptz null, "cod_remitted_at" timestamptz null, "cod_remittance_ref" text null, "fulfillment_id" text null, "history" jsonb not null default '{"entries":[]}', "notes" text null, "company_id" text null, "courier_id" text null, "raw_cod_amount" jsonb not null default '{"value":"0","precision":20}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "delivery_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_delivery_order_id_unique" ON "delivery" ("order_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_delivery_company_id" ON "delivery" ("company_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_delivery_courier_id" ON "delivery" ("courier_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_delivery_deleted_at" ON "delivery" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "courier" add constraint "courier_company_id_foreign" foreign key ("company_id") references "delivery_company" ("id") on update cascade on delete set null;`);

    this.addSql(`alter table if exists "delivery" add constraint "delivery_company_id_foreign" foreign key ("company_id") references "delivery_company" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table if exists "delivery" add constraint "delivery_courier_id_foreign" foreign key ("courier_id") references "courier" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "courier" drop constraint if exists "courier_company_id_foreign";`);

    this.addSql(`alter table if exists "delivery" drop constraint if exists "delivery_company_id_foreign";`);

    this.addSql(`alter table if exists "delivery" drop constraint if exists "delivery_courier_id_foreign";`);

    this.addSql(`drop table if exists "delivery_company" cascade;`);

    this.addSql(`drop table if exists "courier" cascade;`);

    this.addSql(`drop table if exists "delivery" cascade;`);
  }

}
