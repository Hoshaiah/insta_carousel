class StorageBackup
  def initialize(post)
    @post = post
    @account = post.instagram_account
    raw = AppSetting.instance.content_base_path
    @base_path = raw.present? ? resolve_path(raw) : nil
  end

  def backup_slide(slide)
    return unless @base_path.present? && slide.image.attached?

    dir = post_dir
    FileUtils.mkdir_p(dir)

    dest = File.join(dir, slide.filename || "slide_#{slide.position}.png")
    slide.image.blob.open do |tmp|
      FileUtils.cp(tmp.path, dest)
    end

    write_caption_file(dir)
  end

  def backup_all_slides
    return unless @base_path.present?

    dir = post_dir
    FileUtils.mkdir_p(dir)

    @post.slides.includes(image_attachment: :blob).each do |slide|
      next unless slide.image.attached?
      dest = File.join(dir, slide.filename || "slide_#{slide.position}.png")
      slide.image.blob.open do |tmp|
        FileUtils.cp(tmp.path, dest)
      end
    end

    write_caption_file(dir)
  end

  def remove_slide(slide)
    return unless @base_path.present?

    dir = post_dir
    dest = File.join(dir, slide.filename || "slide_#{slide.position}.png")
    FileUtils.rm_f(dest)
  end

  def sync_caption
    return unless @base_path.present?

    dir = post_dir
    return unless Dir.exist?(dir)

    write_caption_file(dir)
  end

  def remove_post
    return unless @base_path.present?

    dir = post_dir
    FileUtils.rm_rf(dir) if Dir.exist?(dir)
  end

  private

  def post_dir
    slug = [@post.id, @post.title.to_s.parameterize.presence].compact.join("-")
    File.join(@base_path, @account.username, slug)
  end

  def resolve_path(path)
    return path if Pathname.new(path).absolute?

    Rails.root.join(path).to_s
  end

  def write_caption_file(dir)
    content = []
    content << "# #{@post.title}" if @post.title.present?
    content << "" << @post.caption if @post.caption.present?
    content << "" << @post.hashtags if @post.hashtags.present?
    return if content.empty?

    File.write(File.join(dir, "caption.md"), content.join("\n") + "\n")
  end
end
