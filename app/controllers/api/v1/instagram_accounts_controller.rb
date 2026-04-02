module Api
  module V1
    class InstagramAccountsController < BaseController
      before_action :set_account, only: %i[update destroy disconnect]

      def index
        groups = AccountGroup.includes(:instagram_accounts).all
        ungrouped = InstagramAccount.where(account_group_id: nil)

        render json: {
          groups: groups.map { |g| serialize_group_with_accounts(g) },
          ungrouped: ungrouped.map { |a| serialize_account(a) }
        }
      end

      def create
        account = InstagramAccount.new(account_params)
        account.connection_status = :connected
        account.save!
        render json: { account: serialize_account(account) }, status: :created
      end

      def update
        @account.update!(account_update_params)
        render json: { account: serialize_account(@account) }
      end

      def destroy
        @account.destroy!
        head :no_content
      end

      def disconnect
        @account.update!(
          fb_access_token: nil,
          token_expires_at: nil,
          connection_status: :disconnected
        )
        render json: { account: serialize_account(@account) }
      end

      def oauth_url
        service = Instagram::OauthService.new
        redirect_uri = "#{ENV.fetch('APP_HOST', 'http://localhost:3000')}/auth/facebook/callback"
        render json: { url: service.authorization_url(redirect_uri: redirect_uri) }
      end

      def connect
        service = Instagram::OauthService.new
        redirect_uri = "#{ENV.fetch('APP_HOST', 'http://localhost:3000')}/auth/facebook/callback"
        token_data = service.exchange_code(params[:code], redirect_uri: redirect_uri)
        access_token = token_data["access_token"]
        expires_in = token_data["expires_in"].to_i

        discovery = service.discover_accounts(access_token)

        accounts = discovery[:accounts].map do |acct|
          ig_account = InstagramAccount.find_or_initialize_by(ig_business_account_id: acct[:ig_business_account_id])
          ig_account.assign_attributes(
            username: acct[:username],
            profile_picture_url: acct[:profile_picture_url],
            display_name: acct[:display_name],
            fb_page_id: acct[:fb_page_id],
            fb_user_id: discovery[:fb_user_id],
            fb_access_token: acct[:fb_page_access_token],
            token_expires_at: Time.current + expires_in.seconds,
            connection_status: :connected
          )
          ig_account.save!
          ig_account
        end

        render json: { accounts: accounts.map { |a| serialize_account(a) } }
      end

      private

      def set_account
        @account = InstagramAccount.find(params[:id])
      end

      def account_params
        params.require(:instagram_account).permit(
          :username, :ig_business_account_id, :fb_page_id, :fb_user_id,
          :fb_access_token, :token_expires_at, :profile_picture_url,
          :display_name, :connection_status, :content_folder_name,
          :account_group_id, :position
        )
      end

      def account_update_params
        params.require(:instagram_account).permit(
          :display_name, :content_folder_name, :account_group_id, :position
        )
      end

      def serialize_account(account)
        {
          id: account.id,
          username: account.username,
          ig_business_account_id: account.ig_business_account_id,
          display_name: account.display_name,
          profile_picture_url: account.profile_picture_url,
          connection_status: account.connection_status,
          token_expires_at: account.token_expires_at,
          account_group_id: account.account_group_id,
          position: account.position,
          content_folder_name: account.content_folder_name,
          last_folder_scan_at: account.last_folder_scan_at,
          post_count: account.posts.count
        }
      end

      def serialize_group_with_accounts(group)
        {
          id: group.id,
          name: group.name,
          color: group.color,
          position: group.position,
          accounts: group.instagram_accounts.map { |a| serialize_account(a) }
        }
      end
    end
  end
end
