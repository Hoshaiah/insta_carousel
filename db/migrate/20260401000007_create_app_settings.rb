class CreateAppSettings < ActiveRecord::Migration[8.0]
  def change
    create_table :app_settings do |t|
      t.string :timezone, default: "UTC"
      t.boolean :auto_publish_enabled, default: false
      t.string :content_base_path

      t.timestamps
    end
  end
end
