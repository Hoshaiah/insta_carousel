require "sidekiq/web"
require "sidekiq-scheduler/web"

Rails.application.routes.draw do
  mount Sidekiq::Web => "/sidekiq"

  # === API ===
  namespace :api do
    namespace :v1 do
      resources :instagram_accounts, only: %i[index create update destroy] do
        member do
          post :disconnect
        end
        collection do
          get :oauth_url
          post :connect
        end
      end

      resources :account_groups, only: %i[index create update destroy]

      resources :posts, only: %i[index show create update destroy] do
        member do
          post :schedule
          post :unschedule
          post :publish_now
        end
        resources :slides, only: %i[create update destroy] do
          collection do
            patch :reorder
          end
        end
      end

      get "calendar", to: "calendar#index"
      get "grid/:account_id", to: "grid#show"
      get "analytics", to: "analytics#index"
      get "analytics/:id", to: "analytics#show"

      resource :app_settings, only: %i[show update]
    end
  end

  # === OAuth callbacks ===
  get "auth/facebook/callback", to: "oauth#facebook_callback"

  # === Health check ===
  get "up" => "rails/health#show", as: :rails_health_check

  # === SPA catch-all (must be last) ===
  get "*path", to: "spa#index",
    constraints: ->(req) {
      !req.path.start_with?("/api", "/sidekiq", "/auth", "/rails", "/up") &&
        !req.xhr? &&
        req.format.html?
    }
end
