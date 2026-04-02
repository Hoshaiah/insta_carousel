class AppSetting < ApplicationRecord
  def self.instance
    first_or_create!(content_base_path: "local_storage")
  end
end
