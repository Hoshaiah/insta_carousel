class Slide < ApplicationRecord
  belongs_to :post
  has_one_attached :image

  validates :position, presence: true

  def public_image_url
    return unless image.attached?
    Rails.application.routes.url_helpers.rails_blob_url(image, host: ENV.fetch("APP_HOST", "localhost:3000"))
  end
end
