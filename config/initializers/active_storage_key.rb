Rails.application.config.after_initialize do
  ActiveStorage::Blob.class_eval do
    before_create :add_extension_to_key

    private

    def add_extension_to_key
      ext = File.extname(filename.to_s)
      self.key = "#{key}#{ext}" if ext.present? && !key.end_with?(ext)
    end
  end
end
