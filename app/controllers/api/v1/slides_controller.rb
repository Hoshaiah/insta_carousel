module Api
  module V1
    class SlidesController < BaseController
      before_action :set_post
      before_action :set_slide, only: %i[update destroy]

      def create
        position = (@post.slides.maximum(:position) || 0) + 1
        slide = @post.slides.build(position: position)
        slide.image.attach(params[:image])
        slide.filename = params[:image].original_filename
        slide.save!

        StorageBackup.new(@post).backup_slide(slide)

        render json: { slide: serialize_slide(slide) }, status: :created
      end

      def update
        @slide.update!(slide_params)
        render json: { slide: serialize_slide(@slide) }
      end

      def destroy
        StorageBackup.new(@post).remove_slide(@slide)
        @slide.destroy!
        head :no_content
      end

      def reorder
        ids = params[:slide_ids]
        ids.each_with_index do |id, index|
          @post.slides.find(id).update!(position: index + 1)
        end
        render json: { slides: @post.slides.reload.order(:position).map { |s| serialize_slide(s) } }
      end

      private

      def set_post
        @post = Post.find(params[:post_id])
      end

      def set_slide
        @slide = @post.slides.find(params[:id])
      end

      def slide_params
        params.require(:slide).permit(:position, :description)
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
    end
  end
end
