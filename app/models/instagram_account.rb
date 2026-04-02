class InstagramAccount < ApplicationRecord
  belongs_to :account_group, optional: true
  has_many :posts, dependent: :destroy

  enum :connection_status, { connected: 0, expired: 1, disconnected: 2 }

  validates :username, presence: true, uniqueness: true
  validates :ig_business_account_id, presence: true, uniqueness: true

  default_scope { order(:position) }

  def token_valid?
    fb_access_token.present? && (token_expires_at.nil? || token_expires_at > Time.current)
  end

  def token_expiring_soon?
    return false unless token_expires_at
    token_expires_at < 7.days.from_now
  end

  def display
    display_name.presence || "@#{username}"
  end
end
