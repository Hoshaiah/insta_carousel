module Api
  module V1
    class AccountGroupsController < BaseController
      before_action :set_group, only: %i[update destroy]

      def index
        groups = AccountGroup.all
        render json: { groups: groups.map { |g| serialize_group(g) } }
      end

      def create
        group = AccountGroup.create!(group_params)
        render json: { group: serialize_group(group) }, status: :created
      end

      def update
        @group.update!(group_params)
        render json: { group: serialize_group(@group) }
      end

      def destroy
        @group.destroy!
        head :no_content
      end

      private

      def set_group
        @group = AccountGroup.find(params[:id])
      end

      def group_params
        params.require(:account_group).permit(:name, :color, :position)
      end

      def serialize_group(group)
        {
          id: group.id,
          name: group.name,
          color: group.color,
          position: group.position
        }
      end
    end
  end
end
