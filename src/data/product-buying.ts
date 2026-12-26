import type { Locale } from '../lib/types';
import { lpgBuying } from './lpg-buying';

interface ProductBuying {
  summary: string;
  enquiry: string[];
  alternative?: { id: string; text: string };
  cardImageAlt?: string;
}

const englishBuying: Partial<Record<string, ProductBuying>> = {
  'v-type-silobas': {
    summary: 'Single-hopper cement tanker trailer for pneumatic unloading into a receiving silo.',
    enquiry: [
      'Cement type, target payload, tractor details and delivery country',
      'Rear or left-side discharge, receiving coupling, hose length and elevation',
      'On-board compressor or site air, and the documents required for registration',
    ],
  },
  'w-type-silobas': {
    summary:
      'Cement tanker trailer for fleets comparing hopper layouts and discharge arrangements.',
    enquiry: [
      'Material, target payload and preferred number of hoppers',
      'Tractor details, loading-hatch positions and discharge outlet',
      'Receiving-silo connection, compressor arrangement and delivery country',
    ],
  },
  'bnb-72-e': {
    summary: 'Electric-drive BNB 72 compressor for cement unloading where site power is available.',
    enquiry: [
      'Required delivered airflow at working pressure and unloads per shift',
      'Site voltage, phase, frequency and motor starting constraints',
      'Mounting space, bulker outlet, hose length and receiving-silo connection',
    ],
    alternative: {
      id: 'bnb-72-d',
      text: 'No suitable electrical supply? Compare the BNB 72-D diesel compressor',
    },
  },
  'bnb-72-d': {
    summary:
      'Diesel-drive BNB 72 compressor for cement unloading without a suitable site power supply.',
    enquiry: [
      'Required airflow at working pressure and unloads per shift',
      'Mounting space, support loads and servicing access',
      'Bulker outlet, hose route and receiving-silo connection',
    ],
    alternative: {
      id: 'bnb-72-e',
      text: 'Have site power at the unloading point? Compare the BNB 72-E electric compressor',
    },
  },
  'bnb-102-electric': {
    summary:
      'Electric cement-unloading compressor with a higher published airflow figure than the BNB 72-E.',
    enquiry: [
      'Delivered airflow and working pressure required at the unloading point',
      'Site voltage, phase, frequency and motor starting requirements',
      'Unloads per shift, hose length and elevation to the receiving silo',
    ],
    alternative: {
      id: 'bnb-102-diesel',
      text: 'No suitable electrical supply? Compare the BNB 102-D diesel compressor',
    },
  },
  'bnb-102-diesel': {
    summary:
      'Diesel cement-unloading compressor with a higher published airflow figure than the BNB 72-D.',
    enquiry: [
      'Delivered airflow and working pressure required at each unloading point',
      'Mounting footprint, installed weight and engine servicing space',
      'Unload frequency, hose runs and receiving-silo connections',
    ],
    alternative: {
      id: 'bnb-102-electric',
      text: 'Have site power at the unloading point? Compare the BNB 102-E electric compressor',
    },
  },
  'silos-25-30-50': {
    summary: 'Cement storage silos in the 25, 30 and 50 tonne capacity group.',
    enquiry: [
      'Daily cement use and typical delivery size',
      'Reserve stock and available footprint',
      'Tanker filling access and plant discharge connection',
    ],
  },
  'silos-75-100-125': {
    summary:
      '75, 100 and 125 tonne cement silo options for plants balancing delivery intervals and reserve stock.',
    enquiry: [
      'Usable inventory and reserve target',
      'Typical delivery size and spacing between deliveries',
      'Footprint, height limit and outlet clearance',
    ],
  },
  'silos-150-200-250': {
    summary:
      '150, 200 and 250 tonne cement silo options for projects comparing storage and site layout together.',
    enquiry: [
      'Required storage per vessel and for the whole site',
      'Cement grades to store separately',
      'Height limit, plant inlet and erection access',
    ],
  },
  'silos-300-500': {
    summary:
      '300 and 500 tonne cement silo options for projects where receiving and feeding the plant shape the layout.',
    enquiry: [
      'Target inventory and delivery or transfer schedule',
      'Required discharge rate and plant connection',
      'Available footprint, outlet height and crane access',
    ],
  },
  'silos-500-1000': {
    summary:
      '1,000 tonne cement silo group for projects planning storage capacity and site erection together.',
    enquiry: [
      'Target inventory per silo and across the site',
      'Material and bulk density used for sizing',
      'Foundation drawings, transport route and erection access',
    ],
  },
  'silos-1000-2000': {
    summary:
      '2,000 tonne cement silo group for projects comparing one vessel with storage distributed across several vessels.',
    enquiry: [
      'Required usable inventory and number of cement grades',
      'Receiving and discharge rates, including simultaneous flows',
      'Site layout, foundations and erection sequence',
    ],
  },
  'silos-2000-2500-3000': {
    summary:
      '2,500 and 3,000 tonne cement silo options for projects coordinating storage across the site.',
    enquiry: [
      'Required inventory by cement grade and vessel',
      'Peak receiving and plant feed rates',
      'Delivery route, foundations and project phases',
    ],
  },
  'wet-system': {
    summary:
      'Truck mixer for concrete batched with water at the plant and kept agitated in transit.',
    enquiry: [
      'Delivered batch volume and truck chassis',
      'Plant loading height and chute reach at the pour site',
      'Drive and wash-water requirements',
    ],
  },
  lightweight: {
    summary:
      'Truck mixer for projects where mixer weight limits the concrete payload on the selected chassis.',
    enquiry: [
      'Chassis model and permitted axle loads',
      'Target concrete payload and nominal fill',
      'Equipment to include in the installed mixer weight',
    ],
    alternative: { id: 'standard-concrete-mixer', text: 'Compare the standard concrete mixer' },
  },
  'standard-concrete-mixer': {
    summary: 'Truck mixer for fleets specifying a common chassis, drive and discharge arrangement.',
    enquiry: [
      'Chassis model, wheelbase and number of vehicles',
      'Nominal fill, power take-off and hydraulic interface',
      'Loading height, chute reach and service-parts requirements',
    ],
    alternative: {
      id: 'lightweight',
      text: 'Working with a tight payload allowance? Compare the lightweight mixer',
    },
  },
  'semi-trailer-mixer': {
    summary:
      'Detachable concrete mixer on a semi-trailer chassis for operations using a tractor unit.',
    enquiry: [
      'Tractor model, coupling height and permissible combination weight',
      'Nominal concrete fill and drive arrangement',
      'Kingpin and axle-load limits and discharge access',
    ],
    alternative: {
      id: 'standard-concrete-mixer',
      text: 'Need a rigid truck-mounted mixer? Compare the standard mixer',
    },
  },
  'tunnel-mixer': {
    summary: 'Low-profile concrete mixer for tunnels and sites with limited overhead clearance.',
    enquiry: [
      'Minimum route height and width',
      'Chassis, turning space and site gradients',
      'Target batch volume, loading height and discharge clearance',
    ],
  },
  'custom-mixer': {
    summary:
      'Concrete mixer for projects with specific chassis, mounting, drive or discharge requirements.',
    enquiry: [
      'Operating brief and target batch volume',
      'Chassis or support drawing and available drive',
      'Maximum envelope, loading height and discharge reach',
    ],
  },
  'fuel-tanker-trailer': {
    summary: 'Road tanker trailer for bulk fuel deliveries between terminals and receiving sites.',
    enquiry: [
      'Fuel type, target payload and compartment requirements',
      'Tractor details and loading and discharge connections',
      'Delivery country and required transport documents',
    ],
  },
  'single-wall-fuel-storage-tank': {
    summary:
      'Stationary steel fuel tank for sites that specify separate secondary containment where required.',
    enquiry: [
      'Fuel type and usable storage capacity',
      'Site footprint, orientation and installation country',
      'Separate containment, tank connections and dispensing requirements',
    ],
    alternative: {
      id: 'double-wall-fuel-storage-tank',
      text: 'Need a second wall around the tank? Compare the double-wall tank',
    },
  },
  'double-wall-fuel-storage-tank': {
    summary:
      'Stationary steel fuel tank with a second wall and an interwall space for leak monitoring.',
    enquiry: [
      'Fuel type and usable storage capacity',
      'Site footprint, orientation and installation country',
      'Interwall monitoring, alarm interface and dispensing requirements',
    ],
    alternative: {
      id: 'single-wall-fuel-storage-tank',
      text: 'Planning separate site containment? Compare the single-wall tank',
    },
  },
};

export const unloadingSelection: Partial<
  Record<
    string,
    {
      heading: string;
      explanation: string;
      linkedFamily: string;
      linkText: string;
    }
  >
> = {
  'cement-bulker': {
    heading: 'Match the trailer to the unloading system',
    explanation:
      'Compare the V-type for a single-hopper layout and the W-type when you need to compare different hopper counts or outlet positions. Size the trailer by usable payload for your tractor and routes. Then check the outlet, hose run and receiving-silo connection before selecting a compressor.',
    linkedFamily: 'compressors',
    linkText: 'Compare cement bulker compressors',
  },
  compressors: {
    heading: 'Choose the drive and confirm air delivery',
    explanation:
      'Start with electric drive when the unloading point has a suitable supply. Compare diesel drive when it does not. Within each drive type, the BNB 102 has a higher published airflow figure than the BNB 72. Ask for delivered airflow at your working pressure using your trailer outlet, hose length, elevation and receiving-silo connection.',
    linkedFamily: 'cement-bulker',
    linkText: 'Compare V-type and W-type cement bulkers',
  },
};

export function getProductBuying(id: string, locale: Locale): ProductBuying | undefined {
  const lpg = lpgBuying[id];
  if (!lpg) return locale === 'en' ? englishBuying[id] : undefined;
  const alternative = lpg.alternative;
  const alternativeText = alternative?.text[locale];
  return {
    summary: lpg.summary[locale],
    enquiry: lpg.enquiry[locale],
    alternative:
      alternative && alternativeText ? { id: alternative.id, text: alternativeText } : undefined,
    cardImageAlt: lpg.cardImageAlt,
  };
}
