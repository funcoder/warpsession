class SessionsController < ApplicationController
  def new
  end

  def create
    session_record = Session.new(
      started_at: Time.current,
      duration_minutes: params[:duration_minutes].to_i,
      seed: SecureRandom.hex(8)
    )

    if session_record.save
      redirect_to root_path(session_id: session_record.id)
    else
      redirect_to root_path, alert: "Could not start session."
    end
  end

  def complete
    session_record = Session.find(params[:id])

    return head :unprocessable_entity unless session_record.in_progress?

    planet = PlanetGenerator.call(session_record.seed)

    session_record.update!(
      status: "completed",
      ended_at: Time.current,
      planet_name: planet[:planet_name],
      planet_type: planet[:planet_type],
      planet_description: planet[:planet_description]
    )

    render partial: "sessions/planet_reveal", locals: { session_record: session_record }
  end

  def abort
    session_record = Session.find(params[:id])

    return head :unprocessable_entity unless session_record.in_progress?

    session_record.update!(status: "aborted", ended_at: Time.current)

    redirect_to root_path
  end

  def index
    @sessions = Session.completed.recent_first
  end
end
