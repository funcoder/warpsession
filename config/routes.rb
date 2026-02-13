Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  root "sessions#new"

  resources :sessions, only: [:create] do
    member do
      patch :complete
      patch :abort
    end
  end

  get "galaxy", to: "sessions#index"
end
