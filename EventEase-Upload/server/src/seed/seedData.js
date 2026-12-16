const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ContactMessage = require('../models/ContactMessage');

const seedEventsData = [
  {
    title: 'TechFest – Technology & Innovation',
    tagline: 'Robotics, AI Showcases & Next-Gen Engineering Demos',
    category: 'Technology',
    shortDescription:
      'Dive into live robotics battles, interactive AI installations, AR/VR experiences, and keynote talks from visionary engineers.',
    description:
      'TechFest is the flagship annual technology festival of the campus, uniting inventors, hardware builders, and AI pioneers across three electrifying halls. Experience autonomous drone shows, test student-built spatial computing rigs, attend hands-on micro-workshops, and network with engineering leaders from top tech labs. Whether you are a curious freshman or a final-year researcher, TechFest sparks bold curiosity.',
    date: new Date('2026-12-18T10:00:00Z'),
    time: '10:00 AM – 6:30 PM',
    venue: 'Apple Lab & Innovation Hall, Block B',
    image: '/images/techfest.jpg',
    organizerName: 'Aarav Mehta',
    organizerClub: 'IEEE & Robotics Society',
    organizerEmail: 'techfest@eventease.edu',
    organizerPhone: '+1 (555) 310-4421',
    capacity: 350,
    registeredCount: 284,
    price: 0,
    isFeatured: true,
    isHighlighted: true,
    status: 'upcoming',
    highlights: [
      'Live Autonomous Robotics & Drone Arena',
      'Generative AI & Spatial Computing Experience Zone',
      'Keynote Panel with Alumni Tech Founders',
      'Certificate of Participation & Tech Swag Kits',
    ],
    schedule: [
      { time: '10:00 AM', activity: 'Opening Keynote: Designing Tomorrow’s Intelligence' },
      { time: '11:30 AM', activity: 'Interactive Expo & Robotics Showcase Opens' },
      { time: '02:00 PM', activity: 'AI Hardware & Edge Computing Workshop' },
      { time: '05:00 PM', activity: 'Best Innovation Awards & Networking Mixer' },
    ],
  },
  {
    title: 'Hackathon – Code, Create & Compete',
    tagline: '24 Hours of Rapid Prototyping, Mentorship & Prizes',
    category: 'Hackathon',
    shortDescription:
      'Team up for an adrenaline-fueled 24-hour coding sprint to build real-world apps, solve campus challenges, and win grand prizes.',
    description:
      'Gather your dream squad of designers, developers, and product thinkers for 24 unforgettable hours of building from scratch. With 24/7 mentor lounges, unlimited specialty coffee, midnight snack drops, and cloud credits for every team, Hackathon pushes your creativity to the limit. Pitch your working prototype before an expert panel of founders and VCs.',
    date: new Date('2026-12-22T09:00:00Z'),
    time: '9:00 AM (24-Hour Sprint)',
    venue: 'MCA Lab & Room E-101, Academic Block',
    image: '/images/hackathon.jpg',
    organizerName: 'Maya Lin',
    organizerClub: 'Google Developer Student Club',
    organizerEmail: 'hackathon@eventease.edu',
    organizerPhone: '+1 (555) 310-8832',
    capacity: 240,
    registeredCount: 212,
    price: 0,
    isFeatured: true,
    isHighlighted: true,
    status: 'upcoming',
    highlights: [
      '$5,000+ Prize Pool & Cloud Compute Grants',
      '1-on-1 Mentorship from Senior Engineers',
      'Midnight Ramen Bar & Energy Lounge',
      'Fast-Track Summer Internship Interviews',
    ],
    schedule: [
      { time: '09:00 AM', activity: 'Check-In, Team Formation & Track Reveal' },
      { time: '11:00 AM', activity: 'Hacking Begins + API Workshop' },
      { time: '11:59 PM', activity: 'Midnight Pizza & Mini-Game Break' },
      { time: '09:00 AM (Next Day)', activity: 'Project Submissions & Demo Day Judging' },
    ],
  },
  {
    title: 'Cultural Night – Music, Dance & Celebration',
    tagline: 'Live Indie Bands, Neon Light Shows & Campus Vibes',
    category: 'Cultural',
    shortDescription:
      'An open-air twilight festival bursting with live indie bands, fusion ensembles, glowing stage visuals, and vibrant food pop-ups.',
    description:
      'Under a canopy of twilight spotlights and confetti bursts, Cultural Night brings the entire university together for one magical evening. Enjoy electric performances by campus bands, acoustic duets, international cultural showcases, and a headline DJ set that keeps the amphitheater jumping until midnight.',
    date: new Date('2026-12-27T18:00:00Z'),
    time: '6:00 PM – 11:30 PM',
    venue: 'Main College Auditorium & Open Lawn',
    image: '/images/cultural-night.jpg',
    organizerName: 'Zara Kapoor',
    organizerClub: 'Campus Cultural Collective',
    organizerEmail: 'culture@eventease.edu',
    organizerPhone: '+1 (555) 310-9190',
    capacity: 600,
    registeredCount: 542,
    price: 0,
    isFeatured: true,
    isHighlighted: true,
    status: 'upcoming',
    highlights: [
      'Headline Live Band & Neon Laser Production',
      '14 Student Performance Troupes & Soloists',
      'Artisan Street Food & Glow Merch Village',
      'Instant Photo Booths & Memory Wall',
    ],
    schedule: [
      { time: '06:00 PM', activity: 'Gates Open & Food Bazaar' },
      { time: '07:00 PM', activity: 'Global Fusion Showcase & Acoustic Sets' },
      { time: '08:45 PM', activity: 'Headline Band Performance' },
      { time: '10:15 PM', activity: 'Neon DJ Finale & Confetti Drop' },
    ],
  },
  {
    title: 'Sports Championship – Play With Passion',
    tagline: 'Inter-Departmental Athletics, Basketball & Track Finals',
    category: 'Sports',
    shortDescription:
      'Cheer on powerhouse varsity and intramural athletes competing under stadium floodlights in track, basketball, and futsal finals.',
    description:
      'Feel the roar of the stadium as top departmental squads clash for the Annual Campus Championship Trophy. Featuring high-intensity basketball finals, 4x100m floodlight relay sprints, and electric halftime fan challenges, Sports Championship celebrates grit, teamwork, and unstoppable campus pride.',
    date: new Date('2027-01-08T15:30:00Z'),
    time: '3:30 PM – 9:00 PM',
    venue: 'College Sports Ground & Basketball Court',
    image: '/images/sports-championship.jpg',
    organizerName: 'Jordan Brooks',
    organizerClub: 'Athletics & Varsity Union',
    organizerEmail: 'sports@eventease.edu',
    organizerPhone: '+1 (555) 310-7745',
    capacity: 500,
    registeredCount: 389,
    price: 0,
    isFeatured: true,
    isHighlighted: false,
    status: 'upcoming',
    highlights: [
      'Floodlight Track Relays & Slam Dunk Finals',
      'Live Jumbotron Replay & Crowd Fan Cam',
      'Championship Medals & MVP Trophies',
      'Complimentary Hydration & Fan Jersey Giveaways',
    ],
    schedule: [
      { time: '03:30 PM', activity: 'Opening March & Track Heat Finals' },
      { time: '05:15 PM', activity: 'Futsal Semifinals & Crowd Shootout' },
      { time: '07:00 PM', activity: 'Men’s & Women’s Basketball Grand Finals' },
      { time: '08:30 PM', activity: 'Trophy Presentation & Fireworks' },
    ],
  },
  {
    title: 'Photography Contest – Capture the Moment',
    tagline: 'Golden Hour Campus Photowalk & Visual Storytelling',
    category: 'Photography',
    shortDescription:
      'Grab your DSLR, mirrorless, or smartphone camera to capture candid campus stories and compete for gallery exhibition honors.',
    description:
      'See the campus through a fresh lens! Join fellow visual storytellers for a golden-hour photowalk followed by an interactive editing clinic led by award-winning documentary photographers. Submit your best three frames under themes of Light, Motion, and Community for a chance to be featured in the Spring Print Showcase.',
    date: new Date('2027-01-12T16:00:00Z'),
    time: '4:00 PM – 8:00 PM',
    venue: 'Central Campus Quad & Media Room C-204',
    image: '/images/photography-contest.jpg',
    organizerName: 'Elena Vance',
    organizerClub: 'ShutterBug Visual Arts Club',
    organizerEmail: 'photo@eventease.edu',
    organizerPhone: '+1 (555) 310-5512',
    capacity: 120,
    registeredCount: 94,
    price: 0,
    isFeatured: false,
    isHighlighted: false,
    status: 'upcoming',
    highlights: [
      'Guided Golden-Hour Architectural & Portrait Walk',
      'Color Grading & Composition Masterclass',
      'Top 20 Prints Exhibited in Main Gallery',
      'Camera Gear Vouchers for Top 3 Winners',
    ],
    schedule: [
      { time: '04:00 PM', activity: 'Theme Brief & Lens Check' },
      { time: '04:30 PM', activity: 'Golden-Hour Campus Photowalk' },
      { time: '06:30 PM', activity: 'Live Curation & Editing Clinic' },
      { time: '07:30 PM', activity: 'Final Submission Upload & Refreshments' },
    ],
  },
  {
    title: 'Startup Summit – Ideas Into Reality',
    tagline: 'Founder Keynotes, Live Pitch Arena & Investor Networking',
    category: 'Entrepreneurship',
    shortDescription:
      'Watch bold student founders pitch disruptive ventures to angel investors and learn how to turn dorm-room ideas into funded startups.',
    description:
      'Ready to build the next breakout venture? Startup Summit brings together serial founders, seed-stage investors, and ambitious student builders for an afternoon of candid founder stories, live pitch critiques, and founder-matching roundtables. Bring your pitch deck or simply come soak in the entrepreneurial energy.',
    date: new Date('2027-01-16T11:00:00Z'),
    time: '11:00 AM – 5:30 PM',
    venue: 'Seminar Hall E-102 & Auditorium',
    image: '/images/startup-summit.svg',
    organizerName: 'Rohan Verma',
    organizerClub: 'E-Cell & Venture Lab',
    organizerEmail: 'ventures@eventease.edu',
    organizerPhone: '+1 (555) 310-6620',
    capacity: 280,
    registeredCount: 235,
    price: 0,
    isFeatured: true,
    isHighlighted: false,
    status: 'upcoming',
    highlights: [
      '$10,000 Campus Micro-Grant Pitch Finals',
      'Fireside Chat with Y Combinator Alumni',
      'Co-Founder Speed Networking Session',
      '1-on-1 Legal & Product Strategy Clinics',
    ],
    schedule: [
      { time: '11:00 AM', activity: 'Keynote: From Zero to First 1,000 Users' },
      { time: '01:00 PM', activity: 'Venture Expo & Networking Lunch' },
      { time: '02:30 PM', activity: 'Live Pitch Finals in Main Auditorium' },
      { time: '04:45 PM', activity: 'Grant Awards & Investor Mixer' },
    ],
  },
  {
    title: 'Dance Competition – Feel the Rhythm',
    tagline: 'Hip-Hop Crews, Contemporary Solos & Street Battles',
    category: 'Dance',
    shortDescription:
      'Witness jaw-dropping choreography, high-energy crew face-offs, and freestyle street battles under dazzling stage lighting.',
    description:
      'Feel the bass drop and the floor ignite! Dance Competition – Feel the Rhythm showcases the sharpest campus choreography crews and soloists across hip-hop, contemporary, classical fusion, and popping battles. With professional choreographer judges and interactive crowd voting, every beat counts.',
    date: new Date('2027-01-21T17:30:00Z'),
    time: '5:30 PM – 10:00 PM',
    venue: 'Main College Auditorium',
    image: '/images/dance-competition.jpg',
    organizerName: 'Chloe Diaz',
    organizerClub: 'Kinetic Groove Collective',
    organizerEmail: 'dance@eventease.edu',
    organizerPhone: '+1 (555) 310-3349',
    capacity: 400,
    registeredCount: 368,
    price: 0,
    isFeatured: false,
    isHighlighted: true,
    status: 'upcoming',
    highlights: [
      '8-Crew Synchronized Choreography Showdown',
      '1v1 All-Style Freestyle Cypher Battles',
      'Guest Showcase by Pro Touring Dancers',
      'Audience Live Poll for Fan Favorite Crew',
    ],
    schedule: [
      { time: '05:30 PM', activity: 'Doors Open & Warm-Up Cypher' },
      { time: '06:15 PM', activity: 'Solo & Duet Contemporary Finals' },
      { time: '07:45 PM', activity: 'Crew Championship Showcase' },
      { time: '09:15 PM', activity: 'Freestyle Finals & Winners Crowned' },
    ],
  },
  {
    title: 'Art & Design Exhibition – Unleash Your Creativity',
    tagline: 'Interactive Installations, Digital Art & Live Mural Painting',
    category: 'Art & Design',
    shortDescription:
      'Stroll through curated student galleries featuring vibrant canvases, sculptural works, UI/UX showcases, and live mural painting.',
    description:
      'Step into a kaleidoscope of imagination at the annual Art & Design Exhibition. Featuring over 90 works across oil painting, kinetic sculpture, generative digital art, fashion textiles, and interactive product design, this multi-sensory gallery invites you to meet the artists, try live screen-printing, and vote on the People’s Choice installation.',
    date: new Date('2027-01-25T12:00:00Z'),
    time: '12:00 PM – 7:00 PM',
    venue: 'Design Studio & Room E-104, Arts Block',
    image: '/images/art-exhibition.jpg',
    organizerName: 'Liam Sterling',
    organizerClub: 'Atelier Design Guild',
    organizerEmail: 'art@eventease.edu',
    organizerPhone: '+1 (555) 310-2094',
    capacity: 220,
    registeredCount: 164,
    price: 0,
    isFeatured: false,
    isHighlighted: false,
    status: 'upcoming',
    highlights: [
      '90+ Curated Physical & Digital Artworks',
      'Live Tote-Bag Screen Printing Station',
      'Interactive Projection Mapping Room',
      'Meet-the-Creator Tea & Critique Lounge',
    ],
    schedule: [
      { time: '12:00 PM', activity: 'Gallery Walkthrough & Curator Welcome' },
      { time: '02:00 PM', activity: 'Live Collaborative Canvas & Screen Printing' },
      { time: '04:30 PM', activity: 'Creative Careers & Portfolio Panel' },
      { time: '06:00 PM', activity: 'People’s Choice Awards & Evening Reception' },
    ],
  },
];

async function seedDatabaseIfEmpty() {
  const existingEvents = await Event.countDocuments();
  if (existingEvents > 0) {
    return;
  }

  console.log('Seeding EventEase initial users, events, and registrations...');

  // Create demo Admin and demo Student accounts
  const adminUser = await User.create({
    name: 'Prof. Aria Chen',
    email: 'admin@eventease.edu',
    password: 'Password123!',
    role: 'admin',
    studentId: 'ADMIN-001',
    department: 'Student Affairs & Events Office',
    year: 'Director',
    phone: '+1 (555) 200-1000',
    bio: 'Managing vibrant campus experiences and student-led festivals across EventEase.',
    interests: ['Technology', 'Cultural', 'Entrepreneurship'],
    avatarGradient: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
  });

  const demoStudent = await User.create({
    name: 'Alex Rivera',
    email: 'alex@eventease.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'EE-2026-1042',
    department: 'Computer Science & Design',
    year: '3rd Year',
    phone: '+1 (555) 482-9931',
    bio: 'Full-stack builder, hackathon enthusiast, and campus photography lover.',
    interests: ['Technology', 'Hackathon', 'Photography', 'Cultural'],
    avatarGradient: 'linear-gradient(135deg, #7C3AED 0%, #FF4D8D 100%)',
  });

  const student2 = await User.create({
    name: 'Priya Sharma',
    email: 'priya@eventease.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'EE-2026-1188',
    department: 'Business & Entrepreneurship',
    year: '2nd Year',
    interests: ['Entrepreneurship', 'Dance', 'Cultural'],
    avatarGradient: 'linear-gradient(135deg, #FF4D8D 0%, #FF7A00 100%)',
  });

  const student3 = await User.create({
    name: 'Marcus Cole',
    email: 'marcus@eventease.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'EE-2026-1295',
    department: 'Mechanical Engineering',
    year: '4th Year',
    interests: ['Sports', 'Technology', 'Art & Design'],
    avatarGradient: 'linear-gradient(135deg, #2563EB 0%, #FF7A00 100%)',
  });

  // Also add one completed past event so student event history is rich
  const pastEvent = {
    title: 'Orientation Glow Mixer – Campus Kickoff',
    tagline: 'Icebreakers, Club Fair & Neon Welcome Party',
    category: 'Cultural',
    shortDescription:
      'Welcoming incoming and returning students with live music, student club booths, and glow-in-the-dark lawn games.',
    description:
      'Our semester kickoff mixer brought together over 400 students across 30 campus clubs for an unforgettable welcome celebration.',
    date: new Date('2026-09-10T17:00:00Z'),
    time: '5:00 PM – 9:00 PM',
    venue: 'College Quadrangle & Room E-101',
    image: '/images/about-campus.jpg',
    organizerName: 'Campus Student Council',
    organizerClub: 'Student Union',
    organizerEmail: 'union@eventease.edu',
    organizerPhone: '+1 (555) 310-1010',
    capacity: 450,
    registeredCount: 420,
    price: 0,
    isFeatured: false,
    isHighlighted: false,
    status: 'completed',
    highlights: ['30+ Student Club Booths', 'Live Acoustic Lounge', 'Free Campus Welcome Kits'],
    schedule: [
      { time: '05:00 PM', activity: 'Club Expo & Welcome Check-In' },
      { time: '07:00 PM', activity: 'Glow Lawn Games & Music' },
    ],
  };

  const createdEvents = await Event.insertMany(
    [...seedEventsData, pastEvent].map((ev) => ({
      ...ev,
      slug: ev.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      createdBy: adminUser._id,
    }))
  );

  // Seed initial registrations for demoStudent & peers
  await Registration.create([
    {
      event: createdEvents[0]._id, // TechFest
      user: demoStudent._id,
      fullName: demoStudent.name,
      email: demoStudent.email,
      studentId: demoStudent.studentId,
      department: demoStudent.department,
      phone: demoStudent.phone,
      status: 'Confirmed',
      ticketCode: 'EE-TECH-2041',
    },
    {
      event: createdEvents[1]._id, // Hackathon
      user: demoStudent._id,
      fullName: demoStudent.name,
      email: demoStudent.email,
      studentId: demoStudent.studentId,
      department: demoStudent.department,
      teamName: 'PixelPulse',
      status: 'Confirmed',
      ticketCode: 'EE-HACK-8812',
    },
    {
      event: createdEvents[2]._id, // Cultural Night
      user: demoStudent._id,
      fullName: demoStudent.name,
      email: demoStudent.email,
      studentId: demoStudent.studentId,
      department: demoStudent.department,
      status: 'Pending',
      ticketCode: 'EE-CULT-5530',
    },
    {
      event: createdEvents[8]._id, // Past Orientation Mixer
      user: demoStudent._id,
      fullName: demoStudent.name,
      email: demoStudent.email,
      studentId: demoStudent.studentId,
      department: demoStudent.department,
      status: 'Attended',
      ticketCode: 'EE-KICK-1009',
    },
    {
      event: createdEvents[5]._id, // Startup Summit
      user: student2._id,
      fullName: student2.name,
      email: student2.email,
      studentId: student2.studentId,
      department: student2.department,
      teamName: 'NovaLaunch',
      status: 'Confirmed',
      ticketCode: 'EE-STRT-3411',
    },
    {
      event: createdEvents[3]._id, // Sports Championship
      user: student3._id,
      fullName: student3.name,
      email: student3.email,
      studentId: student3.studentId,
      department: student3.department,
      status: 'Confirmed',
      ticketCode: 'EE-SPRT-7720',
    },
  ]);

  await ContactMessage.create([
    {
      fullName: 'Nadia Foster',
      email: 'nadia.foster@campus.edu',
      subject: 'Club Partnership for TechFest',
      message: 'Hi EventEase team! Our AI Research Club would love to host a demo booth at TechFest.',
      status: 'New',
    },
  ]);

  console.log('Seed completed successfully.');
}

module.exports = { seedDatabaseIfEmpty };
