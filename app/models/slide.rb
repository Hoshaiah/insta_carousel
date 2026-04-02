class Slide < ApplicationRecord
  belongs_to :post
  has_one_attached :image

  validates :position, presence: true

  def public_image_url
    return unless image.attached?

    if image.service.is_a?(ActiveStorage::Service::S3Service)
      bucket = ENV.fetch("AWS_BUCKET")
      region = ENV.fetch("AWS_REGION", "us-east-1")
      "https://s3.#{region}.amazonaws.com/#{bucket}/#{image.key}"
    else
      Rails.application.routes.url_helpers.rails_blob_url(image, host: ENV.fetch("APP_HOST", "localhost:3000"))
    end
  end
end
