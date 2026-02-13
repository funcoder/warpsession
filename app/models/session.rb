class Session < ApplicationRecord
  STATUSES = %w[in_progress completed aborted].freeze
  DURATIONS = [25, 50, 75, 90].freeze

  validates :started_at, presence: true
  validates :duration_minutes, presence: true, inclusion: { in: DURATIONS }
  validates :status, presence: true, inclusion: { in: STATUSES }
  validates :seed, presence: true

  scope :completed, -> { where(status: "completed") }
  scope :recent_first, -> { order(created_at: :desc) }

  def completed? = status == "completed"
  def aborted? = status == "aborted"
  def in_progress? = status == "in_progress"
end
