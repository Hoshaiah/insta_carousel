module Instagram
  class CarouselPublisher
    POLL_INTERVAL = 2.seconds
    MAX_POLL_ATTEMPTS = 30

    def initialize(post, client: nil)
      @post = post
      @client = client || Instagram::Client.new(post.instagram_account)
    end

    def publish!
      @post.update!(status: :publishing)
      @post.log!("publish_started", "Starting carousel publish for #{@post.slides.count} slides")

      children_ids = upload_slides
      carousel_id = create_carousel(children_ids)
      wait_for_container(carousel_id)
      result = publish_carousel(carousel_id)

      @post.update!(
        status: :published,
        published_at: Time.current,
        instagram_media_id: result["id"]
      )
      @post.log!("published", "Successfully published to Instagram. Media ID: #{result['id']}")
      result
    rescue => e
      @post.update!(status: :failed)
      @post.log!("publish_failed", "Failed to publish", error_details: e.message)
      raise
    end

    private

    def upload_slides
      @post.slides.map do |slide|
        sleep POLL_INTERVAL
        result = @client.create_image_container(slide.public_image_url)
        container_id = result["id"]
        slide.update!(instagram_container_id: container_id)
        @post.log!("slide_uploaded", "Slide #{slide.position} container created: #{container_id}")
        wait_for_container(container_id)
        container_id
      end
    end

    def create_carousel(children_ids)
      sleep POLL_INTERVAL
      result = @client.create_carousel_container(
        children_ids: children_ids,
        caption: @post.full_caption
      )
      carousel_id = result["id"]
      @post.log!("carousel_created", "Carousel container created: #{carousel_id}")
      carousel_id
    end

    def wait_for_container(container_id)
      MAX_POLL_ATTEMPTS.times do
        status = @client.check_container_status(container_id)
        return if status["status_code"] == "FINISHED"

        if status["status_code"] == "ERROR"
          raise "Container #{container_id} failed: #{status['status']}"
        end

        sleep POLL_INTERVAL
      end
      raise "Container #{container_id} timed out waiting for FINISHED status"
    end

    def publish_carousel(carousel_id)
      sleep POLL_INTERVAL
      @client.publish(carousel_id)
    end
  end
end
