import type { Machine } from '../lib/types';

interface TechnicalDetails {
  intro?: string;
  overview?: string;
  details: [topic: string, explanation: string][];
}

// Research and applicability notes are recorded in docs/CATALOGUE-TECHNICAL-RESEARCH.md.
function airflow(catalogueFlow: string): TechnicalDetails['details'][number] {
  return [
    'Airflow at working pressure',
    `The catalogue gives ${catalogueFlow} with no measurement conditions. For sizing, use delivered airflow at your required pressure. Share the hose length, lift to the receiving silo and unloads per shift.`,
  ];
}

const electricSupply: TechnicalDetails['details'][number] = [
  'Electrical supply',
  'Send the voltage, phase and frequency at the unloading point, plus any limits on motor starting. The motor nameplate and wiring documents show the supply, starting arrangement and duty for the unit offered.',
];

const dieselInstallation: TechnicalDetails['details'][number] = [
  'Engine package',
  'Check engine make, model, rated power and fuel use at load together. Use the mounting drawing to place the fuel and exhaust equipment and leave room for routine engine service.',
];

const fuelStorageDetails: TechnicalDetails['details'] = [
  [
    'Usable capacity and site fit',
    'Use one drawing to check usable volume, overall dimensions, empty weight and supports. Compare it with the installation space and delivery access.',
  ],
  [
    'Connections and dispensing',
    'Identify the stored fuel and any existing pipework. Ask the quote to show the connections, level and overfill equipment, venting provisions and any dispenser, meter, hose or nozzle in the supply.',
  ],
  [
    'Design documentation',
    'State the tank orientation and whether the tank will be above ground or buried. EN 12285 has separate parts for different tank designs and installations. Request the applicable part and edition for the tank offered, together with its material and test documents.',
  ],
];

const detailsByProduct: Record<string, TechnicalDetails | undefined> = {
  'fuel-tanker-trailer': {
    intro:
      'Road tanker trailer for bulk fuel transport, with compartments and transfer equipment specified for the route.',
    overview:
      'Start with the fuels, delivery quantities and loading terminal. Size each compartment for the loads you actually carry, then check the usable payload with the intended tractor. Match the discharge equipment to the connections at each delivery point.',
    details: [
      [
        'Payload and compartments',
        'Set the delivery volume for each compartment, then compare the resulting load with the permitted payload and axle loads for the complete tractor and trailer.',
      ],
      [
        'Loading and discharge',
        'Use the terminal and delivery connections to specify the outlets, valves, pump and metering equipment that go on the trailer.',
      ],
      [
        'Chassis and documents',
        'Confirm the coupling, overall dimensions and transport documents for the trailer, fuels and destination country. Request the tank drawing if thickness matters to your specification. The published 4 mm entry leaves the component unspecified.',
      ],
    ],
  },
  'single-wall-fuel-storage-tank': {
    intro:
      'Single-wall fuel storage for sites that provide any required secondary containment separately.',
    overview:
      'Size the tank for the usable fuel you need between deliveries. The site layout determines the available footprint, delivery access and the route to the dispensing point. Use that layout to define the separate containment and decide which equipment goes on the tank.',
    details: [
      [
        'Site containment',
        'Show the tank, dispenser and secondary containment on the site layout. The quote can then identify which equipment comes with the tank and which containment works belong to the site installation.',
      ],
      ...fuelStorageDetails,
    ],
  },
  'double-wall-fuel-storage-tank': {
    intro: 'Fuel storage with a second tank wall for projects that specify interwall monitoring.',
    overview:
      'Start with usable fuel inventory and the installation location. Then specify how the space between the walls will be monitored and where an alarm must report. Those decisions determine the monitoring equipment and the connections to include in the quote.',
    details: [
      [
        'Interwall monitoring',
        'Specify where a leak alarm must report. Use the quote to identify the monitoring method, detector, alarm connections and tests included with the tank. The site designer uses that scope to check the complete installation.',
      ],
      ...fuelStorageDetails,
    ],
  },
  'v-type-silobas': {
    intro: 'V-type cement bulker for pneumatic unloading into a receiving silo.',
    overview:
      'Size the V-type around the cement density and permitted payload for your tractor and routes. Choose an outlet position that fits the truck parking bay, hose run and receiving-silo connection. Confirm the final configuration on the quote drawing.',
    details: [
      [
        'Size the vessel',
        'Compare geometric volume using your cement bulk density and the legal payload for your tractor and route. Use the quote drawing to check tare and axle-load distribution.',
      ],
      [
        'Match the receiving point',
        'Share the receiving-silo coupling, hose length and elevation from the truck position so the quote can identify the outlet routing, terminal coupling and any adaptor.',
      ],
      [
        'Specify the compressor package',
        'Tell us whether you unload with site air or need the compressor, mount, hose and fittings included with the trailer.',
      ],
    ],
  },
  'w-type-silobas': {
    intro:
      'Pneumatic bulk trailer for projects that need a particular hopper layout or discharge position.',
    overview:
      'Start with how the trailer will load and where the receiving silo connects. Published examples span 31–60 m³ and one to five hoppers. Compare discharge layouts first, then check the tare and payload with your tractor on your routes.',
    details: [
      [
        'Hoppers and pipework',
        'Use the arrangement drawing to trace each hopper through its isolation valve to the outlet. Identify whether the quoted trailer has a shared outlet or separate outlets.',
      ],
      [
        'Access and payload',
        'Match the loading-hatch positions to the plant and compare the trailer tare and permitted axle loads across shell options before choosing a tank volume.',
      ],
    ],
  },
  'bnb-72-e': {
    intro:
      'Electric-drive compressor for pneumatic cement unloading, with an 18.5 kW motor and a 2 bar working pressure.',
    overview:
      'Choose the BNB 72-E when the unloading point has suitable electrical power. The standard package weighs 520 kg. Match the motor to the site supply and size the air delivery for your hose run and unloads per shift.',
    details: [
      [
        'Airflow at working pressure',
        'Size the compressor by the airflow it delivers through your hose run at the required working pressure. The 7,200 L/min catalogue figure comes without measurement conditions. The 3 bar figure applies to pressure testing.',
      ],
      electricSupply,
      [
        'Installation space and mounting',
        'Allow for the 1,500 × 1,000 × 1,000 mm package and space to service it. The mounting drawing shows a 1,200 × 440 mm skid, 1,010 × 400 mm mounting centres and a 90 mm offset to the first hole from the rail end shown. Use the supplied drawing before drilling or setting anchors.',
      ],
    ],
  },
  'bnb-72-d': {
    intro:
      'Diesel-driven compressor for pneumatic cement unloading where mains power is unavailable.',
    overview:
      'The BNB 72-D works at 2 bar and weighs 740 kg in its standard configuration. Start with the air your receiving line needs, then check that the installation has room for the skid and routine engine service.',
    details: [airflow('7,200 L/min'), dieselInstallation],
  },
  'bnb-102-electric': {
    intro:
      '22 kW electric compressor for cement unloading, with a higher catalogue airflow figure than the BNB 72-E.',
    overview:
      'The BNB 102-E has a 2 bar working pressure and a higher catalogue airflow figure than the BNB 72-E. Use delivered airflow through your transfer line to decide whether the larger model is needed. Include the 22 kW motor in the site electrical review.',
    details: [airflow('10,200 L/min'), electricSupply],
  },
  'bnb-102-diesel': {
    intro:
      'Diesel-driven cement unloading compressor with a higher catalogue airflow figure than the BNB 72-D.',
    overview:
      'The BNB 102-D works at 2 bar. Compare it with the BNB 72-D when more air is needed at a receiving point without suitable electrical power. Both catalogue packages weigh 740 kg, but their skid widths and mounting centres differ.',
    details: [
      airflow('10,200 L/min'),
      dieselInstallation,
      [
        'Skid fit',
        'Use the 1,500 × 540 mm skid and 1,010 × 505 mm mounting centres to check an existing frame. Review service access around the full 2,000 × 1,000 × 1,000 mm package.',
      ],
    ],
  },
  'wet-system': {
    intro: 'Truck mixer for carrying wet-batched concrete from the plant to the pour.',
    overview:
      'Size the mixer by concrete delivered per trip. Use the plant loading height and pour-site chute reach to set the vehicle layout, then check that the chassis can carry the chosen fill with the wash-water and drive equipment fitted.',
    details: [
      [
        'Nominal filling and drum volume',
        'Nominal filling is the rated concrete load by volume. Geometric volume is the full internal drum volume. A published wet-system range pairs 6, 8, 9 and 10 m³ nominal fills with drum volumes of 14.2, 14.6, 15.8 and 16.9 m³ respectively.',
      ],
      [
        'Water and drive equipment',
        'Define the wash-water tank, drive, hydraulics and chute reach as separate items in the quote. Drum water-line volume is a separate drum measurement.',
      ],
    ],
  },
  lightweight: {
    intro:
      'Concrete mixer for weight-sensitive fleets that need to make the most of their permitted payload.',
    overview:
      'Compare standard and lightweight builds at the same nominal concrete fill. Use completed vehicle tare and axle loads, including the subframe, drive, water and chute equipment, to see how much payload the lighter assembly frees up on your chassis.',
    details: [
      [
        'Assembly weight',
        'Compare assemblies with the same subframe, drive and discharge equipment. One published 9 m³ platform gives 3,780 kg for the standard assembly and 3,320 kg for the lightweight assembly.',
      ],
      [
        'Payload and wear',
        'Check the completed vehicle tare and axle-load distribution, and ask for the drum shell and mixing flight grades and thicknesses for the selected build.',
      ],
    ],
  },
  'standard-concrete-mixer': {
    intro:
      'Truck-mounted concrete mixer for fleets that want a repeatable chassis, drive and discharge layout.',
    overview:
      'Set the nominal concrete fill, loading height and chute reach on one vehicle drawing. A common mounting and drive specification gives the fleet a clear basis for comparing repeat orders and planning service parts.',
    details: [
      [
        'Repeatable mounting',
        'Record the subframe fixings, power take-off and hopper and chute positions on the vehicle drawing. Use that drawing as the mounting reference for repeat orders.',
      ],
      [
        'Fleet comparability',
        'Compare mixer assembly weight and completed vehicle tare separately. Record the gearbox, hydraulics and wear parts included in the agreed fleet configuration.',
      ],
    ],
  },
  'semi-trailer-mixer': {
    intro:
      'Concrete mixer on a semi-trailer for fleets that need to separate the mixing unit from the tractor.',
    overview:
      'Check the tractor and mixer together at the target concrete load. Coupling height, kingpin load and axle loads determine vehicle fit. Check turning space and chute access where the combination will actually discharge.',
    details: [
      [
        'Combination weight',
        'At the planned concrete load, review kingpin load and axle loads alongside the mixer and semi-trailer tare. Check the drum assembly weight separately for equipment comparisons.',
      ],
      [
        'Drive and tractor interface',
        'Specify the tractor connections or independent drive, coupling height, and any required clearance for articulation and chute access.',
      ],
    ],
  },
  'tunnel-mixer': {
    intro: 'Concrete mixer configured around the height, width and turning limits of tunnel work.',
    overview:
      'Start with the tightest point on the route and the concrete volume needed per trip. Compare the complete vehicle, including chassis and tyres, against the approach, loading point and pour area with the chute in use.',
    details: [
      [
        'Height and loading access',
        'Request the overall travel height and loading-hopper height separately. Compare both with the site clearance and plant loading point.',
      ],
      [
        'Operating envelope',
        'Use the route drawing to check turns and gradients with the complete mixer. Check chute movement and working clearance at the pour separately.',
      ],
    ],
  },
  'custom-mixer': {
    intro:
      'Project-specific concrete mixer for installations that need a different drum, mount, drive or discharge layout.',
    overview:
      'Send the installation drawing and target concrete fill. Mark the loading point, discharge point and available drive so the mixer can be laid out around the equipment it connects to and the space it needs to operate.',
    details: [
      [
        'Design inputs',
        'Provide the required concrete volume, chassis or support drawing, available drive, loading height and discharge reach. Identify any overhead or side access limits.',
      ],
      [
        'Drawing review',
        'Use the arrangement drawing to sign off finished weight, overall dimensions, mounting points and drive connections before fabrication.',
      ],
    ],
  },
  'lpg-semi-trailer': {
    intro: 'Bulk LPG transport trailer for use with a separate tractor unit.',
    overview:
      'Set the LPG load in kilograms for the intended routes and vehicle combination. Then decide whether transfer equipment travels on the trailer or is available at delivery, and match the receiving connection to that choice.',
    details: [
      [
        'Water capacity and payload',
        'Water capacity gives vessel volume. Work out the permissible LPG load in kilograms from the product, the rules at destination and the tractor–trailer weight limits.',
      ],
      [
        'Transfer equipment and documentation',
        'Specify whether transfer equipment is trailer-mounted or supplied by the site. Identify the receiving connection and request the documentation for the exact transport vessel and market.',
      ],
    ],
  },
  'lpg-bobtail': {
    intro: 'Rigid-truck LPG tank body for bulk transfer or metered deliveries.',
    overview:
      'Choose the chassis first, then define the delivery at each stop. Bulk transfer calls for a pump and the right connection. If each delivery must be recorded, include a meter, register and hose layout in the vehicle specification.',
    details: [
      [
        'Transfer or metered delivery',
        'A pump transfers LPG. A metered delivery system measures the amount delivered. Specify the meter, register and hose arrangement separately wherever deliveries must be recorded.',
      ],
      [
        'Truck integration',
        'Send the chassis and wheelbase, maximum axle loads and available pump drive. Use the vehicle drawing to check tank mounting and axle loads with the truck full.',
      ],
    ],
  },
  'lpg-dispenser-skid-system': {
    intro: 'Choose the dispenser skid when the operator needs to deliver LPG through a meter.',
    overview:
      'Use this skid for vehicle refuelling or a compatible metered cylinder-filling setup. Specify the connections and how many positions need to run together. Choose the scale skid when cylinders are filled to a target net weight.',
    details: [
      [
        'Dispenser duty',
        'Describe each filling position by vehicle or cylinder connection, nozzle or coupling and planned simultaneous use. That gives the number of active hoses the system must support.',
      ],
      [
        'Metering and pump selection',
        'Confirm the required dispensing rate per position and the operating conditions at the dispenser. The quotation should identify the meter/register and whether it supports local metrology requirements.',
      ],
    ],
  },
  'lpg-scale-skid-system': {
    intro: 'Choose the scale skid when each LPG cylinder must reach a target net fill by weight.',
    overview:
      'Size the filling stations around your cylinder mix and target cylinders per hour. Cylinder weights and valve types determine the weighing range and filling heads. Include a separate check-weighing station if your process calls for one.',
    details: [
      [
        'Net fill by mass',
        'The filling target is the mass of LPG added after accounting for the cylinder and attached equipment tare. A separate check-weighing station can verify the finished cylinder.',
      ],
      [
        'Cylinder compatibility and throughput',
        'Send the cylinder sizes, valves, target fill and peak cylinders per hour. Match the filling heads and weighing range to the full cylinder mix.',
      ],
    ],
  },
  'lpg-bulk-storage-tank': {
    intro: 'Stationary LPG storage for sites that need a working reserve between bulk deliveries.',
    overview:
      'Set the usable inventory from consumption and delivery intervals. Use the site drawing to place the vessel, plan tanker access and connect the liquid or vapour equipment. Identify which connections and supports belong in the tank supply.',
    details: [
      [
        'Vessel schedule',
        'Use the vessel schedule to check design pressure and temperature, usable inventory and connections for liquid, vapour, level equipment and relief devices.',
      ],
      [
        'Installation scope',
        'Identify the on-site lifting and inspection access, supports and connections. For buried installations, confirm the corrosion-protection and inspection provisions with the site designer.',
      ],
    ],
  },
  'lpg-domestic-tank': {
    intro:
      'LPG storage for homes and smaller commercial sites, sized around deliveries and peak vapour demand.',
    overview:
      'Share the connected appliances, peak demand and refill schedule. Use the installation layout to check delivery vehicle access and decide how the tank will fit. Cold conditions and low fill levels matter when sizing for natural vaporisation.',
    details: [
      [
        'Usable inventory and vapour demand',
        'Confirm the usable LPG load and peak vapour demand. Natural vapour delivery depends on ambient conditions and the tank fill level as well as tank size.',
      ],
      [
        'Buried installation',
        'Identify the coating, corrosion protection and inspection access supplied with the tank. Use that scope to define the installation work on site.',
      ],
    ],
  },
  'lpg-vaporiser': {
    intro: 'Converts liquid LPG to vapour for equipment that needs a defined gas supply.',
    overview:
      'Select by the continuous vapour output your equipment needs in kg/h and the heat source available on site. The vessel volume describes its size. Output depends on the LPG composition, inlet conditions and required outlet pressure.',
    details: [
      [
        'Vaporisation rating',
        'Compare continuous output in kg/h at the LPG composition, inlet conditions and outlet pressure your equipment requires. Use vessel volume for the installation layout.',
      ],
      [
        'Heat source and connections',
        'Identify the available heat source and ask for its required input duty and connection schedule for the proposed unit. Confirm controls, isolation and scope on the approved equipment drawing.',
      ],
    ],
  },
};

const siloDetails: TechnicalDetails = {
  details: [
    [
      'Usable cement capacity',
      'State the tonnes you need per vessel and across the site. The cement bulk density, usable vessel volume and operating fill limit determine how much stock the silo can hold.',
    ],
    [
      'Filling and discharge package',
      'Lay out the tanker fill connection and the outlet to the plant together. Use the configuration drawing to identify the vent filter, level indication, relief provisions and any valve, aeration or conveyor in the supply.',
    ],
    [
      'Delivery and installation',
      'Use the transport and erection drawings to check site access, crane position and maintenance clearance. Give the foundation designer the support reactions and mounting interface for the offered silo.',
    ],
  ],
};

const siloSelection: Partial<
  Record<
    string,
    {
      intro: string;
      overview: string;
      detail?: TechnicalDetails['details'][number];
    }
  >
> = {
  'silos-25-30-50': {
    intro:
      '25, 30 and 50 tonne cement silos for matching storage to deliveries, daily use and reserve stock.',
    overview:
      'Start with daily cement use and the reserve you want to keep. Choose a capacity that can take the next delivery with that reserve still in the silo, then check tanker access, site height and the plant inlet.',
    detail: [
      'Room for the next delivery',
      'Subtract the stock expected when the tanker arrives from the usable capacity. Compare the remaining space in tonnes with the planned delivery.',
    ],
  },
  'silos-75-100-125': {
    intro:
      '75, 100 and 125 tonne cement silos for sites that need a larger working reserve between deliveries.',
    overview:
      'Size for the inventory on hand when the tanker arrives plus the planned delivery. Compare the assembled height and outlet position of each option against the space available and the equipment it will feed.',
    detail: [
      'Delivery capacity',
      'Give the typical delivery mass and the inventory expected when the tanker arrives. Use those figures to check usable headroom before choosing a capacity.',
    ],
  },
  'silos-150-200-250': {
    intro: '150, 200 and 250 tonne cement silos for planning stock by grade and plant line.',
    overview:
      'Set the working inventory for each cement grade before allocating capacity. Lay out the vessels and transfer points around the lines each grade feeds, then compare the space and access required for each arrangement.',
    detail: [
      'Stock separation',
      'Show which cement grades need dedicated storage and where each outlet feeds the plant. Compare the available space and transfer connections for the proposed vessel layout.',
    ],
  },
  'silos-300-500': {
    intro:
      '300 and 500 tonne cement silos for plants that need to balance bulk receiving with production demand.',
    overview:
      'Compare both capacities against the largest expected delivery and the plant drawdown between deliveries. Lay out filling and discharge together so each option can be assessed against the way the plant actually runs.',
    detail: [
      'Receiving and plant feed',
      'List the planned delivery or transfer method and the discharge rate required by the plant. Compare the routing and outlet height for the quoted layout.',
    ],
  },
  'silos-500-1000': {
    intro:
      '1,000 tonne cement silo capacity group for sites where delivery, lifting and erection shape the layout.',
    overview:
      'Set the working stock requirement, then plan how the offered vessel reaches the site and is assembled. Review transport section sizes, crane access and the foundation interface alongside the route from the silo outlet to the plant.',
    detail: [
      'Site erection',
      'Share the access route, crane working area and available foundation drawings. Request transport section sizes and installation clearances for the quoted vessel.',
    ],
  },
  'silos-1000-2000': {
    intro:
      '2,000 tonne cement silo capacity group for comparing large storage layouts and transfer routes.',
    overview:
      'Compare the 2,000 tonne group with a layout using several vessels. Use the required stock by cement grade and map which receiving and discharge points need to work at the same time.',
    detail: [
      'Multiple transfer points',
      'Show how deliveries enter the site and how each plant line draws cement. Include the receiving and discharge flows that need to operate simultaneously.',
    ],
  },
  'silos-2000-2500-3000': {
    intro:
      '2,500 and 3,000 tonne cement silo options for large storage projects planned in phases.',
    overview:
      'Set the operating stock required at each phase. Compare the vessel arrangement, transfer routes and erection sequence so the next phase has space to connect and the installed equipment remains accessible for service.',
    detail: [
      'Phased installation',
      'Provide the target inventory and transfer requirements for each phase. Ask for the vessel arrangement, erection sequence and interfaces with the plant equipment already on site.',
    ],
  },
};

const siloExamples: Record<string, string | undefined> = {
  'silos-25-30-50':
    'A comparable 50 t bolted silo lists 35 m³ of vessel volume and a 3.6 m diameter. For the quoted silo, confirm the volume, diameter and discharge height on the same drawing.',
  'silos-75-100-125':
    'In one bolted range, the 75 t and 100 t examples list 55 m³ and 75 m³ of vessel volume. Both have a 3.6 m diameter, while their assembled heights differ.',
  'silos-150-200-250':
    'A comparable 150 t bolted silo lists a 105 m³ vessel volume and a 3.6 m diameter. Confirm site clearance and discharge height against the quoted drawing for the selected capacity.',
  'silos-300-500':
    'One bolted range lists 220 m³ for its 300 t model and 350 m³ for its 500 t model. Both list a 6.12 m diameter, with assembled heights of 13.24 m and 17.74 m respectively.',
};

export function getProductTechnicalDetails(product: Pick<Machine, 'id' | 'categoryId'>) {
  if (product.categoryId !== 'silos') return detailsByProduct[product.id];
  const selection = siloSelection[product.id];
  const example = siloExamples[product.id];
  const details = [...siloDetails.details];
  if (selection?.detail) details.unshift(selection.detail);
  if (example) details.push(['Published comparison', example]);
  return {
    details,
    intro: selection?.intro,
    overview: selection?.overview,
  } satisfies TechnicalDetails;
}
