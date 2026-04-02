class CreateAccountGroups < ActiveRecord::Migration[8.0]
  def change
    create_table :account_groups do |t|
      t.string :name, null: false
      t.string :color, default: "#f97316"
      t.integer :position, default: 0

      t.timestamps
    end
  end
end
