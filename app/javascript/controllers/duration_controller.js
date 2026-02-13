import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["option", "display", "input"]

  connect() {
    this.selectByValue(50)
  }

  select(event) {
    const value = parseInt(event.currentTarget.dataset.value)
    this.selectByValue(value)
  }

  selectByValue(value) {
    this.displayTarget.textContent = value
    this.inputTarget.value = value

    this.optionTargets.forEach((btn) => {
      const isSelected = parseInt(btn.dataset.value) === value
      btn.classList.toggle("bg-accent/20", isSelected)
      btn.classList.toggle("text-accent", isSelected)
      btn.classList.toggle("border-accent", isSelected)
      btn.classList.toggle("text-gray-400", !isSelected)
    })
  }
}
