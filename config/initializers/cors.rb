Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(
      *[
        "localhost:5173",
        "127.0.0.1:5173",
        ENV["APP_HOST"]
      ].compact
    )

    resource "/api/*",
      headers: :any,
      methods: %i[get post put patch delete options head]

    resource "/rails/active_storage/*",
      headers: :any,
      methods: %i[get options head]
  end
end
