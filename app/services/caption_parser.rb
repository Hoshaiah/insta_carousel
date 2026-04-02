class CaptionParser
  def initialize(content)
    @content = content.to_s
  end

  def parse
    {
      title: extract_title,
      slide_descriptions: extract_slide_descriptions,
      caption: extract_caption,
      hashtags: extract_hashtags
    }
  end

  private

  def extract_title
    if (match = @content.match(/^#\s+(.+)/))
      match[1].strip
    else
      lines = @content.strip.lines
      lines.first&.strip
    end
  end

  def extract_slide_descriptions
    descriptions = {}
    @content.scan(/##\s*Slide\s+(\d+)\s*\n(.*?)(?=##|\z)/mi) do |num, desc|
      descriptions[num.to_i] = desc.strip
    end
    descriptions
  end

  def extract_caption
    section = extract_section("Caption") || extract_section("Instagram Caption")
    return unless section

    section.sub(/\n*#[\w#\s]+\z/, "").strip
  end

  def extract_hashtags
    section = extract_section("Hashtags") || extract_section("Tags")
    if section
      section.strip
    else
      caption_section = extract_section("Caption") || extract_section("Instagram Caption")
      return unless caption_section

      hashtag_match = caption_section.match(/((?:#\w+\s*)+)\z/)
      hashtag_match&.[](1)&.strip
    end
  end

  def extract_section(heading)
    pattern = /##\s*#{Regexp.escape(heading)}\s*\n(.*?)(?=\n##|\z)/mi
    match = @content.match(pattern)
    match&.[](1)&.strip
  end
end
