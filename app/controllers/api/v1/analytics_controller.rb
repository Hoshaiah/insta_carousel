module Api
  module V1
    class AnalyticsController < BaseController
      def index
        account = InstagramAccount.find(params[:account_id])
        published_posts = account.posts.published.includes(:post_metrics)

        total_metrics = {
          total_posts: published_posts.count,
          total_likes: 0, total_comments: 0, total_reach: 0,
          total_impressions: 0, total_saves: 0, total_shares: 0
        }

        top_posts = published_posts.map do |post|
          m = post.latest_metrics
          next unless m
          total_metrics[:total_likes] += m.likes
          total_metrics[:total_comments] += m.comments
          total_metrics[:total_reach] += m.reach
          total_metrics[:total_impressions] += m.impressions
          total_metrics[:total_saves] += m.saves
          total_metrics[:total_shares] += m.shares

          {
            id: post.id,
            title: post.title,
            published_at: post.published_at,
            likes: m.likes, comments: m.comments, reach: m.reach,
            impressions: m.impressions, saves: m.saves, shares: m.shares
          }
        end.compact.sort_by { |p| -p[:impressions] }.first(10)

        render json: { metrics: total_metrics, top_posts: top_posts }
      end

      def show
        post = Post.find(params[:id])
        history = post.post_metrics.order(:fetched_at).map do |m|
          {
            fetched_at: m.fetched_at,
            likes: m.likes, comments: m.comments, reach: m.reach,
            impressions: m.impressions, saves: m.saves, shares: m.shares
          }
        end

        render json: { post_id: post.id, history: history }
      end
    end
  end
end
