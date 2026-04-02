module Api
  module V1
    class GridController < BaseController
      def show
        account = InstagramAccount.find(params[:account_id])
        posts = account.posts
          .where(status: [:published, :scheduled])
          .includes(slides: { image_attachment: :blob })
          .order(Arel.sql("COALESCE(published_at, scheduled_at) DESC"))

        render json: {
          account: { id: account.id, username: account.username },
          posts: posts.map { |post| serialize_grid_post(post) }
        }
      end

      private

      def serialize_grid_post(post)
        {
          id: post.id,
          title: post.title,
          status: post.status,
          scheduled_at: post.scheduled_at,
          published_at: post.published_at,
          slide_count: post.slides.size,
          cover_image_url: post.cover_slide&.image&.attached? ? url_for(post.cover_slide.image) : nil
        }
      end
    end
  end
end
