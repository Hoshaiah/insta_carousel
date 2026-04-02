# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2026_04_01_000007) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "account_groups", force: :cascade do |t|
    t.string "name", null: false
    t.string "color", default: "#f97316"
    t.integer "position", default: 0
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "app_settings", force: :cascade do |t|
    t.string "timezone", default: "UTC"
    t.boolean "auto_publish_enabled", default: false
    t.string "content_base_path"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "instagram_accounts", force: :cascade do |t|
    t.string "username", null: false
    t.string "ig_business_account_id", null: false
    t.string "fb_page_id"
    t.string "fb_user_id"
    t.string "fb_access_token"
    t.datetime "token_expires_at"
    t.string "profile_picture_url"
    t.string "display_name"
    t.integer "connection_status", default: 0, null: false
    t.string "content_folder_name"
    t.bigint "account_group_id"
    t.integer "position", default: 0
    t.datetime "last_folder_scan_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["account_group_id"], name: "index_instagram_accounts_on_account_group_id"
    t.index ["ig_business_account_id"], name: "index_instagram_accounts_on_ig_business_account_id", unique: true
    t.index ["username"], name: "index_instagram_accounts_on_username", unique: true
  end

  create_table "post_logs", force: :cascade do |t|
    t.bigint "post_id", null: false
    t.string "action", null: false
    t.text "message"
    t.text "error_details"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["post_id"], name: "index_post_logs_on_post_id"
  end

  create_table "post_metrics", force: :cascade do |t|
    t.bigint "post_id", null: false
    t.integer "likes", default: 0
    t.integer "comments", default: 0
    t.integer "reach", default: 0
    t.integer "impressions", default: 0
    t.integer "saves", default: 0
    t.integer "shares", default: 0
    t.datetime "fetched_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["post_id", "fetched_at"], name: "index_post_metrics_on_post_id_and_fetched_at"
    t.index ["post_id"], name: "index_post_metrics_on_post_id"
  end

  create_table "posts", force: :cascade do |t|
    t.bigint "instagram_account_id", null: false
    t.string "title"
    t.text "caption"
    t.text "hashtags"
    t.integer "status", default: 0, null: false
    t.datetime "scheduled_at"
    t.datetime "published_at"
    t.string "instagram_media_id"
    t.string "local_folder_path"
    t.string "folder_name"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["instagram_account_id", "folder_name"], name: "index_posts_on_instagram_account_id_and_folder_name", unique: true
    t.index ["instagram_account_id"], name: "index_posts_on_instagram_account_id"
    t.index ["scheduled_at"], name: "index_posts_on_scheduled_at"
    t.index ["status"], name: "index_posts_on_status"
  end

  create_table "slides", force: :cascade do |t|
    t.bigint "post_id", null: false
    t.integer "position", default: 0, null: false
    t.string "filename"
    t.text "description"
    t.string "instagram_container_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["post_id"], name: "index_slides_on_post_id"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "instagram_accounts", "account_groups"
  add_foreign_key "post_logs", "posts"
  add_foreign_key "post_metrics", "posts"
  add_foreign_key "posts", "instagram_accounts"
  add_foreign_key "slides", "posts"
end
