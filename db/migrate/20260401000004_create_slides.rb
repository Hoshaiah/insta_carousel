class CreateSlides < ActiveRecord::Migration[8.0]
  def change
    create_table :slides do |t|
      t.references :post, null: false, foreign_key: true
      t.integer :position, default: 0, null: false
      t.string :filename
      t.text :description
      t.string :instagram_container_id

      t.timestamps
    end
  end
end
