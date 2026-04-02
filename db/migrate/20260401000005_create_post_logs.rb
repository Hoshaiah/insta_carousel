class CreatePostLogs < ActiveRecord::Migration[8.0]
  def change
    create_table :post_logs do |t|
      t.references :post, null: false, foreign_key: true
      t.string :action, null: false
      t.text :message
      t.text :error_details

      t.timestamps
    end
  end
end
