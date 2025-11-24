export type FieldOption = {
  value: string;
  label: string;
  description?: string;
};

type BaseField = {
  id: string;
  label: string;
  helperText?: string;
  required?: boolean;
};

export type FieldDefinition =
  | (BaseField & {
      type: "text" | "textarea" | "address" | "date" | "time-window";
      placeholder?: string;
    })
  | (BaseField & {
      type: "number" | "stepper";
      min?: number;
      max?: number;
      step?: number;
      unit?: string;
      placeholder?: string;
    })
  | (BaseField & {
      type: "choice" | "select";
      options: FieldOption[];
    })
  | (BaseField & {
      type: "chips";
      options: FieldOption[];
      maxSelection?: number;
    })
  | (BaseField & {
      type: "toggle";
      trueLabel?: string;
      falseLabel?: string;
      defaultValue?: boolean;
    })
  | (BaseField & {
      type: "file";
      accept?: string;
      multiple?: boolean;
    })
  | (BaseField & {
      type: "group";
      title: string;
      fields: FieldDefinition[];
    });

export type FormPreset = {
  label: string;
  description?: string;
  suggestedValues: Record<string, unknown>;
};

export type ServiceFormModule = {
  id: string;
  title: string;
  requiredFields: FieldDefinition[];
  optionalFields?: FieldDefinition[];
  presets?: FormPreset[];
};

export type ServiceGroupSchema = {
  id: string;
  label: string;
  services: string[];
  summaryHint?: string;
  modules: ServiceFormModule[];
};

const OUTDOOR_SERVICE_NAMES = [
  "Tree Pruning",
  "Tree Cutting",
  "Garden Maintenance",
  "Garden Hoeing",
  "Garden Fence",
  "Garden Fence Wire",
  "Garden Arrangement",
  "Garden Landscaping",
  "Garden Wire",
  "Garden Cleaning",
  "Gardener",
  "Lawn Mowing",
  "Lawn Fence",
  "Artificial Grass",
  "Awning Installation",
  "Rock Garden",
  "Pergola",
];

const RENOVATION_SERVICE_NAMES = [
  "3D Architectural Modeling",
  "3D Technical Drawing",
  "Tree Pruning",
  "Tree Cutting",
  "Wooden Deck",
  "Wooden House Construction",
  "Wooden Venetian Blinds",
  "Wooden Door",
  "Wooden Door Painting",
  "Wooden Stair Cladding",
  "Wooden Stair Construction",
  "Wooden Terrace Enclosure",
  "Accordion Door Screen",
  "Converting Squat Toilet to Western Toilet",
  "Albert Genau Glass Balcony",
  "Drywall Suspended Ceiling",
  "Drywall Partition Wall",
  "Drywall Wall Cladding",
  "Drywall Wall Construction",
  "Drywall Room Construction",
  "Drywall TV Unit",
  "Plasterer",
  "Aluminum Suspended Ceiling",
  "Aluminum Balcony Railing",
  "Aluminum Glass Balcony",
  "Aluminum Stair Railing",
  "American Panel Door",
  "American Panel Door Painting",
  "Turnkey Construction",
  "Turnkey Prefabricated House",
  "Turnkey Renovation",
  "Apartment Interior Painting",
  "Vehicle Ceiling Upholstery",
  "Elevator Installation",
  "Suspended Ceiling",
  "Garden Maintenance",
  "Garden Hoeing",
  "Garden Fence",
  "Garden Fence Wire",
  "Garden Arrangement",
  "Garden Landscaping",
  "Garden Wire",
  "Garden Cleaning",
  "Gardener",
  "Balcony Net",
  "Balcony Enclosure",
  "Balcony Cat Net",
  "Bathroom Cabinet Construction",
  "Bathroom Tile Laying",
  "Bathroom Renovation",
  "Bathroom Remodeling",
  "Base Upholstery",
  "Reinforced Concrete House Construction",
  "Concrete Garden Wall",
  "Concrete Pouring",
  "Concrete Wall",
  "Computer Assembly",
  "Building Reinforcement",
  "Painting and Whitewashing",
  "Bungalow House Construction",
  "Cafe Interior Designer",
  "Washing Machine Cabinet",
  "Glass Balcony",
  "Glass Balcony Pleated Blind",
  "Glass Terrace Enclosure",
  "Roof Insulation",
  "Roof Gutter Cleaning",
  "Roof Waterproofing",
  "Roof Renovation",
  "Roof Repair",
  "Roofer",
  "Roof Insulation",
  "Roof Construction",
  "Roof Raising",
  "Sofa Bed Upholstery",
  "Steel Roof",
  "Steel House",
  "Steel House Construction",
  "Steel Door",
  "Steel Construction",
  "Steel Frame House Construction",
  "Lawn Mowing",
  "Lawn Fence",
  "Artificial Grass",
  "Cimstone Kitchen Countertop",
  "Cimstone Countertop",
  "Fence",
  "Clip-in Suspended Ceiling",
  "Apartment Painting",
  "Apartment and Building Interior Natural Gas Installation",
  "Apartment Water Installation",
  "Blacksmith",
  "Ironwork",
  "Iron Door",
  "Iron Welding",
  "Iron Stair Construction",
  "Iron Window Railing",
  "Earthquake Test",
  "Grout Renewal",
  "Patterned Garden Wall",
  "Wall Decoration",
  "Wallpaper Installation",
  "Wall Building",
  "Shower Cabin",
  "Shower Cabin Glass",
  "Shower Cabin Including Installation",
  "Shower Cabin Installation",
  "Real Estate Consultancy",
  "Epoxy Flooring",
  "Home Decoration",
  "Home Renovation",
  "Home Installation",
  "Wrought Iron Balcony Railing",
  "Wrought Iron Stair Railing",
  "Fiber Pool Construction",
  "Tile Painting",
  "Tile Laying",
  "Tile Master",
  "Feng Shui Consultancy",
  "Wrought Iron Door",
  "Stretch Ceiling",
  "Guillotine Glass Balcony",
  "Awning Installation",
  "Granite Stair Tread",
  "Granite Countertop",
  "Ready-mix Concrete",
  "Interior Door",
  "Interior Architect",
  "Interior Design",
  "Interior Renovation",
  "Post-Construction Cleaning",
  "Construction",
  "Thermal Insulation",
  "Grill Construction",
  "Japanese Wallpaper",
  "Color Chart Wallpaper",
  "Folding Glass Balcony",
  "Rock Garden",
  "Rock Salt Paint",
  "Shutter",
  "Composite Decking",
  "Composite Cladding",
  "Composite Ceiling",
  "Coal Shed Construction",
  "Railing",
  "Corner Skirting",
  "Pavilion Construction",
  "Tower Crane Rental",
  "Bathtub Installation",
  "Wood Paneling",
  "Laminate Flooring",
  "External Insulation",
  "Stair Cladding",
  "Stair Construction",
  "Marble Step",
  "Marble Polishing",
  "Marble Cutting",
  "Marble Grinding",
  "Metal Suspended Ceiling",
  "Tomb Construction",
  "Kitchen Cabinet",
  "Kitchen Cabinet Painting",
  "Kitchen Cabinet Door Replacement",
  "Kitchen Decoration",
  "Kitchen Tile Laying",
  "Kitchen Countertop",
  "Kitchen Construction",
  "Shipping Services",
  "OSB Wall Cladding",
  "Parquet Flooring",
  "Laminate Parquet Flooring",
  "Parquet Sanding and Varnishing",
  "Balustrade",
  "Pergola",
  "Perlite Plaster",
  "Landscape Architect",
  "PVC Windows",
  "PVC Window Repair",
  "Flea Extermination",
  "Prefabricated House Construction",
  "Prefabricated Office",
  "Project Drawing",
  "Radiator Cleaning",
  "Satin Plaster",
  "Ceramic Painting",
  "Ceramic Tiling",
  "Ceramic Master",
  "Fireplace Construction",
  "Mosquito Net",
  "Plaster Master",
  "Chipboard Cladding",
  "Skirting Board Installation",
  "Renovation",
  "Renovation Consultancy",
  "Repair Services",
  "Terrace Enclosure",
  "Terrace Covering",
  "Installation",
  "Brick Wall",
  "Brick Laying",
  "Full House Renovation",
  "Looking for a Handyman",
  "Villa Renovation",
  "Vinyl Flooring",
  "Insulation",
  "Floor Tile Laying",
  "Soil Survey",
  "Floor Covering",
  "Floor Repair",
];

export const SERVICE_GROUP_SCHEMAS: ServiceGroupSchema[] = [
  {
    id: "building-common",
    label: "Building Common Area Cleaning",
    services: ["Apartment Cleaning", "Stairway Cleaning", "Building Common Area Cleaning", "Garbage Area Cleaning"],
    summaryHint: "Create a comprehensive cleaning plan for apartment and site common areas.",
    modules: [
      {
        id: "core",
        title: "Basic Information",
        presets: [
          {
            label: "Small Building (≤12 units)",
            suggestedValues: { unitCount: 12, scope: ["staircase", "entrance"] },
          },
          {
            label: "Medium Building (13-24 units)",
            suggestedValues: { unitCount: 18, scope: ["staircase", "entrance", "elevator"] },
          },
          {
            label: "Large Building (25+ units)",
            suggestedValues: {
              unitCount: 32,
              scope: ["staircase", "entrance", "elevator", "parking"],
              frequency: "weekly",
            },
          },
        ],
        requiredFields: [
          {
            id: "frequency",
            label: "Service Frequency",
            type: "choice",
            required: true,
            options: [
              { value: "once", label: "One-time" },
              { value: "weekly", label: "Weekly" },
              { value: "biweekly", label: "Bi-weekly" },
              { value: "monthly", label: "Monthly" },
            ],
          },
          {
            id: "unitCount",
            label: "Number of Units",
            type: "stepper",
            min: 2,
            max: 120,
            step: 1,
            required: true,
          },
          {
            id: "floorCount",
            label: "Number of Floors",
            type: "stepper",
            min: 1,
            max: 40,
            step: 1,
            required: true,
          },
          {
            id: "hasElevator",
            label: "Elevator",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
            defaultValue: true,
          },
          {
            id: "scope",
            label: "Cleaning Scope",
            type: "chips",
            required: true,
            options: [
              { value: "staircase", label: "Stairs & Landing" },
              { value: "entrance", label: "Entrance Hall" },
              { value: "elevator", label: "Elevator Interior" },
              { value: "windows", label: "Windows" },
              { value: "garbage", label: "Garbage Area" },
              { value: "parking", label: "Parking" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "floorMaterial",
            label: "Floor Type",
            type: "choice",
            options: [
              { value: "marble", label: "Marble" },
              { value: "ceramic", label: "Ceramic" },
              { value: "granite", label: "Granite" },
              { value: "epoxy", label: "Epoxy" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "extraServices",
            label: "Additional Services",
            type: "chips",
            options: [
              { value: "deep-clean", label: "Deep Cleaning" },
              { value: "disinfection", label: "Disinfection" },
              { value: "pressure-wash", label: "Pressure Washing" },
              { value: "handrail", label: "Handrail Polishing" },
              { value: "storage", label: "Storage / Shelter" },
              { value: "garden", label: "Garden / Terrace" },
            ],
          },
          {
            id: "materialPreference",
            label: "Cleaning Material",
            type: "choice",
            options: [
              { value: "provider", label: "Materials from CanadaWork Professional" },
              { value: "client", label: "Materials from Client" },
              { value: "eco", label: "Eco / Hypoallergenic Products" },
            ],
          },
          {
            id: "accessNotes",
            label: "Access & Rules",
            type: "chips",
            options: [
              { value: "key-drop", label: "Key Handover" },
              { value: "caretaker", label: "Caretaker / Staff Available" },
              { value: "security", label: "Security / Permission Required" },
              { value: "noise", label: "Noise Restriction Hours" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "home-general",
    label: "Home & Office General Cleaning",
    services: [
      "Home Cleaning",
      "Vacant Home Cleaning",
      "Office Cleaning",
      "Shop Cleaning",
      "Post-Construction Cleaning",
      "Steam Home Cleaning",
      "Computer Cleaning",
      "Dry Cleaning",
    ],
    modules: [
      {
        id: "core",
        title: "Basic Information",
        presets: [
          {
            label: "1+1 Apartment",
            suggestedValues: { roomCount: 1, bathCount: 1, occupancy: "occupied" },
          },
          {
            label: "3+1 Apartment",
            suggestedValues: { roomCount: 3, bathCount: 2, occupancy: "occupied", scope: ["kitchen", "windows"] },
          },
          {
            label: "120 m² Office",
            suggestedValues: { areaSqm: 120, occupancy: "business", scope: ["desks", "meeting", "kitchen"] },
          },
        ],
        requiredFields: [
          {
            id: "measurementMode",
            label: "Measurement Mode",
            type: "choice",
            options: [
              { value: "area", label: "Square Meters (m²)" },
              { value: "rooms", label: "Number of Rooms + Bathrooms" },
            ],
            required: true,
          },
          {
            id: "areaSqm",
            label: "Area (m²)",
            type: "number",
            min: 30,
            max: 2000,
            step: 10,
            helperText: "Estimated square meters",
          },
          {
            id: "roomCount",
            label: "Number of Rooms",
            type: "stepper",
            min: 1,
            max: 10,
            step: 1,
          },
          {
            id: "bathCount",
            label: "Number of Bathrooms",
            type: "stepper",
            min: 1,
            max: 4,
            step: 1,
          },
          {
            id: "occupancy",
            label: "Occupancy Status",
            type: "choice",
            required: true,
            options: [
              { value: "vacant", label: "Vacant" },
              { value: "occupied", label: "Occupied" },
              { value: "business", label: "Office / Business" },
            ],
          },
          {
            id: "soilLevel",
            label: "Dirt Level",
            type: "choice",
            required: true,
            options: [
              { value: "light", label: "Light" },
              { value: "medium", label: "Medium" },
              { value: "heavy", label: "Heavy / Post-Construction" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "scope",
            label: "Additional Areas",
            type: "chips",
            options: [
              { value: "windows", label: "Windows" },
              { value: "kitchen", label: "Kitchen + Appliances" },
              { value: "balcony", label: "Balcony / Terrace" },
              { value: "inside-cabinets", label: "Inside Cabinets" },
              { value: "carpet", label: "Carpet / Upholstery Cleaning" },
            ],
          },
          {
            id: "materialPreference",
            label: "Material Preference",
            type: "choice",
            options: [
              { value: "provider", label: "Materials from Professional" },
              { value: "client", label: "Materials from Client" },
              { value: "eco", label: "Ecological Products" },
            ],
          },
          {
            id: "petPresence",
            label: "Are there pets?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "additionalNotes",
            label: "Additional Notes",
            type: "textarea",
            placeholder: "Special instructions, sensitive surfaces, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "glass-facade",
    label: "Glass and Facade Cleaning",
    services: [
      "Window Cleaning",
      "Glass Cleaning",
      "Home Window Cleaning",
      "Home Glass Cleaning",
      "Shop Window Cleaning",
      "Exterior Facade Window Cleaning",
    ],
    modules: [
      {
        id: "core",
        title: "Glass Information",
        requiredFields: [
          {
            id: "paneCount",
            label: "Number of Windows",
            type: "stepper",
            min: 1,
            max: 400,
            step: 1,
          },
          {
            id: "glassArea",
            label: "Total Glass Area (m²)",
            type: "number",
            min: 5,
            max: 2000,
            step: 5,
          },
          {
            id: "heightLevel",
            label: "Floor Height",
            type: "choice",
            required: true,
            options: [
              { value: "ground", label: "Ground / 1st Floor" },
              { value: "mid", label: "2-5 Floors" },
              { value: "high", label: "6+ Floors" },
            ],
          },
          {
            id: "accessType",
            label: "Access Method",
            type: "choice",
            required: true,
            options: [
              { value: "inside", label: "Inside Access" },
              { value: "ladder", label: "Stairs" },
              { value: "lift", label: "Basket / Platform" },
              { value: "rope", label: "Rope Access (Industrial)" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "extraScope",
            label: "Additional Options",
            type: "chips",
            options: [
              { value: "removal", label: "Removal / Installation" },
              { value: "screens", label: "Screen Cleaning" },
              { value: "shopfront", label: "Shopfront Glass" },
              { value: "frames", label: "Frame / Sill Cleaning" },
              { value: "afterhours", label: "After-hours Work" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "soft-surface",
    label: "Soft Surface Cleaning",
    services: [
      "Sofa Cleaning",
      "On-site Sofa Cleaning",
      "Mattress Cleaning",
      "Carpet Cleaning",
      "Office Carpet Cleaning",
      "On-site Car Seat Cleaning",
      "Roller Blind Cleaning",
    ],
    modules: [
      {
        id: "core",
        title: "Surface Information",
        requiredFields: [
          {
            id: "pieceCount",
            label: "Number of Pieces",
            type: "stepper",
            min: 1,
            max: 50,
            step: 1,
            required: true,
          },
          {
            id: "materialType",
            label: "Fabric / Surface Type",
            type: "choice",
            required: true,
            options: [
              { value: "fabric", label: "Fabric" },
              { value: "leather", label: "Leather / Synthetic Leather" },
              { value: "carpet", label: "Carpet" },
              { value: "curtain", label: "Curtain" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "stainLevel",
            label: "Stain Level",
            type: "choice",
            required: true,
            options: [
              { value: "light", label: "Light" },
              { value: "medium", label: "Medium" },
              { value: "heavy", label: "Heavy / Dried" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "serviceMode",
            label: "Service Mode",
            type: "choice",
            options: [
              { value: "on-site", label: "On-site" },
              { value: "pickup", label: "Pick-up & Delivery" },
            ],
          },
          {
            id: "dryingNeeded",
            label: "Drying Support",
            type: "toggle",
            trueLabel: "Required",
            falseLabel: "Not Required",
          },
          {
            id: "extraTreatment",
            label: "Additional Treatments",
            type: "chips",
            options: [
              { value: "antiallergic", label: "Anti-allergenic" },
              { value: "antibacterial", label: "Antibacterial" },
              { value: "deodorize", label: "Deodorization" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "stone-surface",
    label: "Stone & Floor Treatments",
    services: ["Marble Polishing", "Marble Grinding"],
    modules: [
      {
        id: "core",
        title: "Surface Information",
        requiredFields: [
          {
            id: "areaSqm",
            label: "Area (m²)",
            type: "number",
            min: 10,
            max: 2000,
            step: 5,
            required: true,
          },
          {
            id: "stoneType",
            label: "Stone Type",
            type: "choice",
            required: true,
            options: [
              { value: "marble", label: "Marble" },
              { value: "granite", label: "Granite" },
              { value: "travertine", label: "Travertine" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "wearLevel",
            label: "Wear / Scratch Level",
            type: "choice",
            options: [
              { value: "light", label: "Light" },
              { value: "medium", label: "Medium" },
              { value: "heavy", label: "Heavy" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "polishType",
            label: "Polish / Treatment Preference",
            type: "choice",
            options: [
              { value: "crystal", label: "Crystal Polish" },
              { value: "wax", label: "Wax-based" },
              { value: "matte", label: "Matte Finish" },
            ],
          },
          {
            id: "areaType",
            label: "Area Type",
            type: "chips",
            options: [
              { value: "lobby", label: "Lobby" },
              { value: "stairs", label: "Stairs" },
              { value: "corridor", label: "Corridor" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "pest-control",
    label: "Pest Control",
    services: [
      "Pest Control",
      "Home Pest Control",
      "Insect Extermination",
      "Cockroach Extermination",
      "German Cockroach Extermination",
      "Flea Extermination",
      "Bed Bug Extermination",
      "Silverfish Extermination",
      "Mouse Extermination",
      "Insect Extermination",
    ],
    modules: [
      {
        id: "core",
        title: "Pest Information",
        requiredFields: [
          {
            id: "areaSqm",
            label: "Area (m²) / Number of Rooms",
            type: "number",
            min: 20,
            max: 5000,
            step: 10,
            required: true,
          },
          {
            id: "pestType",
            label: "Pest Type",
            type: "choice",
            required: true,
            options: [
              { value: "cockroach", label: "Cockroach" },
              { value: "silverfish", label: "Silverfish" },
              { value: "mice", label: "Mouse" },
              { value: "bedbug", label: "Bedbug" },
              { value: "mosquito", label: "Mosquito / Flying Pest" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "infestationLevel",
            label: "Intensity",
            type: "choice",
            options: [
              { value: "light", label: "Few" },
              { value: "medium", label: "Medium" },
              { value: "heavy", label: "Many" },
            ],
          },
          {
            id: "hasPets",
            label: "Are there pets / children?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
        ],
        optionalFields: [
          {
            id: "chemicalPreference",
            label: "Chemical Preference",
            type: "choice",
            options: [
              { value: "organic", label: "Organic / Natural" },
              { value: "standard", label: "Standard Chemical" },
            ],
          },
          {
            id: "followUp",
            label: "Follow-up Visit",
            type: "choice",
            options: [
              { value: "none", label: "Not Required" },
              { value: "optional", label: "Optional" },
              { value: "mandatory", label: "Mandatory" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "heating-cleaning",
    label: "Plumbing & Heating Systems",
    services: ["Combi Boiler Radiator Cleaning", "Radiator Cleaning", "Radiator Cleaning", "Water Tank Cleaning"],
    modules: [
      {
        id: "core",
        title: "System Information",
        requiredFields: [
          {
            id: "radiatorCount",
            label: "Number of Radiators",
            type: "stepper",
            min: 1,
            max: 30,
            step: 1,
          },
          {
            id: "systemType",
            label: "System Type",
            type: "choice",
            options: [
              { value: "individual", label: "Individual Boiler" },
              { value: "central", label: "Central System" },
            ],
          },
          {
            id: "hasDrain",
            label: "Water Drainage Available",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
        ],
        optionalFields: [
          {
            id: "chemicalPreference",
            label: "Cleaning Chemical",
            type: "choice",
            options: [
              { value: "standard", label: "Standart" },
              { value: "eco", label: "Eko / kokusuz" },
            ],
          },
          {
            id: "warranty",
            label: "Warranty Duration Preference",
            type: "choice",
            options: [
              { value: "none", label: "Warranty Not Required" },
              { value: "3month", label: "3 Months" },
              { value: "6month", label: "6 Months" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "home-assistance",
    label: "In-Home Assistance Services",
    services: ["Ironing Service at Home", "Home Cooking", "Stuffed Grape Leaves Preparation"],
    modules: [
      {
        id: "core",
        title: "Service Information",
        requiredFields: [
          {
            id: "durationHours",
            label: "Duration (hours)",
            type: "number",
            min: 1,
            max: 12,
            step: 1,
          },
          {
            id: "menuType",
            label: "Menu / Product Type",
            type: "text",
            placeholder: "E.g. Healthy buffet, home-cooked meals",
            required: true,
          },
          {
            id: "materialsProvided",
            label: "Who provides the materials?",
            type: "choice",
            required: true,
            options: [
              { value: "client", label: "Client Provides" },
              { value: "provider", label: "Professional Brings" },
              { value: "mixed", label: "Partially Client / Professional" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "dietNotes",
            label: "Diet / Allergen Information",
            type: "textarea",
            placeholder: "Gluten-free, vegan, peanut allergy, etc.",
          },
          {
            id: "equipmentStatus",
            label: "Kitchen Equipment Status",
            type: "choice",
            options: [
              { value: "standard", label: "Standard home kitchen" },
              { value: "limited", label: "Limited equipment" },
              { value: "professional", label: "Professional equipment" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "equipment-rental",
    label: "Device & Equipment",
    services: ["Carpet Cleaning Machine Rental"],
    modules: [
      {
        id: "core",
        title: "Device Information",
        requiredFields: [
          {
            id: "deviceCount",
            label: "Number of Devices",
            type: "stepper",
            min: 1,
            max: 200,
            step: 1,
          },
          {
            id: "rentalDays",
            label: "Rental Duration / Service Day",
            type: "number",
            min: 1,
            max: 14,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "chemicalIncluded",
            label: "Include chemicals?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "deposit",
            label: "Deposit Information",
            type: "text",
            placeholder: "Deposit amount or conditions, if any",
          },
        ],
      },
    ],
  },
  {
    id: "dry-cleaning",
    label: "Dry Cleaning",
    services: ["Dry Cleaning"],
    modules: [
      {
        id: "core",
        title: "Item Information",
        requiredFields: [
          {
            id: "itemType",
            label: "Item Type",
            type: "choice",
            options: [
              { value: "clothing", label: "Clothing" },
              { value: "coat", label: "Coat / Jacket" },
              { value: "dress", label: "Dress" },
              { value: "carpet", label: "Carpet" },
              { value: "other", label: "Other" },
            ],
            required: true,
          },
          {
            id: "itemCount",
            label: "Number of Items",
            type: "stepper",
            min: 1,
            max: 40,
            step: 1,
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "stainTreatment",
            label: "Stain Treatment",
            type: "toggle",
            trueLabel: "Required",
            falseLabel: "Not Required",
          },
          {
            id: "expressService",
            label: "Express Service",
            type: "choice",
            options: [
              { value: "standard", label: "Standard Delivery" },
              { value: "express24", label: "24 Hours" },
              { value: "express48", label: "48 Hours" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "renovation",
    label: "Renovation & Renewal",
    services: RENOVATION_SERVICE_NAMES.filter((service) => !OUTDOOR_SERVICE_NAMES.includes(service)),
    modules: [
      {
        id: "scope",
        title: "Project Information",
        requiredFields: [
          {
            id: "projectType",
            label: "Project Type",
            type: "choice",
            required: true,
            options: [
              { value: "kitchen", label: "Kitchen" },
              { value: "bathroom", label: "Bathroom" },
              { value: "flooring", label: "Flooring" },
              { value: "painting", label: "Paint / Decoration" },
              { value: "roof", label: "Roof" },
              { value: "whole", label: "Entire House / Business" },
            ],
          },
          {
            id: "areaSize",
            label: "Area Size (m²)",
            type: "number",
            min: 10,
            max: 800,
            step: 5,
            required: true,
          },
          {
            id: "timeline",
            label: "Desired Completion Time",
            type: "choice",
            required: true,
            options: [
              { value: "urgent", label: "Within 1 Month" },
              { value: "midterm", label: "1-3 Months" },
              { value: "flexible", label: "Flexible / To Be Planned" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "currentState",
            label: "Current Status",
            type: "choice",
            options: [
              { value: "occupied", label: "Occupied Area" },
              { value: "vacant", label: "Vacant Area" },
              { value: "under-construction", label: "Under Construction" },
            ],
          },
          {
            id: "materialsProvided",
            label: "Who provides the materials?",
            type: "choice",
            options: [
              { value: "contractor", label: "All Materials by Company" },
              { value: "client", label: "I Will Buy Materials" },
              { value: "mixed", label: "Partially Me, Partially Company" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "outdoor",
    label: "Garden & Outdoor Services",
    services: OUTDOOR_SERVICE_NAMES,
    modules: [
      {
        id: "outdoor-scope",
        title: "Outdoor Details",
        requiredFields: [
          {
            id: "outdoorCategory",
            label: "Service Type",
            type: "choice",
            required: true,
            options: [
              { value: "tree-care", label: "Tree Care / Cutting" },
              { value: "landscape", label: "Landscaping / Garden Arrangement" },
              { value: "lawn", label: "Lawn Care" },
              { value: "structure", label: "Pergola / Awning / Fence" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "areaSize",
            label: "Area Size (m²)",
            type: "number",
            min: 0,
            step: 5,
          },
          {
            id: "treeCount",
            label: "Number of Trees / Plants",
            type: "stepper",
            min: 0,
            max: 200,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "access",
            label: "Vehicle and Equipment Access",
            type: "choice",
            options: [
              { value: "easy", label: "Easy (Vehicle Accessible)" },
              { value: "medium", label: "Partial Access" },
              { value: "difficult", label: "Difficult / Narrow Area" },
            ],
          },
          {
            id: "debrisRemoval",
            label: "Should debris be removed?",
            type: "toggle",
            trueLabel: "Yes, Company Removes",
            falseLabel: "No, I Will Handle",
          },
          {
            id: "safetyNotes",
            label: "Safety Notes",
            type: "textarea",
            placeholder: "Power lines, neighboring buildings, permits, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "moving",
    label: "Moving & Transport",
    services: [
      "Home Relocation",
      "Office Moving",
      "Storage",
      "Elevator Moving",
      "Elevator Transport",
      "Intercity Moving",
      "Intercity Goods Transport",
      "City-wide Transport",
      "In-home Item Moving",
      "House Moving",
      "Goods Transport",
      "Goods Storage",
      "Household Goods Storage",
      "Trousseau Transport",
      "Dishwasher Transport",
      "Washing Machine Transport",
      "Refrigerator Transport",
      "Sofa Transport",
      "Bed Transport",
      "Porter",
      "Garbage Transport",
    ],
    modules: [
      {
        id: "moving-scope",
        title: "Moving Information",
        requiredFields: [
          {
            id: "moveType",
            label: "Moving Type",
            type: "choice",
            required: true,
            options: [
              { value: "apartment", label: "Apartment" },
              { value: "house", label: "Detached House" },
              { value: "office", label: "Office / Business" },
              { value: "storage", label: "Storage / Piece Items" },
            ],
          },
          {
            id: "rooms",
            label: "Number of Rooms",
            type: "stepper",
            min: 1,
            max: 10,
            step: 1,
            required: true,
          },
          {
            id: "hasElevator",
            label: "Elevator / Moving Convenience",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
        ],
        optionalFields: [
          {
            id: "packaging",
            label: "Packaging Needs",
            type: "chips",
            options: [
              { value: "packing", label: "Items Packing" },
              { value: "disassembly", label: "Furniture Disassembly" },
              { value: "assembly", label: "Installation / Assembly" },
              { value: "storage", label: "Storage Service" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "plumbing",
    label: "Plumbing & Leaks",
    services: [
      "Water Plumbing Repair",
      "Water Leak Detection",
      "Lower Floor Water Leak Repair",
      "Drain Cleaning",
      "Sewer Cleaning",
      "Building Water Plumbing Installation",
      "Natural Gas Leak Detection",
      "Natural Gas Stove Connection",
      "Toilet Overflow",
      "Concealed Cistern Installation",
      "Concealed Cistern Repair",
    ],
    modules: [
      {
        id: "plumbing-scope",
        title: "Plumbing Information",
        requiredFields: [
          {
            id: "issueType",
            label: "Issue Type",
            type: "choice",
            required: true,
            options: [
              { value: "leak", label: "Water Leak" },
              { value: "clog", label: "Clog" },
              { value: "installation", label: "Installation / Setup" },
              { value: "gas", label: "Natural Gas" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "location",
            label: "Where is the problem?",
            type: "text",
            placeholder: "E.g. bathroom sink, kitchen, combi boiler",
            required: true,
          },
          {
            id: "urgency",
            label: "Priority",
            type: "choice",
            required: true,
            options: [
              { value: "immediate", label: "Urgent" },
              { value: "soon", label: "1-2 Days" },
              { value: "flexible", label: "Flexible" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "hasValve",
            label: "Are valves closed?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "plumbingNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "Additional information, access notes, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "installation",
    label: "Installation & Handyman Services",
    services: [
      "Chandelier Installation",
      "Glazier",
      "Cabinet Installation",
      "Cabinet Disassembly and Assembly",
      "Shower Cabin Installation",
      "Shower Cabin Repair",
      "Shower Cabin Glass Replacement",
      "Wall Shelf Installation",
      "Built-in Hob Marble Cutting",
      "IKEA Assembly",
      "LED Panel Installation",
      "American Panel Door Installation",
      "Wooden Door Installation",
      "Wooden Door Repair",
      "PVC Door Repair",
      "Steel Door Installation",
      "Steel Door Repair",
      "Concealed Cistern Installation",
      "Cabinet Installation",
      "Door Glass Replacement",
      "Glazier",
      "Roller Blind Motor Repair",
      "Base Repair",
      "Cabinet Disassembly and Assembly",
      "LED Panel Installation",
      "Satellite Dish Installation",
      "Glazier",
    ],
    modules: [
      {
        id: "installation-scope",
        title: "Installation Details",
        requiredFields: [
          {
            id: "installationType",
            label: "Installation Type",
            type: "text",
            required: true,
            placeholder: "E.g. chandelier installation, shower cabin installation",
          },
          {
            id: "quantity",
            label: "Quantity",
            type: "stepper",
            min: 1,
            max: 20,
            step: 1,
            required: true,
          },
          {
            id: "locationNotes",
            label: "Installation Location",
            type: "text",
            placeholder: "Address or interior location",
          },
        ],
        optionalFields: [
          {
            id: "hardwareProvided",
            label: "Material / Accessory",
            type: "choice",
            options: [
              { value: "provided", label: "Materials Ready" },
              { value: "need", label: "Needs to Be Procured" },
            ],
          },
          {
            id: "installationNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "E.g. ceiling height, existing infrastructure",
          },
        ],
      },
    ],
  },
  {
    id: "electronics",
    label: "Electronics & Computer",
    services: [
      "Computer Repair",
      "Computer Formatting",
      "Computer Technician",
      "Laptop Repair",
      "Desktop Computer Repair",
      "Notebook Repair",
      "Hard Drive Data Recovery",
      "External Hard Drive Data Recovery",
      "Fan Cleaning and Thermal Paste Replacement",
      "Modem Installation",
      "Router Installation",
      "WiFi Signal Booster",
      "Apple Service",
      "iPhone Service",
      "iPhone Screen Replacement",
      "iPhone Battery Replacement",
      "iPhone Repair",
      "Television Repair",
      "Television Installation",
      "Built-in Hob Marble Cutting",
    ],
    modules: [
      {
        id: "electronics-scope",
        title: "Device Information",
        requiredFields: [
          {
            id: "deviceType",
            label: "Device Type",
            type: "choice",
            required: true,
            options: [
              { value: "laptop", label: "Laptop / Notebook" },
              { value: "desktop", label: "Desktop" },
              { value: "phone", label: "Phone / Tablet" },
              { value: "tv", label: "TV" },
              { value: "network", label: "Modem / Network" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "brandModel",
            label: "Brand / Model",
            type: "text",
            placeholder: "E.g. Apple MacBook Pro, iPhone 12",
          },
          {
            id: "issue",
            label: "Issue / Need",
            type: "textarea",
            required: true,
            placeholder: "Briefly describe the problem you are experiencing",
          },
        ],
        optionalFields: [
          {
            id: "hasBackup",
            label: "Backup Status",
            type: "toggle",
            trueLabel: "Data Backed Up",
            falseLabel: "No Backup",
          },
          {
            id: "electronicsNotes",
            label: "Additional Notes",
            type: "textarea",
            placeholder: "E.g. previous operations, accessories",
          },
        ],
      },
    ],
  },
  {
    id: "security",
    label: "Security & Alarm",
    services: [
      "Alarm Systems",
      "Alarm Security Camera",
      "Security Camera Systems",
      "Security Camera Installation",
      "Camera Systems",
      "Camera Repair",
      "Video Camera Installation",
      "Video Intercom",
      "Intercom Systems",
      "Bell Installation",
      "Automation Systems",
    ],
    modules: [
      {
        id: "security-scope",
        title: "System Information",
        requiredFields: [
          {
            id: "securityType",
            label: "Service Type",
            type: "choice",
            required: true,
            options: [
              { value: "camera", label: "Camera" },
              { value: "alarm", label: "Alarm" },
              { value: "intercom", label: "Intercom / Doorbell" },
              { value: "automation", label: "Automation" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "installationArea",
            label: "Installation Area",
            type: "text",
            placeholder: "E.g. apartment, shop, site",
          },
          {
            id: "deviceCount",
            label: "Number of Devices",
            type: "stepper",
            min: 1,
            max: 50,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "remoteMonitoring",
            label: "Remote Monitoring",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "securityNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "E.g. existing system, special requests",
          },
        ],
      },
    ],
  },
  {
    id: "locksmith",
    label: "Locksmith & Door Services",
    services: [
      "Locksmith",
      "Locksmith Door Opening",
      "Steel Door Lock Replacement",
      "Door Lock Replacement",
      "Door Glass Replacement",
    ],
    modules: [
      {
        id: "locksmith-scope",
        title: "Locksmith Information",
        requiredFields: [
          {
            id: "lockServiceType",
            label: "Service Type",
            type: "choice",
            required: true,
            options: [
              { value: "emergency", label: "Emergency Door Opening" },
              { value: "lock-change", label: "Lock Change" },
              { value: "installation", label: "Lock Installation" },
            ],
          },
          {
            id: "urgency",
            label: "Emergency Status",
            type: "choice",
            required: true,
            options: [
              { value: "now", label: "Immediately" },
              { value: "same-day", label: "Within Today" },
              { value: "flexible", label: "Flexible" },
            ],
          },
          {
            id: "lockLocation",
            label: "Location",
            type: "text",
            placeholder: "Address / Neighborhood",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "doorType",
            label: "Door Type",
            type: "choice",
            options: [
              { value: "steel", label: "Steel Door" },
              { value: "wood", label: "Wood Door" },
              { value: "pvc", label: "PVC" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "locksmithNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "E.g. existing lock brand/model",
          },
        ],
      },
    ],
  },
  {
    id: "vehicle-transport",
    label: "Vehicle & Equipment Transport",
    services: [
      "Vehicle Transport",
      "Intercity Vehicle Transport",
      "International Shipping",
      "International Home Relocation",
      "International House Moving",
      "Caravan Towing",
      "Boat Transport",
      "Motorcycle Transport",
      "Motorcycle Shipping",
      "Motorcycle Towing",
      "Motorcycle Transport",
      "Motorcycle Towing",
      "Car Towing",
      "Car Recovery",
      "Doblo Transport",
      "Minivan Transport",
      "Pickup Truck Transport",
      "Van Transport",
      "Van Rental",
      "Self-drive Van Rental",
      "Panel Van Transport",
      "Caravan Towing",
      "Vito Rental",
      "Minibus Rental",
      "Bus Rental",
    ],
    modules: [
      {
        id: "vehicle-info",
        title: "Vehicle to Transport Information",
        requiredFields: [
          {
            id: "vehicleType",
            label: "Vehicle Type",
            type: "choice",
            required: true,
            options: [
              { value: "car", label: "Car" },
              { value: "motorcycle", label: "Motorcycle" },
              { value: "van", label: "Minivan / Panel Van" },
              { value: "truck", label: "Pickup / Truck" },
              { value: "boat", label: "Boat / Marine Vehicle" },
              { value: "caravan", label: "Caravan" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "vehicleCondition",
            label: "Is the vehicle operational?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "pickupLocation",
            label: "Pickup Location",
            type: "text",
            placeholder: "City / Address",
            required: true,
          },
          {
            id: "deliveryLocation",
            label: "Delivery Location",
            type: "text",
            placeholder: "City / Address",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "transportDate",
            label: "Planned Date",
            type: "date",
          },
          {
            id: "additionalNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "Special instructions, vehicle dimensions, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "courier-delivery",
    label: "Courier & Delivery",
    services: [
      "Courier",
      "Call Courier",
      "Motorcycle Courier",
      "Parcel Transport",
      "Warehouse Cargo",
      "International Cargo",
      "International House Moving",
      "City-wide Transport",
      "Intercity Freight Transport",
      "Intercity Transport",
      "Intercity Goods Transport",
      "Freight Transport",
      "Palletized Freight Transport",
      "Pickup Truck Transport",
      "Van Transport",
      "Panel Van Transport",
      "Doblo Transport",
    ],
    modules: [
      {
        id: "delivery-scope",
        title: "Shipment Information",
        requiredFields: [
          {
            id: "deliveryType",
            label: "Shipment Type",
            type: "choice",
            required: true,
            options: [
              { value: "documents", label: "Documents" },
              { value: "parcel", label: "Package / Parcel" },
              { value: "freight", label: "Freight / Pallet" },
              { value: "special", label: "Special Item" },
            ],
          },
          {
            id: "pickupArea",
            label: "Pickup Point",
            type: "text",
            required: true,
            placeholder: "City or District",
          },
          {
            id: "deliveryArea",
            label: "Delivery Point",
            type: "text",
            required: true,
            placeholder: "City or District",
          },
          {
            id: "deliveryUrgency",
            label: "Delivery Time",
            type: "choice",
            required: true,
            options: [
              { value: "express", label: "Urgent / Same Day" },
              { value: "standard", label: "1-3 Days" },
              { value: "flexible", label: "Flexible" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "packageWeight",
            label: "Estimated Weight (kg)",
            type: "number",
            min: 0,
          },
          {
            id: "fragile",
            label: "Fragile Items",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "deliveryNotes",
            label: "Delivery Notes",
            type: "textarea",
            placeholder: "Special instructions, working hours, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "freight-transport",
    label: "Commercial & Logistics",
    services: [
      "Freight Transport",
      "Palletized Freight Transport",
      "Intercity Freight Transport",
      "International Shipping",
      "International House Moving",
      "International Home Relocation",
      "International House Moving",
      "International House Moving",
      "Warehouse Rental",
      "Household Goods Storage",
      "Goods Storage",
      "International Cargo",
      "Transfer",
    ],
    modules: [
      {
        id: "freight-scope",
        title: "Freight Details",
        requiredFields: [
          {
            id: "freightType",
            label: "Freight Type",
            type: "choice",
            required: true,
            options: [
              { value: "household", label: "Household Items" },
              { value: "commercial", label: "Commercial Freight" },
              { value: "industrial", label: "Industrial" },
              { value: "international", label: "International Transport" },
            ],
          },
          {
            id: "origin",
            label: "Origin Point",
            type: "text",
            required: true,
            placeholder: "City / Country",
          },
          {
            id: "destination",
            label: "Destination Point",
            type: "text",
            required: true,
            placeholder: "City / Country",
          },
        ],
        optionalFields: [
          {
            id: "palletCount",
            label: "Number of Packages / Pallets",
            type: "stepper",
            min: 1,
            max: 200,
            step: 1,
          },
          {
            id: "totalWeight",
            label: "Total Weight (kg)",
            type: "number",
            min: 0,
          },
          {
            id: "equipment",
            label: "Required Equipment",
            type: "chips",
            options: [
              { value: "lift", label: "Lift / Elevator" },
              { value: "crane", label: "Crane" },
              { value: "packing", label: "Packaging" },
              { value: "customs", label: "Customs Support" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "storage-services",
    label: "Storage & Rental",
    services: [
      "Warehouse Rental",
      "Goods Storage",
      "Household Goods Storage",
      "Home Relocation",
    ],
    modules: [
      {
        id: "storage-scope",
        title: "Storage Information",
        requiredFields: [
          {
            id: "storageDuration",
            label: "Storage Duration",
            type: "choice",
            required: true,
            options: [
              { value: "short", label: "Less than 1 Month" },
              { value: "medium", label: "1-6 Months" },
              { value: "long", label: "More than 6 Months" },
            ],
          },
          {
            id: "storageType",
            label: "Storage Type",
            type: "choice",
            required: true,
            options: [
              { value: "household", label: "Household Items" },
              { value: "commercial", label: "Commercial" },
              { value: "documents", label: "Documents / Special" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "storageLocation",
            label: "Preferred Region",
            type: "text",
            placeholder: "City / District",
          },
          {
            id: "storageNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "Special conditions, access request, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "pet-transport",
    label: "Pet Transport",
    services: [
      "Pet Taxi",
      "Cat Transport",
      "Dog Transport",
    ],
    modules: [
      {
        id: "pet-info",
        title: "Pet Information",
        requiredFields: [
          {
            id: "petType",
            label: "Animal Type",
            type: "choice",
            required: true,
            options: [
              { value: "cat", label: "Cat" },
              { value: "dog", label: "Dog" },
              { value: "bird", label: "Bird" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "petCount",
            label: "Quantity",
            type: "stepper",
            min: 1,
            max: 5,
            step: 1,
            required: true,
          },
          {
            id: "petPickup",
            label: "Pickup Point",
            type: "text",
            required: true,
            placeholder: "City / Address",
          },
          {
            id: "petDelivery",
            label: "Delivery Point",
            type: "text",
            required: true,
            placeholder: "City / Address",
          },
        ],
        optionalFields: [
          {
            id: "requiresCarrier",
            label: "Carrier Required?",
            type: "toggle",
            trueLabel: "Yes",
            falseLabel: "No",
          },
          {
            id: "petNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "Health status, special requests, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "passenger-transfer",
    label: "Transfer & Driver Services",
    services: [
      "Airport Transfer",
      "VIP Transfer",
      "Staff Shuttle",
      "Wedding Shuttle",
      "Wedding Shuttle Rental",
      "Intercity Taxi",
      "Taxi",
      "Private Driver",
      "Chauffeur Driven Car Rental",
      "Private Ambulance",
      "Transfer",
      "Minibus Rental",
      "Vito Rental",
      "Bus Rental",
      "Airport Transfer",
      "VIP Transfer",
      "Airport Transfer",
    ],
    modules: [
      {
        id: "transfer-scope",
        title: "Transfer Information",
        requiredFields: [
          {
            id: "transferType",
            label: "Service Type",
            type: "choice",
            required: true,
            options: [
              { value: "airport", label: "Airport Transfer" },
              { value: "corporate", label: "Corporate / Staff" },
              { value: "event", label: "Event / Wedding" },
              { value: "vip", label: "VIP / Special" },
            ],
          },
          {
            id: "passengerCount",
            label: "Number of Passengers",
            type: "stepper",
            min: 1,
            max: 60,
            step: 1,
            required: true,
          },
          {
            id: "transferDate",
            label: "Date",
            type: "date",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "vehiclePreference",
            label: "Vehicle Preference",
            type: "choice",
            options: [
              { value: "sedan", label: "Sedan" },
              { value: "van", label: "Minivan" },
              { value: "bus", label: "Bus" },
              { value: "luxury", label: "Luxury / VIP" },
            ],
          },
          {
            id: "transferNotes",
            label: "Notes",
            type: "textarea",
            placeholder: "Flight information, special requests, etc.",
          },
        ],
      },
    ],
  },
  {
    id: "repair",
    label: "Repair & Technical Service",
    services: [
      "Electrician",
      "Plumber",
      "Combi Boiler Service",
      "Appliance Repair",
      "AC Maintenance",
    ],
    modules: [
      {
        id: "repair-scope",
        title: "Repair Information",
        requiredFields: [
          {
            id: "systemType",
            label: "System / Device Type",
            type: "choice",
            required: true,
            options: [
              { value: "electrical", label: "Electrical" },
              { value: "plumbing", label: "Plumbing" },
              { value: "heating", label: "Heating / Boiler" },
              { value: "appliance", label: "Appliances" },
              { value: "cooling", label: "Air Conditioning / Cooling" },
            ],
          },
          {
            id: "urgency",
            label: "Priority Status",
            type: "choice",
            required: true,
            options: [
              { value: "urgent", label: "Urgent (Same Day)" },
              { value: "soon", label: "Within 1-3 Days" },
              { value: "flexible", label: "Flexible" },
            ],
          },
          {
            id: "issueDescription",
            label: "Problem Description",
            type: "textarea",
            required: true,
            placeholder: "E.g. Combi boiler leaking, washing machine not working...",
          },
        ],
        optionalFields: [
          {
            id: "brand",
            label: "Brand / Model",
            type: "text",
            placeholder: "E.g. Bosch, Arçelik",
          },
        ],
      },
    ],
  },
  {
    id: "education",
    label: "Private Lessons & Education",
    services: [
      "Primary School Private Tutoring",
      "High School Mathematics",
      "Language Course",
      "Online Private Tutoring",
      "Exam Preparation",
    ],
    modules: [
      {
        id: "lesson-scope",
        title: "Lesson Information",
        requiredFields: [
          {
            id: "subject",
            label: "Subject",
            type: "choice",
            required: true,
            options: [
              { value: "math", label: "Mathematics" },
              { value: "science", label: "Science" },
              { value: "language", label: "Language" },
              { value: "exam", label: "Exam Preparation" },
              { value: "other", label: "Other" },
            ],
          },
          {
            id: "level",
            label: "Level",
            type: "choice",
            required: true,
            options: [
              { value: "primary", label: "Primary School" },
              { value: "secondary", label: "Middle School / High School" },
              { value: "university", label: "University" },
              { value: "adult", label: "Adult" },
            ],
          },
          {
            id: "lessonMode",
            label: "Lesson Format",
            type: "choice",
            required: true,
            options: [
              { value: "in-person", label: "In-person" },
              { value: "online", label: "Online" },
              { value: "hybrid", label: "Hybrid" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "sessionFrequency",
            label: "Lesson Frequency",
            type: "choice",
            options: [
              { value: "once", label: "One-time" },
              { value: "weekly", label: "Weekly" },
              { value: "custom", label: "As Needed" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "event",
    label: "Organization & Event",
    services: [
      "Wedding Organization",
      "Corporate Event",
      "Birthday",
      "Catering Service",
      "Photography & Videography",
    ],
    modules: [
      {
        id: "event-scope",
        title: "Event Information",
        requiredFields: [
          {
            id: "eventType",
            label: "Event Type",
            type: "choice",
            required: true,
            options: [
              { value: "wedding", label: "Wedding" },
              { value: "corporate", label: "Corporate" },
              { value: "party", label: "Party / Special Day" },
              { value: "catering", label: "Catering" },
              { value: "photo", label: "Photography / Video" },
            ],
          },
          {
            id: "guestCount",
            label: "Approximate Number of Guests",
            type: "stepper",
            min: 10,
            max: 2000,
            step: 10,
            required: true,
          },
          {
            id: "eventDateFlex",
            label: "Date Flexibility",
            type: "choice",
            required: true,
            options: [
              { value: "fixed", label: "Fixed Date" },
              { value: "flexible", label: "Flexible Date Range" },
              { value: "undecided", label: "Date Not Decided" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "servicesNeeded",
            label: "Service Needs",
            type: "chips",
            options: [
              { value: "venue", label: "Venue" },
              { value: "catering", label: "Food / Beverages" },
              { value: "music", label: "Music / DJ" },
              { value: "decor", label: "Decoration" },
              { value: "photo", label: "Photography / Video" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "other",
    label: "Other Services",
    services: [
      "Consultancy",
      "Digital Services",
      "Special Project",
      "Support Request",
    ],
    modules: [
      {
        id: "other-scope",
        title: "Request Information",
        requiredFields: [
          {
            id: "category",
            label: "Service Category",
            type: "text",
            required: true,
            placeholder: "E.g. consulting, digital services...",
          },
          {
            id: "description",
            label: "Request Description",
            type: "textarea",
            required: true,
            placeholder: "Briefly describe your needs",
          },
        ],
        optionalFields: [
          {
            id: "timeline",
            label: "Timeline",
            type: "choice",
            options: [
              { value: "urgent", label: "Within 1 Week" },
              { value: "short", label: "Within 1 Month" },
              { value: "long", label: "Longer Term" },
            ],
          },
        ],
      },
    ],
  },
];

export function findGroupByService(serviceName: string) {
  return SERVICE_GROUP_SCHEMAS.find((group) => group.services.includes(serviceName));
}

