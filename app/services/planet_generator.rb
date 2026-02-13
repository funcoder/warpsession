class PlanetGenerator
  TYPES = [
    "Ice", "Desert", "Ocean", "Jungle", "City-World",
    "Gas Giant", "Lava", "Ringed", "Binary-Star Orbit"
  ].freeze

  SYLLABLES = %w[
    ar ba cor del en fa gri ha ix jan kel lu
    mar nox ori pax qua ren sol tyr ul vex
    wyn xar yol zan dra fey gol hix iro jun
    kri lon mev nua ova pel
  ].freeze

  DESCRIPTIONS = [
    "A %{type} world where %{feature}. %{atmosphere}",
    "Long-range sensors detect %{feature}. %{atmosphere}",
    "This %{type} planet sits at the edge of charted space. %{atmosphere}",
    "Orbital scans reveal %{feature}. %{atmosphere}",
    "A solitary %{type} world drifting through the void. %{atmosphere}",
    "Surface readings indicate %{feature}. %{atmosphere}",
    "Once a waypoint for deep-space haulers, this %{type} planet %{detail}. %{atmosphere}",
    "A %{type} world wrapped in silence. %{atmosphere}",
    "Navigational archives flag this %{type} planet as %{reputation}. %{atmosphere}",
    "Faint energy signatures pulse beneath %{feature}. %{atmosphere}",
    "A remote %{type} world that %{detail}. %{atmosphere}",
    "Cartographers named it centuries ago, but few have visited this %{type} planet. %{atmosphere}",
    "Sensor sweeps show %{feature}. %{atmosphere}",
    "This %{type} world hums with a frequency just below hearing. %{atmosphere}",
    "A %{type} planet orbiting a dying star. %{atmosphere}",
    "Deep-field imaging reveals %{feature}. %{atmosphere}",
    "A forgotten %{type} world at the rim of the spiral arm. %{atmosphere}",
    "Probe telemetry confirms %{feature}. %{atmosphere}",
    "This ancient %{type} planet predates most stellar maps. %{atmosphere}",
    "A small %{type} world with an outsized gravitational pull. %{atmosphere}"
  ].freeze

  FEATURES = {
    "Ice" => [
      "crystalline glaciers stretching horizon to horizon",
      "subsurface oceans beneath kilometers of frost",
      "aurora storms that paint the ice fields violet",
      "frozen mountain ranges taller than anything on record"
    ],
    "Desert" => [
      "vast dune seas shifting in electromagnetic winds",
      "ancient riverbeds carved into sun-baked stone",
      "sandstorms that rage for decades without pause",
      "mineral deposits glowing faintly at dusk"
    ],
    "Ocean" => [
      "a single unbroken ocean covering the entire surface",
      "bioluminescent currents visible from orbit",
      "tidal patterns driven by three small moons",
      "deep-sea thermal vents powering massive ecosystems"
    ],
    "Jungle" => [
      "a dense canopy so thick it blocks all starlight",
      "root networks spanning entire continents",
      "flora emitting low-frequency vibrations at dawn",
      "spore clouds drifting between towering megaflora"
    ],
    "City-World" => [
      "sprawling megastructures covering every landmass",
      "layered transit networks visible from high orbit",
      "abandoned infrastructure from a long-gone civilization",
      "power grids still running on automated cycles"
    ],
    "Gas Giant" => [
      "storm bands wider than most terrestrial planets",
      "a ring of captured debris orbiting the equator",
      "atmospheric layers rich in exotic compounds",
      "a persistent cyclone at the northern pole"
    ],
    "Lava" => [
      "rivers of molten rock crisscrossing the surface",
      "volcanic plumes breaching the upper atmosphere",
      "tectonic instability on a planetary scale",
      "obsidian plains cooling into jagged formations"
    ],
    "Ringed" => [
      "a spectacular ring system of ice and silicate",
      "rings casting geometric shadows across the surface",
      "micro-moons embedded within the ring structure",
      "ring particles refracting starlight into prismatic bands"
    ],
    "Binary-Star Orbit" => [
      "twin shadows sweeping across the terrain in shifting patterns",
      "a sky that never fully darkens",
      "extreme thermal cycles between the twin transits",
      "gravitational resonance creating unusual geological formations"
    ]
  }.freeze

  ATMOSPHERES = [
    "Atmosphere: thin but breathable.",
    "Atmosphere: dense and laced with particulates.",
    "No atmosphere detected.",
    "Atmosphere: nitrogen-rich with trace unknowns.",
    "Atmosphere: surprisingly Earth-like.",
    "Atmospheric composition: pending full analysis.",
    "Atmosphere: corrosive. EVA not recommended.",
    "Atmosphere: stable. Landing zones identified.",
    "Upper atmosphere: charged with static interference.",
    "Atmosphere: faint. Pressure suits advised."
  ].freeze

  REPUTATIONS = [
    "uncharted", "a navigation hazard", "a refueling candidate",
    "of scientific interest", "strategically insignificant",
    "a potential colony site", "a dead end"
  ].freeze

  DETAILS = [
    "has been silent for millennia",
    "shows signs of ancient terraforming",
    "emits periodic low-band radio bursts",
    "reflects more light than its size suggests",
    "wobbles slightly on its axis",
    "has an unusually strong magnetic field",
    "appears to be tidally locked"
  ].freeze

  def self.call(seed)
    new(seed).generate
  end

  def initialize(seed)
    @rng = Random.new(seed.to_s.bytes.reduce(0, :+))
  end

  def generate
    type = pick(TYPES)
    {
      planet_name: generate_name,
      planet_type: type,
      planet_description: generate_description(type)
    }
  end

  private

  def generate_name
    syllable_count = pick([2, 2, 2, 3, 3, 4])
    name = Array.new(syllable_count) { pick(SYLLABLES) }.join
    name.capitalize
  end

  def generate_description(type)
    template = pick(DESCRIPTIONS)
    template % {
      type: type.downcase,
      feature: pick(FEATURES[type]),
      atmosphere: pick(ATMOSPHERES),
      reputation: pick(REPUTATIONS),
      detail: pick(DETAILS)
    }
  end

  def pick(array)
    array[@rng.rand(array.length)]
  end
end
