class AccountGroup < ApplicationRecord
  has_many :instagram_accounts, dependent: :nullify

  validates :name, presence: true

  default_scope { order(:position) }
end
