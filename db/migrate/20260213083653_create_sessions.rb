class CreateSessions < ActiveRecord::Migration[8.1]
  def change
    create_table :sessions do |t|
      t.datetime :started_at, null: false
      t.datetime :ended_at
      t.integer :duration_minutes, null: false
      t.string :status, null: false, default: "in_progress"
      t.string :planet_name
      t.string :planet_type
      t.text :planet_description
      t.string :seed, null: false

      t.timestamps
    end
  end
end
