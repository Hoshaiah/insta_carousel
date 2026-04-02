module Api
  module V1
    class PostsController < BaseController
      before_action :set_post, only: %i[show update destroy schedule unschedule publish_now]

      def index
        posts = Post.includes(:instagram_account, slides: { image_attachment: :blob }).recent
        posts = posts.where(instagram_account_id: params[:account_id]) if params[:account_id].present?
        posts = posts.where(status: params[:status]) if params[:status].present?

        render json: {
          posts: posts.map { |post| serialize_post(post) }
        }
      end

      def create
        post = Post.new(create_params)
        if post.scheduled_at.present?
          post.scheduled_at = parse_in_app_timezone(post.scheduled_at)
          post.status = :scheduled
        else
          post.status = :draft
        end
        post.save!
        post.log!("created", "Post created as #{post.status}")
        render json: { post: serialize_post(post) }, status: :created
      end

      def show
        slides = @post.slides.includes(image_attachment: :blob)
        logs = @post.post_logs.order(created_at: :desc).limit(20)
        metrics = @post.latest_metrics

        render json: {
          post: serialize_post_detail(@post, slides, logs, metrics)
        }
      end

      def update
        @post.update!(post_params)
        StorageBackup.new(@post).sync_caption
        render json: { post: serialize_post(@post) }
      end

      def destroy
        StorageBackup.new(@post).remove_post
        @post.destroy!
        head :no_content
      end

      def schedule
        scheduled_at = parse_in_app_timezone(params[:scheduled_at].to_s)

        if scheduled_at.nil? || scheduled_at < Time.current
          render json: { error: "Scheduled time must be in the future." }, status: :unprocessable_entity
          return
        end

        @post.update!(status: :scheduled, scheduled_at: scheduled_at)
        @post.log!("scheduled", "Post scheduled for #{scheduled_at.strftime('%b %d, %Y %I:%M %p')}")

        render json: { message: "Post scheduled successfully.", post: serialize_post(@post) }
      end

      def unschedule
        @post.update!(status: :draft, scheduled_at: nil)
        @post.log!("unscheduled", "Post returned to draft")
        render json: { post: serialize_post(@post) }
      end

      def publish_now
        PublishPostJob.perform_later(@post.id)
        @post.update!(status: :scheduled, scheduled_at: Time.current)
        render json: { message: "Post queued for immediate publishing." }
      end

      private

      def set_post
        @post = Post.find(params[:id])
      end

      def create_params
        params.require(:post).permit(:instagram_account_id, :title, :caption, :hashtags, :scheduled_at)
      end

      def post_params
        params.require(:post).permit(:title, :caption, :hashtags)
      end

      def parse_in_app_timezone(value)
        tz = ActiveSupport::TimeZone[AppSetting.instance.timezone] || Time.zone
        tz.parse(value.to_s)
      end

      def serialize_post(post)
        {
          id: post.id,
          title: post.title,
          status: post.status,
          caption: post.caption,
          hashtags: post.hashtags,
          slide_count: post.slides.size,
          scheduled_at: post.scheduled_at,
          published_at: post.published_at,
          instagram_account_id: post.instagram_account_id,
          account_username: post.instagram_account.username,
          cover_image_url: post.cover_slide&.image&.attached? ? url_for(post.cover_slide.image) : nil
        }
      end

      def serialize_post_detail(post, slides, logs, metrics)
        {
          id: post.id,
          title: post.title,
          status: post.status,
          caption: post.caption,
          hashtags: post.hashtags,
          scheduled_at: post.scheduled_at,
          published_at: post.published_at,
          instagram_media_id: post.instagram_media_id,
          instagram_account_id: post.instagram_account_id,
          account_username: post.instagram_account.username,
          created_at: post.created_at,
          slides: slides.map { |slide| serialize_slide(slide) },
          logs: logs.map { |log| serialize_log(log) },
          metrics: metrics ? serialize_metrics(metrics) : nil
        }
      end

      def serialize_slide(slide)
        {
          id: slide.id,
          position: slide.position,
          filename: slide.filename,
          description: slide.description,
          image_url: slide.image.attached? ? url_for(slide.image) : nil
        }
      end

      def serialize_log(log)
        {
          id: log.id,
          action: log.action,
          message: log.message,
          error_details: log.error_details,
          created_at: log.created_at
        }
      end

      def serialize_metrics(metrics)
        {
          likes: metrics.likes,
          comments: metrics.comments,
          reach: metrics.reach,
          impressions: metrics.impressions,
          saves: metrics.saves,
          shares: metrics.shares,
          fetched_at: metrics.fetched_at
        }
      end
    end
  end
end
