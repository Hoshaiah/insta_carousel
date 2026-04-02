class PublishPostJob < ApplicationJob
  queue_as :default
  retry_on Instagram::Client::ApiError, wait: 5.minutes, attempts: 3

  def perform(post_id)
    post = Post.find(post_id)
    return unless post.scheduled? || post.draft?

    account = post.instagram_account
    unless account.connected? && account.token_valid?
      post.log!("publish_skipped", "Instagram account @#{account.username} not connected or token expired")
      return
    end

    Instagram::CarouselPublisher.new(post).publish!
  end
end
