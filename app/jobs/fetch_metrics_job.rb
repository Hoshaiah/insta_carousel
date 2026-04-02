class FetchMetricsJob < ApplicationJob
  queue_as :default

  def perform
    InstagramAccount.connected.find_each do |account|
      Instagram::MetricsFetcher.new(account).fetch_all_recent
    rescue => e
      Rails.logger.error "[FetchMetricsJob] Failed for @#{account.username}: #{e.message}"
    end
  end
end
