export interface ServiceSampleImage {
  src: string;
  alt: string;
  caption: string;
}

export interface CategoryMediaConfig {
  name: string;
  src: string | null;
  alt: string;
  label: string;
  samples: ServiceSampleImage[];
}

export const HERO_MEDIA: CategoryMediaConfig = {
  name: 'HandyNG Service Showcase',
  src: '/assets/aistudio/Electrical_46f6ab9f.jpeg',
  alt: 'Skilled HandyNG electrician installing ceiling lighting',
  label: 'Artisan service sample',
  samples: [],
};

export const HERO_SAMPLE_IMAGES: Array<ServiceSampleImage & { categorySlug: string; categoryName: string }> = [
  {
    categorySlug: 'electrical',
    categoryName: 'Electrical',
    src: '/assets/aistudio/Electrical_46f6ab9f.jpeg',
    alt: 'Electrician installing ceiling lighting from a ladder',
    caption: 'Electrical Wiring & Lighting',
  },
  {
    categorySlug: 'plumbing',
    categoryName: 'Plumbing',
    src: '/assets/aistudio/Had_to_do_this_afew_times_before_getting_plumbing_right_where_we_wanted_it__f959dfaa.jpeg',
    alt: 'Under-sink kitchen plumbing pipe and trap installation',
    caption: 'Plumbing & Pipe Fitting',
  },
  {
    categorySlug: 'carpentry',
    categoryName: 'Carpentry',
    src: '/assets/aistudio/Carpenter_cutting_mdf_board_inside_workshop___Free_Photo_7890c3e5.jpeg',
    alt: 'Carpenter cutting wood board inside workshop with safety gear',
    caption: 'Carpentry & Woodwork',
  },
  {
    categorySlug: 'ac-refrigeration',
    categoryName: 'AC & Refrigeration',
    src: '/assets/aistudio/AC_Service___Repair_in_Madurai___Doorstep_Technician_28c27f39.jpeg',
    alt: 'Technician servicing a wall-mounted split air conditioner unit',
    caption: 'AC Installation & Repair',
  },
];

export const CATEGORY_MEDIA: Record<string, CategoryMediaConfig> = {
  plumbing: {
    name: 'Plumbing',
    src: '/assets/aistudio/Had_to_do_this_afew_times_before_getting_plumbing_right_where_we_wanted_it__f959dfaa.jpeg',
    alt: 'Under-sink kitchen plumbing pipe and trap installation',
    label: 'Plumbing',
    samples: [
      {
        src: '/assets/aistudio/Had_to_do_this_afew_times_before_getting_plumbing_right_where_we_wanted_it__f959dfaa.jpeg',
        alt: 'Under-sink kitchen plumbing pipe and trap installation',
        caption: 'Under-sink pipe routing & drain trap installation',
      },
      {
        src: '/assets/aistudio/511017888998062438_67440be0.jpeg',
        alt: 'Bathroom basin drain pipe inspection and replacement',
        caption: 'Blocked sink drain diagnosis & pipe replacement',
      },
    ],
  },
  electrical: {
    name: 'Electrical',
    src: '/assets/aistudio/Electrical_46f6ab9f.jpeg',
    alt: 'Electrician on a ladder installing ceiling lighting',
    label: 'Electrical',
    samples: [
      {
        src: '/assets/aistudio/Electrical_46f6ab9f.jpeg',
        alt: 'Electrician on a ladder installing ceiling lighting',
        caption: 'Ceiling light fixture & residential electrical installation',
      },
    ],
  },
  carpentry: {
    name: 'Carpentry',
    src: '/assets/aistudio/Carpenter_cutting_mdf_board_inside_workshop___Free_Photo_7890c3e5.jpeg',
    alt: 'Carpenter cutting MDF board inside workshop with safety gear',
    label: 'Carpentry',
    samples: [
      {
        src: '/assets/aistudio/Carpenter_cutting_mdf_board_inside_workshop___Free_Photo_7890c3e5.jpeg',
        alt: 'Carpenter cutting MDF board inside workshop with safety gear',
        caption: 'Workshop board cutting & precision joinery',
      },
      {
        src: '/assets/aistudio/Daily_Carpenter_Carry_611c0c63.jpeg',
        alt: 'Carpenter tool belt, hammer, level, chisels, and speed square on plywood',
        caption: 'Framing, measuring, and finish carpentry toolkit',
      },
    ],
  },
  painting: {
    name: 'Painting',
    src: '/assets/aistudio/House_Painting_Mistakes_Everyone_Makes__and_How_to_Avoid_Them__756631c3.jpeg',
    alt: 'Interior wall painting with a paint roller',
    label: 'Painting',
    samples: [
      {
        src: '/assets/aistudio/House_Painting_Mistakes_Everyone_Makes__and_How_to_Avoid_Them__756631c3.jpeg',
        alt: 'Interior wall painting with a paint roller',
        caption: 'Interior wall & ceiling roller finishing',
      },
      {
        src: '/assets/aistudio/Best-Kept_Secrets_of_Professional_Painters_a14c40d7.jpeg',
        alt: 'Painter pressing masking tape cleanly along trim edge with putty knife',
        caption: 'Clean trim masking & surface preparation',
      },
      {
        src: '/assets/aistudio/CHEERFUL_COLOR_PALLETTES_e8a36e28.jpeg',
        alt: 'Paint buckets and brushes beside vibrant multi-colour wall finishes',
        caption: 'Custom interior colour schemes & wall finishes',
      },
    ],
  },
  cleaning: {
    name: 'Cleaning',
    src: '/assets/aistudio/Everyday_Cleaning_Made_Easy____347cf5ea.jpeg',
    alt: 'Home cleaning including carpet vacuuming, wiping surfaces, and folding linens',
    label: 'Cleaning',
    samples: [
      {
        src: '/assets/aistudio/Everyday_Cleaning_Made_Easy____347cf5ea.jpeg',
        alt: 'Home cleaning including carpet vacuuming, wiping surfaces, and folding linens',
        caption: 'Carpet vacuuming, furniture dusting & home care',
      },
      {
        src: '/assets/aistudio/How_To_Clean_Windowsills_And_Remove_Months_Of_Dust_And_Built-Up_Grime_f0abbc60.jpeg',
        alt: 'Cleaner wiping windowsill with spray cleaner and microfibre cloth',
        caption: 'Deep surface & windowsill sanitising',
      },
      {
        src: '/assets/aistudio/_________b77c86b1.jpeg',
        alt: 'Washing glass window panes with soapy applicator',
        caption: 'Window glass & frame washing',
      },
      {
        src: '/assets/aistudio/40813940370119366_b173afdd.jpeg',
        alt: 'Cleaner carrying cleaning bucket, squeegee, and microfibre cloths',
        caption: 'Equipped residential & office cleaning service',
      },
    ],
  },
  mechanic: {
    name: 'Mechanic',
    src: '/assets/aistudio/186195765826294169_c0e5bb8b.jpeg',
    alt: 'Auto mechanic inspecting and repairing open engine camshaft and timing chain',
    label: 'Mechanic',
    samples: [
      {
        src: '/assets/aistudio/186195765826294169_c0e5bb8b.jpeg',
        alt: 'Auto mechanic inspecting and repairing open engine camshaft and timing chain',
        caption: 'Engine timing & cylinder head servicing',
      },
      {
        src: '/assets/aistudio/new_me_0f035fdc.jpeg',
        alt: 'Mechanic holding engine piston above workshop wrenches',
        caption: 'Engine piston overhaul & mechanical diagnostics',
      },
    ],
  },
  'ac-refrigeration': {
    name: 'AC & Refrigeration',
    src: '/assets/aistudio/AC_Service___Repair_in_Madurai___Doorstep_Technician_28c27f39.jpeg',
    alt: 'Technician installing and servicing a wall-mounted split air conditioner unit',
    label: 'AC & Refrigeration',
    samples: [
      {
        src: '/assets/aistudio/AC_Service___Repair_in_Madurai___Doorstep_Technician_28c27f39.jpeg',
        alt: 'Technician installing and servicing a wall-mounted split air conditioner unit',
        caption: 'Split AC installation, servicing & doorstep repair',
      },
    ],
  },
  'generator-repair': {
    name: 'Generator Repair',
    src: '/assets/aistudio/__72800c80.jpeg',
    alt: 'Technician servicing internal alternator and wiring of a portable generator',
    label: 'Generator Repair',
    samples: [
      {
        src: '/assets/aistudio/__72800c80.jpeg',
        alt: 'Technician servicing internal alternator and wiring of a portable generator',
        caption: 'Portable generator alternator, coil & wiring repair',
      },
    ],
  },
  'phone-repair': {
    name: 'Phone Repair',
    src: '/assets/aistudio/809733208044931466_fa8b0a1b.jpeg',
    alt: 'Mobile phone motherboard micro-soldering with precision tweezers and hot-air station',
    label: 'Phone Repair',
    samples: [
      {
        src: '/assets/aistudio/809733208044931466_fa8b0a1b.jpeg',
        alt: 'Mobile phone motherboard micro-soldering with precision tweezers and hot-air station',
        caption: 'Smartphone logic board micro-soldering & IC repair',
      },
    ],
  },
  'computer-repair': {
    name: 'Computer Repair',
    src: '/assets/aistudio/Tech_Haven___Professional_Mobile__Tablet___Laptop_Repair_in_St_Andrews_a75d7840.jpeg',
    alt: 'Technician repairing internal hardware of a laptop and tablet on an anti-static mat',
    label: 'Computer Repair',
    samples: [
      {
        src: '/assets/aistudio/Tech_Haven___Professional_Mobile__Tablet___Laptop_Repair_in_St_Andrews_a75d7840.jpeg',
        alt: 'Technician repairing internal hardware of a laptop and tablet on an anti-static mat',
        caption: 'Laptop & tablet hardware diagnostics and component repair',
      },
    ],
  },
  welding: {
    name: 'Welding',
    src: '/assets/aistudio/1052575744203900452_9c88ae7b.jpeg',
    alt: 'Welder wearing helmet and gloves arc-welding a steel frame',
    label: 'Welding',
    samples: [
      {
        src: '/assets/aistudio/1052575744203900452_9c88ae7b.jpeg',
        alt: 'Welder wearing helmet and gloves arc-welding a steel frame',
        caption: 'Steel frame fabrication & arc welding',
      },
    ],
  },
  tiling: {
    name: 'Tiling',
    src: '/assets/aistudio/291959988372714311_67fd7327.jpeg',
    alt: 'Floor tile installation with manual tile cutter on site',
    label: 'Tiling',
    samples: [
      {
        src: '/assets/aistudio/291959988372714311_67fd7327.jpeg',
        alt: 'Floor tile installation with manual tile cutter on site',
        caption: 'Precision floor tile cutting & laying',
      },
    ],
  },
  masonry: {
    name: 'Masonry',
    src: '/assets/aistudio/784752303837586825_4d114051.jpeg',
    alt: 'Mason laying concrete blocks with fresh mortar',
    label: 'Masonry',
    samples: [
      {
        src: '/assets/aistudio/784752303837586825_4d114051.jpeg',
        alt: 'Mason laying concrete blocks with fresh mortar',
        caption: 'Concrete blockwork & structural wall building',
      },
    ],
  },
  furniture: {
    name: 'Furniture',
    src: '/assets/aistudio/_____d158885e.jpeg',
    alt: 'Custom wood frame assembly with drill, hammer, tape measure, and plans',
    label: 'Furniture',
    samples: [
      {
        src: '/assets/aistudio/_____d158885e.jpeg',
        alt: 'Custom wood frame assembly with drill, hammer, tape measure, and plans',
        caption: 'Custom wooden furniture fabrication & hardware fitting',
      },
    ],
  },
  tailoring: {
    name: 'Tailoring',
    src: '/assets/aistudio/December_19th__Alterations_Boutique_are_offering_a__ce31361a.jpeg',
    alt: 'Singer sewing machine with measuring tape, tailor shears, and dark suiting fabric',
    label: 'Tailoring',
    samples: [
      {
        src: '/assets/aistudio/December_19th__Alterations_Boutique_are_offering_a__ce31361a.jpeg',
        alt: 'Singer sewing machine with measuring tape, tailor shears, and dark suiting fabric',
        caption: 'Bespoke sewing, alterations & fabric tailoring',
      },
    ],
  },
  barbing: {
    name: 'Barbing',
    src: '/assets/aistudio/187884615700166369_473d3319.jpeg',
    alt: 'Barber shaping a clean fade haircut with gold clippers',
    label: 'Barbing',
    samples: [
      {
        src: '/assets/aistudio/187884615700166369_473d3319.jpeg',
        alt: 'Barber shaping a clean fade haircut with gold clippers',
        caption: 'Sharp fade haircut & clipper grooming',
      },
    ],
  },
  'hair-styling': {
    name: 'Hair Styling',
    src: '/assets/aistudio/60235713760417274_170afd2f.jpeg',
    alt: 'Stylist braiding neat cornrows',
    label: 'Hair Styling',
    samples: [
      {
        src: '/assets/aistudio/60235713760417274_170afd2f.jpeg',
        alt: 'Stylist braiding neat cornrows',
        caption: 'Clean cornrow braiding & natural hair styling',
      },
    ],
  },
  makeup: {
    name: 'Makeup',
    src: '/assets/aistudio/how_a_simple_brides_make_up_should_look_like_d26d50db.jpeg',
    alt: 'Makeup artist applying blush with a soft brush for bridal glam',
    label: 'Makeup',
    samples: [
      {
        src: '/assets/aistudio/how_a_simple_brides_make_up_should_look_like_d26d50db.jpeg',
        alt: 'Makeup artist applying blush with a soft brush for bridal glam',
        caption: 'Bridal & occasion makeup artistry',
      },
    ],
  },
  photography: {
    name: 'Photography',
    src: '/assets/aistudio/digital_camera_aesthetic_5d9babc1.jpeg',
    alt: 'Professional camera displaying an outdoor portrait photograph',
    label: 'Photography',
    samples: [
      {
        src: '/assets/aistudio/digital_camera_aesthetic_5d9babc1.jpeg',
        alt: 'Professional camera displaying an outdoor portrait photograph',
        caption: 'Outdoor portrait & event photography',
      },
    ],
  },
  catering: {
    name: 'Catering',
    src: '/assets/aistudio/Menscookgh_on_Instagram___Funeral_reception_for__ec11d103.jpeg',
    alt: 'Catering team in black uniforms and gloves serving jollof rice and fried plantain trays',
    label: 'Catering',
    samples: [
      {
        src: '/assets/aistudio/Menscookgh_on_Instagram___Funeral_reception_for__ec11d103.jpeg',
        alt: 'Catering team in black uniforms and gloves serving jollof rice and fried plantain trays',
        caption: 'Event buffet setup, jollof rice & outdoor catering',
      },
    ],
  },
  'appliance-repair': {
    name: 'Appliance Repair',
    src: '/assets/aistudio/40_Things_You_Should_Know_About_a_Home_By_Age_40_d9059634.jpeg',
    alt: 'Technician repairing rear compressor components of a refrigerator with multimeter',
    label: 'Appliance Repair',
    samples: [
      {
        src: '/assets/aistudio/40_Things_You_Should_Know_About_a_Home_By_Age_40_d9059634.jpeg',
        alt: 'Technician repairing rear compressor components of a refrigerator with multimeter',
        caption: 'Refrigerator compressor & home appliance diagnostics',
      },
    ],
  },
  gardening: {
    name: 'Gardening',
    src: null,
    alt: 'Gardening and landscaping service category',
    label: 'Gardening',
    samples: [],
  },
  'moving-relocation': {
    name: 'Moving & Relocation',
    src: '/assets/aistudio/1147010598885450366_a7ca08ac.jpeg',
    alt: 'Moving truck packed with padded armchairs, boxes, and household furniture',
    label: 'Moving & Relocation',
    samples: [
      {
        src: '/assets/aistudio/1147010598885450366_a7ca08ac.jpeg',
        alt: 'Moving truck packed with padded armchairs, boxes, and household furniture',
        caption: 'Protected furniture loading & home relocation',
      },
    ],
  },
};

export function getCategoryMedia(slug: string, fallbackName?: string): CategoryMediaConfig {
  return (
    CATEGORY_MEDIA[slug] ?? {
      name: fallbackName ?? slug,
      src: null,
      alt: `${fallbackName ?? slug} service category`,
      label: fallbackName ?? slug,
      samples: [],
    }
  );
}

/**
 * Location suggestions prioritizing the Taraba State / Jalingo launch region
 * while remaining open to any Nigerian city or state input.
 */
export const TARABA_LOCATIONS = [
  'Jalingo',
  'Wukari',
  'Bali',
  'Takum',
  'Gembu',
  'Zing',
  'Ibi',
  'Lau',
] as const;

export const NIGERIA_STATES_SUGGESTIONS = [
  'Taraba',
  'Abuja (FCT)',
  'Adamawa',
  'Bauchi',
  'Benue',
  'Gombe',
  'Kaduna',
  'Kano',
  'Lagos',
  'Nasarawa',
  'Plateau',
  'Rivers',
] as const;

/**
 * Compute up to 2 uppercase initials from a business or personal name
 * for clean avatar rendering without human photos.
 */
export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'H';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
