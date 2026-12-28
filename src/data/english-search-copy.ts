type SearchCopy = { title?: string; description: string };

export const categorySearchCopy: Partial<Record<string, SearchCopy>> = {
  'fuel-tankers-and-storage': {
    title: 'Fuel Tanker Trailers & Fuel Storage Tanks',
    description:
      'Compare fuel tanker trailers and single-wall and double-wall fuel storage tanks for bulk fuel transport and on-site storage.',
  },
  'cement-bulker': {
    title: 'Bulk Cement Tanker Trailers and Cement Bulkers',
    description:
      'Compare V-type and W-type cement bulker trailers by tank volume, hopper layout and silo connections. Request a quote for pneumatic unloading.',
  },
  'lpg-catalog': {
    title: 'LPG Tanks, Tanker Trailers, Bobtails and Filling Skids',
    description:
      'Compare LPG storage tanks, tanker trailers, bobtails, dispenser skids, cylinder-filling scales and vaporisers by application.',
  },
  compressors: {
    title: 'Cement Bulker Air Compressors, Electric and Diesel',
    description:
      'Compare electric and diesel BNB 72 and BNB 102 compressors for cement bulker unloading. Check airflow, working pressure and mounting dimensions.',
  },
  mixers: {
    title: 'Concrete Truck Mixers and Transit Mixers',
    description:
      'Compare wet-system, lightweight, standard, semi-trailer, tunnel and custom concrete mixers. Review drum capacity, chassis compatibility and discharge layouts.',
  },
  silos: {
    title: 'Cement Storage Silos from 25 to 3,000 Tonnes',
    description:
      'Compare seven cement silo capacity groups from 25 to 3,000 tonnes. Review usable storage, filling and discharge equipment, and site installation requirements.',
  },
};

export const productSearchCopy: Partial<Record<string, SearchCopy>> = {
  'v-type-silobas': {
    title: 'V-Type Cement Bulker Trailer',
    description:
      'Request a quote for a V-type cement bulker trailer. Specify payload, pneumatic discharge and receiving-silo connections.',
  },
  'w-type-silobas': {
    title: 'W-Type Bulk Cement Tanker Trailer',
    description:
      'Compare W-type cement tanker configurations from 31 to 60 m³, with one to five discharge hoppers. Review shell materials, axle loads and outlet arrangements.',
  },
  'bnb-72-e': {
    title: 'BNB 72-E Electric Cement Bulker Compressor',
    description:
      'The BNB 72-E is an 18.5 kW electric compressor for pneumatic cement unloading. Review working pressure, airflow and site power requirements.',
  },
  'bnb-72-d': {
    title: 'BNB 72-D Diesel Cement Bulker Compressor',
    description:
      'Compare the BNB 72-D diesel compressor for pneumatic cement unloading without site power. Check working pressure, installed weight and skid dimensions.',
  },
  'bnb-102-electric': {
    title: 'BNB 102-E Electric Cement Bulker Compressor',
    description:
      'Compare the BNB 102-E electric compressor for pneumatic cement unloading. Review the 22 kW motor, published airflow and site electrical requirements.',
  },
  'bnb-102-diesel': {
    title: 'BNB 102-D Diesel Cement Bulker Compressor',
    description:
      'Compare the BNB 102-D diesel compressor for cement unloading. Review its published airflow, working pressure and installation requirements.',
  },
  'lpg-semi-trailer': {
    title: 'LPG Tanker Semi-Trailer',
    description:
      'Review 42–60 m³ LPG tanker semi-trailer configurations for bulk deliveries. Specify tractor compatibility, permitted payload and transfer equipment for the destination.',
  },
  'lpg-bobtail': {
    title: 'LPG Bobtail Tank Truck',
    description:
      'Compare 7–34 m³ LPG bobtail tank options for rigid trucks. Review the chassis, pump drive, depot transfer and metered customer delivery options.',
  },
  'lpg-dispenser-skid-system': {
    title: 'LPG Dispenser Skid for Metered Filling',
    description:
      'Review an LPG dispenser skid for vehicle refuelling or metered cylinder filling. Specify the supply tank, dispenser positions, nozzle type and flow requirement.',
  },
  'lpg-scale-skid-system': {
    title: 'LPG Cylinder Filling Skid with Scale',
    description:
      'Review an LPG cylinder filling skid that fills to a target net weight. Specify the cylinder range, valve types, weighing system and required cylinders per hour.',
  },
  'lpg-bulk-storage-tank': {
    title: 'Bulk LPG Storage Tanks, 10–200 m³',
    description:
      'Compare 10–200 m³ bulk LPG storage tank options, including above-ground and buried configurations. Review vessel orientation, usable inventory and connections.',
  },
  'lpg-domestic-tank': {
    title: 'Domestic LPG Storage Tanks, 1–10 m³',
    description:
      'Review 1–10 m³ domestic LPG storage tank options for residential and smaller commercial sites. Compare installation arrangements, refill access and vapour demand.',
  },
  'lpg-vaporiser': {
    title: 'Vertical LPG Vaporiser',
    description:
      'Specify a vertical LPG vaporiser by vapour demand in kg/h, downstream pressure and available heat source. Review the vessel size separately.',
  },
  'fuel-tanker-trailer': {
    title: 'Fuel Tanker Semi-Trailer for Bulk Road Transport',
    description:
      'Specify a fuel tanker trailer for bulk road deliveries. Compare compartment volumes, payload, loading and discharge connections, and tractor compatibility.',
  },
  'single-wall-fuel-storage-tank': {
    title: 'Single-Wall Fuel Storage Tank',
    description:
      'Compare single-wall steel fuel storage tanks by usable volume, site layout, dispensing options and the scope of separate site containment.',
  },
  'double-wall-fuel-storage-tank': {
    title: 'Double-Wall Fuel Storage Tank',
    description:
      'Compare double-wall steel fuel storage tanks by usable volume, site layout and dispensing options. Specify interwall monitoring and the alarm interface.',
  },
  'wet-system': {
    title: 'Wet-System Concrete Transit Mixer',
    description:
      'Review wet-system transit mixers for ready-mixed concrete. Compare rated concrete filling with geometric drum volume, and confirm chassis and chute requirements.',
  },
  lightweight: {
    title: 'Lightweight Concrete Truck Mixer',
    description:
      'Compare a lightweight concrete mixer at your target nominal fill. Check installed mixer weight, complete truck tare and permitted axle loads.',
  },
  'standard-concrete-mixer': {
    title: 'Standard Concrete Truck Mixer',
    description:
      'Specify a standard concrete truck mixer for repeat fleet orders. Confirm drum capacity, mounting geometry, hydraulic drive and discharge equipment for the selected chassis.',
  },
  'semi-trailer-mixer': {
    title: 'Semi-Trailer Concrete Mixer',
    description:
      'Compare semi-trailer concrete mixer configurations by nominal drum capacity, complete trailer tare, kingpin load and drive connections for the tractor.',
  },
  'tunnel-mixer': {
    title: 'Low-Profile Tunnel Concrete Mixer',
    description:
      'Review a low-profile concrete mixer for tunnels and restricted sites. Check overall travel height, hopper loading height and discharge clearance for the completed vehicle.',
  },
  'custom-mixer': {
    title: 'Custom Concrete Mixer Equipment',
    description:
      'Specify custom concrete mixer equipment around the required batch size, chassis or support frame, available drive, loading height and discharge reach.',
  },
  'silos-25-30-50': {
    description:
      'Compare 25, 30 and 50 tonne cement storage silo groups. Check usable inventory, available site space, filling connections and discharge clearance.',
  },
  'silos-75-100-125': {
    description:
      'Compare 75, 100 and 125 tonne cement silos by delivery size, reserve stock, usable capacity, footprint and discharge clearance.',
  },
  'silos-150-200-250': {
    description:
      'Compare 150, 200 and 250 tonne cement silo capacity options. Plan storage by cement grade and check the vessel layout and plant feed connections.',
  },
  'silos-300-500': {
    description:
      'Compare 300 and 500 tonne cement silo options against usable storage, receiving schedule, discharge rate and the plant connection.',
  },
  'silos-500-1000': {
    description:
      'Review the 1,000 tonne cement silo group. Plan usable storage, vessel delivery and erection, foundation interfaces and plant connections.',
  },
  'silos-1000-2000': {
    description:
      'Compare the 2,000 tonne cement silo group with a multi-vessel layout. Review stock separation, simultaneous transfer and installation requirements.',
  },
  'silos-2000-2500-3000': {
    description:
      'Compare 2,500 and 3,000 tonne cement silo options by inventory per vessel, plant feed rate, erection sequence and project phase.',
  },
};

export const guideSearchTitles: Partial<Record<string, string>> = {
  'guide-cement-bulker-enquiry': 'Cement Bulker Buying Guide and Quote Checklist',
  'guide-cement-bulker-types': 'V-Type or W-Type Cement Bulker: How to Choose',
  'guide-cement-bulker-unloading': 'Cement Bulker Unloading and Compressor Selection',
  'guide-cement-silo-capacity': 'Cement Silo Capacity and Sizing Guide',
};
