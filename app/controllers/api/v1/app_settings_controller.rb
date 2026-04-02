module Api
  module V1
    class AppSettingsController < BaseController
      def show
        setting = AppSetting.instance
        timezones = ActiveSupport::TimeZone.all.map { |tz| { name: tz.name, display: tz.to_s } }

        render json: {
          setting: serialize_setting(setting),
          timezones: timezones
        }
      end

      def update
        setting = AppSetting.instance

        if setting.update(setting_params)
          render json: { message: "Settings updated successfully.", setting: serialize_setting(setting) }
        else
          render json: { error: setting.errors.full_messages.join(", ") }, status: :unprocessable_entity
        end
      end

      private

      def setting_params
        params.require(:app_setting).permit(:timezone, :auto_publish_enabled, :content_base_path)
      end

      def serialize_setting(setting)
        {
          timezone: setting.timezone,
          auto_publish_enabled: setting.auto_publish_enabled,
          content_base_path: setting.content_base_path
        }
      end
    end
  end
end
