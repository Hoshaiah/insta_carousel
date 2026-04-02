class CreatePostMetrics < ActiveRecord::Migration[8.0]
  def change
    create_table :post_metrics do |t|
      t.references :post, null: false, foreign_key: true
      t.integer :likes, default: 0
      t.integer :comments, default: 0
      t.integer :reach, default: 0
      t.integer :impressions, default: 0
      t.integer :saves, default: 0
      t.integer :shares, default: 0
      t.datetime :fetched_at, null: false

      t.timestamps
    end

    add_index :post_metrics, [:post_id, :fetched_at]
  end
end
