class CreatePosts < ActiveRecord::Migration[8.0]
  def change
    create_table :posts do |t|
      t.references :instagram_account, null: false, foreign_key: true
      t.string :title
      t.text :caption
      t.text :hashtags
      t.integer :status, default: 0, null: false
      t.datetime :scheduled_at
      t.datetime :published_at
      t.string :instagram_media_id
      t.string :local_folder_path
      t.string :folder_name

      t.timestamps
    end

    add_index :posts, [:instagram_account_id, :folder_name], unique: true
    add_index :posts, :status
    add_index :posts, :scheduled_at
  end
end
