module Instagram
  class OauthService
    BASE_URL = "https://graph.facebook.com/v21.0"

    def authorization_url(redirect_uri:)
      params = {
        client_id: ENV["FACEBOOK_APP_ID"],
        redirect_uri: redirect_uri,
        scope: "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement,business_management",
        response_type: "code"
      }
      "https://www.facebook.com/v21.0/dialog/oauth?#{params.to_query}"
    end

    def exchange_code(code, redirect_uri:)
      # Exchange code for short-lived token
      response = HTTParty.get("#{BASE_URL}/oauth/access_token", query: {
        client_id: ENV["FACEBOOK_APP_ID"],
        client_secret: ENV["FACEBOOK_APP_SECRET"],
        redirect_uri: redirect_uri,
        code: code
      })
      parsed = handle_response(response)
      short_token = parsed["access_token"]

      # Exchange short-lived for long-lived token
      response = HTTParty.get("#{BASE_URL}/oauth/access_token", query: {
        grant_type: "fb_exchange_token",
        client_id: ENV["FACEBOOK_APP_ID"],
        client_secret: ENV["FACEBOOK_APP_SECRET"],
        fb_exchange_token: short_token
      })
      handle_response(response)
    end

    def discover_accounts(access_token)
      accounts = []

      # Try 1: Standard /me/accounts
      response = HTTParty.get("#{BASE_URL}/me/accounts", query: {
        fields: "id,name,access_token,instagram_business_account{id,username,profile_picture_url,name}",
        access_token: access_token
      })
      parsed = handle_response(response)
      collect_ig_accounts(parsed["data"] || [], accounts)

      # Try 2: If /me/accounts is empty, try via Business API
      if accounts.empty?
        biz_response = HTTParty.get("#{BASE_URL}/me/businesses", query: {
          fields: "id,name",
          access_token: access_token
        })
        biz_parsed = biz_response.parsed_response

        if biz_parsed.is_a?(Hash) && biz_parsed["data"]
          biz_parsed["data"].each do |biz|
            pages_response = HTTParty.get("#{BASE_URL}/#{biz['id']}/owned_pages", query: {
              fields: "id,name,access_token,instagram_business_account{id,username,profile_picture_url,name}",
              access_token: access_token
            })
            pages_parsed = pages_response.parsed_response

            if pages_parsed.is_a?(Hash) && pages_parsed["data"]
              collect_ig_accounts(pages_parsed["data"], accounts)
            end
          end
        end
      end

      # Get the FB user ID
      user_response = HTTParty.get("#{BASE_URL}/me", query: { access_token: access_token })
      user_data = handle_response(user_response)

      { accounts: accounts, fb_user_id: user_data["id"] }
    end

    private

    def collect_ig_accounts(pages, accounts)
      pages.each do |page|
        ig = page.dig("instagram_business_account")
        next unless ig

        accounts << {
          ig_business_account_id: ig["id"],
          username: ig["username"],
          profile_picture_url: ig["profile_picture_url"],
          display_name: ig["name"],
          fb_page_id: page["id"],
          fb_page_access_token: page["access_token"]
        }
      end
    end

    def handle_response(response)
      parsed = response.parsed_response
      if parsed.is_a?(Hash) && parsed["error"]
        raise Client::ApiError, parsed["error"]["message"]
      end
      parsed
    end
  end
end
