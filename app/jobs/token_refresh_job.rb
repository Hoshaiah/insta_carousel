class TokenRefreshJob < ApplicationJob
  queue_as :default

  def perform
    InstagramAccount.connected.find_each do |account|
      next unless account.token_expiring_soon?

      refresh_token(account)
    end
  end

  private

  def refresh_token(account)
    client = Instagram::Client.new(account)
    result = client.refresh_long_lived_token
    account.update!(
      fb_access_token: result["access_token"],
      token_expires_at: Time.current + result["expires_in"].to_i.seconds
    )
    Rails.logger.info "[TokenRefreshJob] Refreshed token for @#{account.username}"
  rescue => e
    account.update!(connection_status: :expired)
    Rails.logger.error "[TokenRefreshJob] Failed for @#{account.username}: #{e.message}"
  end
end
