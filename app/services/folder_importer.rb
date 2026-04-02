class FolderImporter
  IMAGE_EXTENSIONS = %w[.jpg .jpeg .png .webp].freeze

  def initialize(instagram_account)
    @account = instagram_account
    @base_path = AppSetting.instance.content_base_path
  end

  def import!
    account_path = File.join(@base_path, @account.content_folder_name || @account.username)
    return [] unless Dir.exist?(account_path)

    imported = []
    Dir.children(account_path).sort.each do |folder_name|
      folder_path = File.join(account_path, folder_name)
      next unless File.directory?(folder_path)
      next if @account.posts.exists?(folder_name: folder_name)

      post = import_folder(folder_path, folder_name)
      imported << post if post
    end

    @account.update!(last_folder_scan_at: Time.current)
    imported
  end

  private

  def import_folder(folder_path, folder_name)
    images = Dir.children(folder_path)
      .select { |f| IMAGE_EXTENSIONS.include?(File.extname(f).downcase) }
      .sort

    return if images.empty?

    caption_file = File.join(folder_path, "caption.md")
    parsed = if File.exist?(caption_file)
      CaptionParser.new(File.read(caption_file)).parse
    else
      { title: folder_name.tr("-_", " ").titleize, caption: nil, hashtags: nil, slide_descriptions: {} }
    end

    post = @account.posts.create!(
      title: parsed[:title],
      caption: parsed[:caption],
      hashtags: parsed[:hashtags],
      folder_name: folder_name,
      local_folder_path: folder_path,
      status: :draft
    )

    images.each_with_index do |filename, index|
      slide = post.slides.create!(
        position: index + 1,
        filename: filename,
        description: parsed[:slide_descriptions][index + 1]
      )
      file_path = File.join(folder_path, filename)
      slide.image.attach(
        io: File.open(file_path),
        filename: filename,
        content_type: Marcel::MimeType.for(Pathname.new(file_path))
      )
    end

    post.log!("imported", "Imported from folder: #{folder_name} with #{images.count} slides")
    post
  end
end
