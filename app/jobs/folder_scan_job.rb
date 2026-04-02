class FolderScanJob < ApplicationJob
  queue_as :default

  def perform(account_id)
    account = InstagramAccount.find(account_id)
    FolderImporter.new(account).import!
  end
end
