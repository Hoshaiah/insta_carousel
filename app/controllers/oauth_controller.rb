class OauthController < ApplicationController
  def facebook_callback
    frontend_host = ENV.fetch("FRONTEND_HOST", "http://localhost:5173")

    if params[:error]
      redirect_to "#{frontend_host}/connect?oauth_error=#{CGI.escape(params[:error])}", allow_other_host: true
      return
    end

    # Redirect to frontend connect page with the code for the React app to handle
    redirect_to "#{frontend_host}/connect?code=#{params[:code]}", allow_other_host: true
  end
end
