module Api
  module V1
    class CalendarController < BaseController
      def index
        start_date = Date.parse(params[:start]) rescue Date.current.beginning_of_month
        end_date = Date.parse(params[:end]) rescue Date.current.end_of_month

        posts = Post.includes(:instagram_account, slides: { image_attachment: :blob })
          .where("scheduled_at BETWEEN ? AND ? OR published_at BETWEEN ? AND ?",
                 start_date.beginning_of_day, end_date.end_of_day,
                 start_date.beginning_of_day, end_date.end_of_day)

        posts = posts.where(instagram_account_id: params[:account_id]) if params[:account_id].present?

        render json: {
          posts: posts.map { |post| serialize_calendar_post(post) }
        }
      end

      private

      def serialize_calendar_post(post)
        {
          id: post.id,
          title: post.title,
          status: post.status,
          scheduled_at: post.scheduled_at,
          published_at: post.published_at,
          instagram_account_id: post.instagram_account_id,
          account_username: post.instagram_account.username,
          slide_count: post.slides.size,
          cover_image_url: post.cover_slide&.image&.attached? ? url_for(post.cover_slide.image) : nil
        }
      end
    end
  end
end
