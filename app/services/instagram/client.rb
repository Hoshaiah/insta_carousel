module Instagram
  class Client
    BASE_URL = "https://graph.facebook.com/v21.0"

    def initialize(instagram_account)
      @account = instagram_account
      @account_id = instagram_account.ig_business_account_id
      @access_token = instagram_account.fb_access_token
    end

    def create_image_container(image_url)
      response = HTTParty.post(
        "#{BASE_URL}/#{@account_id}/media",
        body: {
          image_url: image_url,
          media_type: "IMAGE",
          is_carousel_item: true,
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    def create_carousel_container(children_ids:, caption:)
      response = HTTParty.post(
        "#{BASE_URL}/#{@account_id}/media",
        body: {
          media_type: "CAROUSEL",
          children: children_ids.join(","),
          caption: caption,
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    def publish(creation_id)
      response = HTTParty.post(
        "#{BASE_URL}/#{@account_id}/media_publish",
        body: {
          creation_id: creation_id,
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    def check_container_status(container_id)
      response = HTTParty.get(
        "#{BASE_URL}/#{container_id}",
        query: {
          fields: "status_code,status",
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    def refresh_long_lived_token
      response = HTTParty.get(
        "#{BASE_URL}/oauth/access_token",
        query: {
          grant_type: "fb_exchange_token",
          client_id: ENV["FACEBOOK_APP_ID"],
          client_secret: ENV["FACEBOOK_APP_SECRET"],
          fb_exchange_token: @access_token
        }
      )
      handle_response(response)
    end

    def get_media_insights(media_id)
      response = HTTParty.get(
        "#{BASE_URL}/#{media_id}/insights",
        query: {
          metric: "impressions,reach,likes,comments,saved,shares",
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    def get_user_media(limit: 25)
      response = HTTParty.get(
        "#{BASE_URL}/#{@account_id}/media",
        query: {
          fields: "id,media_type,media_url,thumbnail_url,timestamp,caption,permalink",
          limit: limit,
          access_token: @access_token
        }
      )
      handle_response(response)
    end

    private

    def handle_response(response)
      parsed = response.parsed_response
      if parsed.is_a?(Hash) && parsed["error"]
        raise ApiError, parsed["error"]["message"]
      end
      parsed
    end

    class ApiError < StandardError; end
  end
end
