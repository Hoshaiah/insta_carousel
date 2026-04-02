module Instagram
  class MetricsFetcher
    def initialize(instagram_account)
      @account = instagram_account
      @client = Instagram::Client.new(instagram_account)
    end

    def fetch_all_recent
      @account.posts.published_recently.find_each do |post|
        fetch_for_post(post)
      rescue Client::ApiError => e
        Rails.logger.error "[MetricsFetcher] Failed for post #{post.id}: #{e.message}"
      end
    end

    def fetch_for_post(post)
      return unless post.instagram_media_id.present?

      data = @client.get_media_insights(post.instagram_media_id)
      metrics = parse_insights(data)

      post.post_metrics.create!(
        likes: metrics[:likes],
        comments: metrics[:comments],
        reach: metrics[:reach],
        impressions: metrics[:impressions],
        saves: metrics[:saves],
        shares: metrics[:shares],
        fetched_at: Time.current
      )
    end

    private

    def parse_insights(data)
      result = { likes: 0, comments: 0, reach: 0, impressions: 0, saves: 0, shares: 0 }
      (data["data"] || []).each do |metric|
        name = metric["name"].to_sym
        result[name] = metric["values"]&.first&.dig("value").to_i if result.key?(name)
      end
      result
    end
  end
end
