class CreateInstagramAccounts < ActiveRecord::Migration[8.0]
  def change
    create_table :instagram_accounts do |t|
      t.string :username, null: false
      t.string :ig_business_account_id, null: false
      t.string :fb_page_id
      t.string :fb_user_id
      t.string :fb_access_token
      t.datetime :token_expires_at
      t.string :profile_picture_url
      t.string :display_name
      t.integer :connection_status, default: 0, null: false
      t.string :content_folder_name
      t.references :account_group, foreign_key: true
      t.integer :position, default: 0
      t.datetime :last_folder_scan_at

      t.timestamps
    end

    add_index :instagram_accounts, :username, unique: true
    add_index :instagram_accounts, :ig_business_account_id, unique: true
  end
end
