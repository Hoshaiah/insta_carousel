class PostMetric < ApplicationRecord
  belongs_to :post

  validates :fetched_at, presence: true
end
