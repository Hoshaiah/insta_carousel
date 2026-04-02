Setting.find_or_create_by!(id: 1) do |s|
  s.timezone = "UTC"
  s.auto_sync_enabled = true
  s.auto_publish_enabled = true
end

puts "Setting singleton created."
