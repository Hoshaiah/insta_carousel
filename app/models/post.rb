class Post < ApplicationRecord
  belongs_to :instagram_account
  has_many :slides, -> { order(:position) }, dependent: :destroy
  has_many :post_logs, -> { order(created_at: :desc) }, dependent: :destroy
  has_many :post_metrics, -> { order(fetched_at: :desc) }, dependent: :destroy

  enum :status, { draft: 0, scheduled: 1, publishing: 2, published: 3, failed: 4 }

  scope :upcoming, -> { scheduled.where("scheduled_at > ?", Time.current).order(:scheduled_at) }
  scope :ready_to_publish, -> { scheduled.where("scheduled_at <= ?", Time.current) }
  scope :recent, -> { order(updated_at: :desc) }
  scope :published_recently, -> { published.where("published_at > ?", 30.days.ago) }

  validates :folder_name, uniqueness: { scope: :instagram_account_id }, allow_nil: true

  def full_caption
    [caption, hashtags].compact_blank.join("\n\n")
  end

  def slide_count
    slides.count
  end

  def log!(action, message, error_details: nil)
    post_logs.create!(action: action, message: message, error_details: error_details)
  end

  def cover_slide
    slides.first
  end

  def latest_metrics
    post_metrics.first
  end
end
