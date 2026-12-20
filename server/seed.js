import bcrypt from 'bcryptjs';

// Passwords for the two demo accounts. They are not shown on the pages or in the server log.
const DEMO_USER_PASSWORD = 'Slbtp-lLfL_oCd_cTl';
const DEMO_ADMIN_PASSWORD = 'Slbtp-8C9qSFYUH4ro';

export const PLACE_CATEGORIES = [
  'Historical Places',
  'Parks & Gardens',
  'Temples',
  'Waterfalls',
  'Museums',
  'Adventure Spots',
];

export const BUSINESS_CATEGORIES = [
  'Restaurants & Cafes',
  'Hotels & Homestays',
  'Local Shops',
  'Handicraft Stores',
  'Travel & Tours',
  'Local Transport',
];

const daysAgo = (days, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 20, 0, 0);
  return date.toISOString();
};

const mapLink = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const places = [
  {
    name: 'Mysore Palace',
    category: 'Historical Places',
    location: 'Sayyaji Rao Road, Agrahara, Mysuru, Karnataka',
    description:
      'A grand Indo-Saracenic palace and the royal seat of the Wadiyars, famous for its carved rosewood doors, stained-glass halls and thousands of lights on Sunday evenings.',
    long_description:
      'Mysore Palace is the heart of the city and one of India’s most visited monuments. The present structure was completed in 1912 for Maharaja Krishnaraja Wadiyar IV and blends Hindu, Muslim, Rajput and Gothic styles.\n\nInside, the Durbar Hall, Kalyana Mantapa and royal portrait galleries hold a rich collection of paintings, weapons, jewellery and royal furniture. On Sunday evenings and public holidays the entire facade is lit with more than 90,000 bulbs, a sight that draws crowds to the surrounding gardens.\n\nAllow at least two hours for the audio-guided tour. Carry socks if you plan to visit the palace temple, and leave large bags at the free cloakroom near the entrance.',
    image_url: '/images/mysore-palace.webp',
    opening_hours: '10:00 AM – 5:30 PM · Illumination: 7:00 PM – 9:45 PM (Sundays & holidays)',
    entry_fee: '₹70 adults · ₹30 children · ₹30 students (Indian nationals)',
    best_time: 'October to March; Dussehra season is spectacular',
    highlights: 'Durbar Hall, Kalyana Mantapa, royal collections, Sunday illumination',
    map_link: mapLink('Mysore Palace Mysuru'),
    featured: 1,
    created_at: daysAgo(80),
  },
  {
    name: 'Chamundeshwari Temple',
    category: 'Temples',
    location: 'Chamundi Hill, Mysuru, Karnataka',
    description:
      'A revered hilltop temple dedicated to Goddess Chamundeshwari, with sweeping views of Mysuru and the famous Nandi statue on the way up.',
    long_description:
      'Perched on Chamundi Hill, about 13 km from the city centre, this ancient temple is one of the most important Shakti Peethas in Karnataka. The deity, Goddess Chamundeshwari, is the family goddess of the Mysuru royal family.\n\nThe climb by road or by the 1,000 stone steps is part of the experience. Halfway up stands a 4.8-metre monolith of Nandi, carved from a single piece of black granite. At the top, the temple gopuram and the cool breeze make the early morning trip worthwhile.\n\nWeekends and festival days are busy. Visit at sunrise for a quiet darshan and clear views over the city and the KRS reservoir.',
    image_url: '/images/chamundi-temple.webp',
    opening_hours: '7:30 AM – 2:00 PM · 3:30 PM – 6:00 PM · 5:30 PM – 9:00 PM',
    entry_fee: 'Free entry · Special darshan tickets available',
    best_time: 'Early morning or sunset; Ashada Fridays are busy',
    highlights: 'Hilltop city views, 1,000-step climb, ancient Nandi monolith',
    map_link: mapLink('Chamundeshwari Temple Chamundi Hill Mysuru'),
    featured: 1,
    created_at: daysAgo(76),
  },
  {
    name: 'Brindavan Gardens',
    category: 'Parks & Gardens',
    location: 'Krishnarajasagara (KRS), Mandya district · 25 km from Mysuru',
    description:
      'Terraced Mughal-style gardens beside the KRS Dam, famous for their illuminated musical fountain and evening walks.',
    long_description:
      'Brindavan Gardens spreads over 60 acres below the Krishnaraja Sagar Dam across the Kaveri. Laid out in 1932, the gardens are designed in a symmetrical Mughal style with terraces, topiary, fountains and a long central water channel.\n\nThe main attraction is the musical fountain, where water, light and music move together after sunset. Boating on the reservoir and a walk along the dam are popular in the cooler hours.\n\nThe gardens are about a 45-minute drive from Mysuru city. Plan to arrive in the late afternoon so you can see the gardens in daylight and stay for the first fountain show.',
    image_url: '/images/brindavan-gardens.webp',
    opening_hours: '6:00 AM – 8:00 PM · Musical fountain shows every evening',
    entry_fee: '₹15 adults · ₹5 children',
    best_time: 'Evening, around 6:00 PM onward',
    highlights: 'Musical fountain, terraced lawns, boating, KRS Dam viewpoint',
    map_link: mapLink('Brindavan Gardens KRS Mysuru'),
    featured: 1,
    created_at: daysAgo(70),
  },
  {
    name: 'Karanji Lake Nature Park',
    category: 'Parks & Gardens',
    location: 'Nazarbad, near Mysuru Zoo, Mysuru, Karnataka',
    description:
      'A peaceful urban lake and nature park with a walk-through aviary, butterfly park and boating, ideal for a slow family morning.',
    long_description:
      'Karanji Lake is a 90-acre nature park tucked behind the Mysuru Zoo. It is a great place to slow down, watch birds and let children explore the walk-through aviary, home to dozens of species in a large netted enclosure.\n\nA raised walkway loops around the lake, with shaded benches and viewing decks. The butterfly park and boating jetty are a short walk from the entrance. Morning visits are best for birdwatching and cool weather.\n\nThe park is closed on Tuesdays. Combine it with a zoo visit or a quiet lunch nearby for a relaxed family day.',
    image_url: '/images/karanji-lake.webp',
    opening_hours: '8:30 AM – 5:30 PM (closed on Tuesdays)',
    entry_fee: '₹10 adults · ₹5 children · boating charged separately',
    best_time: 'Morning, October to February',
    highlights: 'Walk-through aviary, butterfly park, boating, lakeside walk',
    map_link: mapLink('Karanji Lake Nature Park Mysuru'),
    featured: 0,
    created_at: daysAgo(64),
  },
  {
    name: 'Mysuru Zoo',
    category: 'Parks & Gardens',
    location: 'Indira Nagar, Mysuru, Karnataka',
    description:
      'One of India’s oldest and best-loved zoos, home to tigers, elephants, giraffes and a huge variety of birds in shaded, leafy enclosures.',
    long_description:
      'Sri Chamarajendra Zoological Gardens, simply called Mysuru Zoo, was started in 1892 by Maharaja Chamarajendra Wadiyar. Today it is known for its green, well-shaded layout and active conservation and breeding programmes.\n\nHighlights include the tiger and lion enclosures, the elephant camp, the giraffe and hippo areas, and a large walk-in aviary. The zoo also runs a rescue centre and a butterfly garden.\n\nPaths are mostly flat and stroller-friendly. Plan for two to three hours, carry water and visit on a weekday morning to avoid the biggest crowds. The zoo is closed on Tuesdays.',
    image_url: '/images/mysuru-zoo.webp',
    opening_hours: '8:30 AM – 5:30 PM (closed on Tuesdays)',
    entry_fee: '₹100 adults · ₹50 children · ₹20 senior citizens',
    best_time: 'Weekday mornings, October to March',
    highlights: 'Tiger & elephant enclosures, bird aviary, rescue centre, Karanji Lake nearby',
    map_link: mapLink('Mysuru Zoo Karnataka'),
    featured: 0,
    created_at: daysAgo(58),
  },
  {
    name: 'Mysuru Rail Museum',
    category: 'Museums',
    location: 'Krishnaraja Mohalla, near Mysuru Railway Station, Mysuru',
    description:
      'An open-air railway museum with royal coaches, vintage steam engines and a toy train that delights children and rail fans alike.',
    long_description:
      'The Mysuru Rail Museum displays the royal history of the Mysore State Railway. Its star attraction is the restored royal saloon of the Maharaja of Mysuru, complete with a dining car, bedroom and bathroom.\n\nOutside, vintage steam locomotives, cranes and coaches sit along garden paths. The gallery holds old photographs, lamps, signals, clocks and ticket printing machines.\n\nA battery-operated toy train circles the garden every few minutes. It is a fun, low-cost stop for families and can easily be paired with a walk through the old market area.',
    image_url: '/images/rail-museum.webp',
    opening_hours: '9:00 AM – 5:00 PM (open all days)',
    entry_fee: '₹20 adults · ₹10 children',
    best_time: 'Late afternoon, October to March',
    highlights: 'Royal saloon, vintage locomotives, toy train ride, railway memorabilia',
    map_link: mapLink('Mysuru Rail Museum'),
    featured: 0,
    created_at: daysAgo(50),
  },
  {
    name: 'Abbey Falls',
    category: 'Waterfalls',
    location: 'Madikeri, Kodagu (Coorg), Karnataka',
    description:
      'A spectacular monsoon waterfall tumbling into a rocky gorge amid coffee and spice plantations, reached by a short walk through a hanging bridge.',
    long_description:
      'Abbey Falls, about 4 km from Madikeri town, is one of Coorg’s best-known natural attractions. The Kaveri’s tributary drops nearly 21 metres over rocks, surrounded by thick forest and coffee estates.\n\nA short walk from the entrance leads to a hanging bridge and viewing platforms. In the monsoon the falls are at full strength and the spray is refreshing; in summer the flow is gentler but the walk is easier.\n\nThe path can be slippery in the rain, so wear shoes with good grip. Visit early in the morning to enjoy the sound of the water before the tour buses arrive.',
    image_url: '/images/abbey-falls.webp',
    opening_hours: '9:00 AM – 5:00 PM',
    entry_fee: '₹30 per person · parking charged separately',
    best_time: 'June to September for a full flow; early mornings for fewer crowds',
    highlights: 'Hanging bridge, coffee estate walk, viewing decks, photography',
    map_link: mapLink('Abbey Falls Madikeri'),
    featured: 1,
    created_at: daysAgo(44),
  },
  {
    name: 'Dubare Elephant Camp',
    category: 'Adventure Spots',
    location: 'Nanjarayapatna, Kodagu (Coorg), Karnataka',
    description:
      'A forest camp on the banks of the Kaveri where you can watch elephants being cared for, take a coracle ride and try river rafting in season.',
    long_description:
      'Dubare Elephant Camp is a forest department camp on the banks of the Kaveri, about 30 km from Madikeri. It is home to rescued and camp elephants cared for by trained mahouts.\n\nVisitors can watch the elephants being fed and bathed, and join a guided interaction session. The river adds its own adventure: coracle rides, kayaking and rafting when the water level is suitable.\n\nActivities run on fixed timings and depend on weather and the forest department’s schedule. Reach by 9:00 AM, book your activity at the counter, and carry a change of clothes in case you get splashed.',
    image_url: '/images/dubare-camp.webp',
    opening_hours: '9:00 AM – 5:00 PM · activities depend on weather',
    entry_fee: 'Entry free · elephant interaction and rafting charged separately',
    best_time: 'October to March; rafting is best just after the monsoon',
    highlights: 'Elephant interaction, river rafting, coracle rides, forest nature walk',
    map_link: mapLink('Dubare Elephant Camp Coorg'),
    featured: 0,
    created_at: daysAgo(38),
  },
  {
    name: 'Talakaveri',
    category: 'Temples',
    location: 'Brahmagiri Hills, Bhagamandala, Kodagu, Karnataka',
    description:
      'The sacred birthplace of the River Kaveri, set high in the Brahmagiri Hills with a small hilltop temple and panoramic misty views.',
    long_description:
      'Talakaveri sits at about 1,276 metres on the Brahmagiri Hills and is believed to be the source of the River Kaveri. A small temple dedicated to Goddess Kaveriamma stands beside the sacred spring, where water is said to rise on the auspicious Tula Sankramana day.\n\nThe temple is about 48 km from Madikeri and the drive winds through forests, coffee estates and misty hills. The viewpoint behind the temple looks out over the Western Ghats and is especially beautiful at sunrise.\n\nCarry a light jacket, as the hilltop can be cool and windy even in summer. Combine the visit with Bhagamandala temple and a local Kodava lunch on the way back.',
    image_url: '/images/talakaveri.webp',
    opening_hours: '6:00 AM – 8:00 PM',
    entry_fee: 'Free entry',
    best_time: 'Sunrise on a clear day; Tula Sankramana festival',
    highlights: 'Kaveri spring, Brahmagiri viewpoint, hilltop temple, misty ghats',
    map_link: mapLink('Talakaveri Coorg'),
    featured: 0,
    created_at: daysAgo(30),
  },
  {
    name: "St. Philomena Church",
    category: "Historical Places",
    location: "Lashkar Mohalla, Mysuru, Karnataka",
    description: "One of the tallest churches in Asia, built in Neo-Gothic style with twin spires and beautiful stained-glass windows.",
    long_description: "St. Philomena Church is a landmark of Mysuru and one of the largest churches in India. Built in 1936 in Neo-Gothic style, it features twin spires rising to about 175 feet and colourful stained-glass windows depicting scenes from the life of Christ.\n\nThe church is peaceful inside and photogenic outside, especially in the evening light. It is a short walk from the Mysuru Railway Station and easy to combine with a city walk.\n\nDress modestly when entering. Photography is allowed outside; be respectful during services.",
    image_url: "/images/mysore-palace.webp",
    opening_hours: "8:00 AM - 6:00 PM",
    entry_fee: "Free entry",
    best_time: "Morning or late afternoon",
    highlights: "Neo-Gothic twin spires, stained-glass windows, peaceful interior",
    map_link: "https://www.google.com/maps/search/?api=1&query=St%20Philomena%20Church%20Mysuru",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Jaganmohan Palace Art Gallery",
    category: "Museums",
    location: "Chamrajpura, Mysuru, Karnataka",
    description: "A royal palace turned art gallery housing paintings, artefacts and the famous Mysore school of art.",
    long_description: "Jaganmohan Palace served as the royal residence before Mysore Palace was completed. Today it is an art gallery with a rich collection of paintings, including works by Raja Ravi Varma, and royal artefacts.\n\nThe palace architecture itself is worth a visit, with its ornate facade and durbar hall. It is centrally located and easy to reach on foot from the main market.\n\nAllow about an hour. Combine it with a walk through Devaraja Market nearby.",
    image_url: "/images/rail-museum.webp",
    opening_hours: "8:30 AM - 5:00 PM",
    entry_fee: "20 INR adults, 10 INR children",
    best_time: "Morning, October to March",
    highlights: "Raja Ravi Varma paintings, royal durbar hall, Mysore school of art",
    map_link: "https://www.google.com/maps/search/?api=1&query=Jaganmohan%20Palace%20Art%20Gallery%20Mysuru",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Ranganathittu Bird Sanctuary",
    category: "Parks & Gardens",
    location: "Srirangapatna, Mandya district, 16 km from Mysuru",
    description: "A riverine bird sanctuary on the Kaveri, famous for boat rides among nesting birds and crocodiles.",
    long_description: "Ranganathittu is the largest bird sanctuary in Karnataka, spread over small islands on the Kaveri. It is home to painted storks, pelicans, ibises and mugger crocodiles.\n\nBoat rides take you close to the nesting colonies and are the highlight of the visit. Early morning and late afternoon are best for bird activity.\n\nIt is about a 30-minute drive from Mysuru. Carry binoculars and a hat. The sanctuary is closed during the peak monsoon for safety.",
    image_url: "/images/karanji-lake.webp",
    opening_hours: "8:30 AM - 5:30 PM",
    entry_fee: "75 INR adults, 25 INR children, boating charged separately",
    best_time: "November to June, early morning",
    highlights: "Boat rides, painted storks, pelicans, mugger crocodiles",
    map_link: "https://www.google.com/maps/search/?api=1&query=Ranganathittu%20Bird%20Sanctuary%20Srirangapatna",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Nagarhole National Park",
    category: "Adventure Spots",
    location: "Kodagu and Mysuru districts, Karnataka",
    description: "A dense forest reserve known for tigers, elephants and rich birdlife, with jeep safaris through teak and rosewood forests.",
    long_description: "Nagarhole, also called Rajiv Gandhi National Park, is part of the Nilgiri Biosphere Reserve. Its forests of teak, rosewood and sandalwood shelter tigers, leopards, elephants, gaur and over 250 bird species.\n\nJeep safaris run in the early morning and late afternoon. The Kabini backwaters on the park edge are a great place to spot elephants and water birds.\n\nBook safaris in advance through the forest department. Stay at a lodge near Kabini for the best experience. Carry binoculars and a light jacket for the morning ride.",
    image_url: "/images/dubare-camp.webp",
    opening_hours: "6:00 AM - 6:00 PM, safaris on fixed timings",
    entry_fee: "Entry and safari charged separately",
    best_time: "October to May, summer for tiger sightings",
    highlights: "Tiger and elephant safaris, Kabini backwaters, rich birdlife",
    map_link: "https://www.google.com/maps/search/?api=1&query=Nagarhole%20National%20Park%20Karnataka",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Iruppu Falls",
    category: "Waterfalls",
    location: "Brahmagiri range, Kodagu, Karnataka",
    description: "A sacred waterfall on the Lakshmana Tirtha river, reached by a forest walk through the Brahmagiri hills.",
    long_description: "Iruppu Falls is a beautiful waterfall in the Brahmagiri range, about 48 km from Madikeri. The water cascades down in stages and the pool at the base is a refreshing spot.\n\nThe falls are sacred, linked to the Ramayana, and a small temple stands nearby. The walk from the entrance through the forest takes about 15 minutes.\n\nVisit after the monsoon for the best flow. Wear shoes with good grip and carry water. The path can be slippery in the rain.",
    image_url: "/images/abbey-falls.webp",
    opening_hours: "8:00 AM - 5:00 PM",
    entry_fee: "30 INR per person, parking charged separately",
    best_time: "June to November for a full flow",
    highlights: "Forest walk, sacred temple, multi-stage falls, photography",
    map_link: "https://www.google.com/maps/search/?api=1&query=Iruppu%20Falls%20Coorg",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Madikeri Fort",
    category: "Historical Places",
    location: "Madikeri, Kodagu, Karnataka",
    description: "A 17th-century fort with a palace, a chapel, a museum and sweeping views over Madikeri town.",
    long_description: "Madikeri Fort sits on a ridge above the town and offers panoramic views of the surrounding hills. Built in the 17th century and later rebuilt by Tipu Sultan, it houses a palace, a small museum and an old chapel.\n\nThe fort is a calm place to walk and learn about Coorg history. The museum has a modest collection of weapons and coins.\n\nVisit in the morning or late afternoon for the best light and views. Combine with Raja Seat and Abbey Falls for a full Madikeri day.",
    image_url: "/images/talakaveri.webp",
    opening_hours: "10:00 AM - 5:30 PM, closed on Mondays",
    entry_fee: "Free entry, museum ticket separate",
    best_time: "Morning or late afternoon, October to March",
    highlights: "Hilltop views, palace, small museum, old chapel",
    map_link: "https://www.google.com/maps/search/?api=1&query=Madikeri%20Fort%20Coorg",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
];

const businesses = [
  {
    name: 'Hotel Mylari',
    category: 'Restaurants & Cafes',
    location: 'Nazarbad, Mysuru',
    address: '7th Cross, Nazarbad, Mysuru, Karnataka 570010',
    description:
      'A beloved neighbourhood eatery serving soft, ghee-rich Mysore masala dosas with coconut chutney since the 1930s. Come early; the queue moves fast.',
    image_url: '/images/restaurant.webp',
    phone: '+91 90000 10001',
    email: 'hello@hotelmylari.in',
    opening_hours: '7:00 AM – 9:30 PM (closed on Wednesdays)',
    map_link: mapLink('Hotel Mylari Nazarbad Mysuru'),
    featured: 1,
    created_at: daysAgo(75),
  },
  {
    name: 'The Green Leaf Cafe',
    category: 'Restaurants & Cafes',
    location: 'Gokulam, Mysuru',
    address: 'No. 12, Contour Road, Gokulam 3rd Stage, Mysuru, Karnataka 570002',
    description:
      'A leafy garden cafe popular with travellers and students for filter coffee, wood-fired pizzas, all-day breakfast and slow afternoons.',
    image_url: '/images/cafe.webp',
    phone: '+91 90000 10002',
    email: 'hello@greenleafcafe.in',
    opening_hours: '8:00 AM – 10:30 PM',
    map_link: mapLink('The Green Leaf Cafe Gokulam Mysuru'),
    featured: 1,
    created_at: daysAgo(71),
  },
  {
    name: 'Namma Ooru Tiffin House',
    category: 'Restaurants & Cafes',
    location: 'Lakshmipuram, Mysuru',
    address: '3rd Main Road, Lakshmipuram, Mysuru, Karnataka 570004',
    description:
      'A family-run tiffin room serving hot idlis, vadas, set dosa and filter coffee on banana leaves at honest prices.',
    image_url: '/images/tiffin.webp',
    phone: '+91 90000 10003',
    email: 'nammaoorutiffin@gmail.com',
    opening_hours: '6:30 AM – 10:00 PM',
    map_link: mapLink('Namma Ooru Tiffin House Lakshmipuram Mysuru'),
    featured: 0,
    created_at: daysAgo(66),
  },
  {
    name: 'Heritage Courtyard Mysuru',
    category: 'Hotels & Homestays',
    location: 'Agrahara, Mysuru',
    address: 'Near Palace North Gate, Agrahara, Mysuru, Karnataka 570001',
    description:
      'A restored heritage bungalow turned boutique hotel with a courtyard pool, spacious rooms and a rooftop view of the palace.',
    image_url: '/images/hotel.webp',
    phone: '+91 90000 10004',
    email: 'stay@heritagecourtyard.in',
    opening_hours: '24-hour reception · Check-in 2:00 PM, check-out 11:00 AM',
    map_link: mapLink('Heritage Courtyard Mysuru Agrahara'),
    featured: 1,
    created_at: daysAgo(61),
  },
  {
    name: 'Coorg Cloud Estate Stay',
    category: 'Hotels & Homestays',
    location: 'Suntikoppa, Kodagu',
    address: 'Nakoor Estate Road, Suntikoppa, Kodagu, Karnataka 571237',
    description:
      'A peaceful plantation bungalow surrounded by coffee bushes and cardamom, with home-cooked Kodava meals and guided estate walks.',
    image_url: '/images/homestay.webp',
    phone: '+91 90000 10005',
    email: 'book@coorgcloudstay.in',
    opening_hours: 'Check-in 1:00 PM · Check-out 11:00 AM',
    map_link: mapLink('Coorg Cloud Estate Stay Suntikoppa'),
    featured: 1,
    created_at: daysAgo(56),
  },
  {
    name: 'Devaraja Market',
    category: 'Local Shops',
    location: 'Sayyaji Rao Road, Mysuru',
    address: 'Devaraja Mohalla, Sayyaji Rao Road, Mysuru, Karnataka 570001',
    description:
      'A 130-year-old market bursting with flowers, fruits, spices, silk and sandalwood. A great place to meet local traders and pick up gifts.',
    image_url: '/images/market.webp',
    phone: '+91 90000 10006',
    email: 'devarajamarket.office@gmail.com',
    opening_hours: '6:00 AM – 9:00 PM',
    map_link: mapLink('Devaraja Market Mysuru'),
    featured: 1,
    created_at: daysAgo(52),
  },
  {
    name: 'Mysuru Spice & Handloom House',
    category: 'Local Shops',
    location: 'Devaraja Mohalla, Mysuru',
    address: 'Shop 14, Dufferin Clock Tower Road, Mysuru, Karnataka 570001',
    description:
      'A family-run store for single-origin Coorg coffee, hand-pounded spices, Mysore silk and handmade soaps sourced from nearby farms.',
    image_url: '/images/spices.webp',
    phone: '+91 90000 10007',
    email: 'shop@mysuruspicehouse.in',
    opening_hours: '9:30 AM – 9:00 PM',
    map_link: mapLink('Dufferin Clock Tower Devaraja Market Mysuru'),
    featured: 0,
    created_at: daysAgo(46),
  },
  {
    name: 'Channapatna Woodcraft Studio',
    category: 'Handicraft Stores',
    location: 'Channapatna, Ramanagara district',
    address: 'Toy Town Main Road, Channapatna, Karnataka 571501',
    description:
      'Watch artisans turn soft ivory wood into lacquered toys and dolls, then pick up safe, natural-dye pieces straight from the workshop.',
    image_url: '/images/handicraft.webp',
    phone: '+91 90000 10008',
    email: 'hello@channapatnawoodcraft.in',
    opening_hours: '9:30 AM – 7:30 PM',
    map_link: mapLink('Channapatna Toy Town Karnataka'),
    featured: 1,
    created_at: daysAgo(40),
  },
  {
    name: 'Kaveri Silk & Crafts',
    category: 'Handicraft Stores',
    location: 'Vijayanagar, Mysuru',
    address: 'No. 28, Sahukar Chennaiah Road, Vijayanagar 2nd Stage, Mysuru, Karnataka 570017',
    description:
      'Authentic Mysore silk sarees, handwoven cotton stoles and local crafts, with a small weaving demo for visitors.',
    image_url: '/images/silk.webp',
    phone: '+91 90000 10009',
    email: 'care@kaverisilkcrafts.in',
    opening_hours: '10:00 AM – 8:30 PM (closed on Sundays)',
    map_link: mapLink('Vijayanagar 2nd Stage Mysuru'),
    featured: 0,
    created_at: daysAgo(34),
  },
  {
    name: 'Kodagu Trails Travel Desk',
    category: 'Travel & Tours',
    location: 'Madikeri, Kodagu',
    address: 'Near KSRTC Bus Stand, Madikeri, Kodagu, Karnataka 571201',
    description:
      'A local trip planner for curated Coorg itineraries, guided plantation walks, homestay bookings and small-group treks.',
    image_url: '/images/travel.webp',
    phone: '+91 90000 10010',
    email: 'plan@kodagutrails.in',
    opening_hours: '8:00 AM – 8:00 PM',
    map_link: mapLink('KSRTC Bus Stand Madikeri'),
    featured: 1,
    created_at: daysAgo(26),
  },
  {
    name: 'Namma Cabs Mysuru',
    category: 'Local Transport',
    location: 'Mysuru city',
    address: 'Citywide pick-up · Palace, station and hotel transfers · Mysuru 570001',
    description:
      'Reliable local cabs, auto rickshaws and airport transfers run by drivers who know every shortcut and the best food stops.',
    image_url: '/images/transport.webp',
    phone: '+91 90000 10011',
    email: 'booking@nammacabs.in',
    opening_hours: '24 x 7',
    map_link: mapLink('Mysuru Railway Station'),
    featured: 0,
    created_at: daysAgo(19),
  },
  {
    name: 'Coorg Explorer Bike Rentals',
    category: 'Local Transport',
    location: 'Madikeri, Kodagu',
    address: 'General Thimayya Road, Madikeri, Kodagu, Karnataka 571201',
    description:
      'Well-maintained scooters and motorcycles for exploring the misty roads of Coorg, with helmets, route maps and roadside support.',
    image_url: '/images/bike.webp',
    phone: '+91 90000 10012',
    email: 'ride@coogrexplorer.in',
    opening_hours: '7:00 AM – 9:00 PM',
    map_link: mapLink('Madikeri Kodagu Karnataka'),
    featured: 0,
    created_at: daysAgo(12),
  },
  {
    name: "Mysore Sandal Soap Factory Store",
    category: "Local Shops",
    location: "Yadavagiri, Mysuru",
    address: "Government Soap Factory, Yadavagiri, Mysuru, Karnataka 570020",
    description: "The home of the famous Mysore Sandal Soap, with a factory store selling sandalwood soaps, oils and gift packs.",
    image_url: "/images/market.webp",
    phone: "+91 90000 20001",
    email: "store@myssoaps.in",
    opening_hours: "9:30 AM - 6:30 PM, closed on Sundays",
    map_link: "https://www.google.com/maps/search/?api=1&query=Mysore%20Sandal%20Soap%20Factory%20Yadavagiri%20Mysuru",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Coorg Coffee Works",
    category: "Local Shops",
    location: "Madikeri, Kodagu",
    address: "General Thimayya Road, Madikeri, Kodagu, Karnataka 571201",
    description: "Freshly roasted Coorg coffee beans, ground coffee and chicory blends, sourced directly from local estates.",
    image_url: "/images/spices.webp",
    phone: "+91 90000 20002",
    email: "hello@coorgcoffeeworks.in",
    opening_hours: "9:00 AM - 8:00 PM",
    map_link: "https://www.google.com/maps/search/?api=1&query=Coorg%20Coffee%20Works%20Madikeri",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Raja Seat View Cafe",
    category: "Restaurants & Cafes",
    location: "Raja Seat, Madikeri",
    address: "Raja Seat Road, Madikeri, Kodagu, Karnataka 571201",
    description: "A hilltop cafe near Raja Seat with filter coffee, snacks and a wide view of the Coorg valleys.",
    image_url: "/images/cafe.webp",
    phone: "+91 90000 20003",
    email: "hello@rajasseatcafe.in",
    opening_hours: "8:00 AM - 9:00 PM",
    map_link: "https://www.google.com/maps/search/?api=1&query=Raja%20Seat%20Madikeri",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Kodagu Heritage Homestay",
    category: "Hotels & Homestays",
    location: "Virajpet, Kodagu",
    address: "Kodagu Heritage Estate, Virajpet, Kodagu, Karnataka 571218",
    description: "A plantation homestay with wooden cottages, home-cooked Kodava meals and guided estate walks.",
    image_url: "/images/homestay.webp",
    phone: "+91 90000 20004",
    email: "stay@kodaguheritage.in",
    opening_hours: "Check-in 1:00 PM, Check-out 11:00 AM",
    map_link: "https://www.google.com/maps/search/?api=1&query=Virajpet%20Kodagu%20Karnataka",
    featured: 1,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Mysuru City Cabs",
    category: "Local Transport",
    location: "Mysuru city",
    address: "Citywide pick-up, Mysuru Railway Station and Palace transfers",
    description: "Reliable cabs, auto rickshaws and airport transfers with courteous local drivers.",
    image_url: "/images/transport.webp",
    phone: "+91 90000 20005",
    email: "book@mysurucitycabs.in",
    opening_hours: "24 x 7",
    map_link: "https://www.google.com/maps/search/?api=1&query=Mysuru%20Railway%20Station",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
  {
    name: "Coorg Spice Garden",
    category: "Handicraft Stores",
    location: "Kushalnagar, Kodagu",
    address: "NH-275, Kushalnagar, Kodagu, Karnataka 571234",
    description: "A small garden store selling single-origin spices, handmade soaps and local crafts sourced from nearby farms.",
    image_url: "/images/handicraft.webp",
    phone: "+91 90000 20006",
    email: "hello@coorgspicegarden.in",
    opening_hours: "9:00 AM - 7:00 PM",
    map_link: "https://www.google.com/maps/search/?api=1&query=Kushalnagar%20Kodagu%20Karnataka",
    featured: 0,
    created_at: daysAgo(1, 10),
  },
];

const users = [
  { name: 'Ananya Rao', email: 'demo@slbtp.in', phone: '+91 98450 10001', password: DEMO_USER_PASSWORD, days: 70 },
  { name: 'Rohan Shetty', email: 'rohan.shetty@example.com', phone: '+91 98450 10002', password: 'Slbtp-Z1hLMbxhdKQ0', days: 62 },
  { name: 'Meera Nair', email: 'meera.nair@example.com', phone: '+91 98450 10003', password: 'Slbtp-y1uASmdDdE0P', days: 55 },
  { name: 'Kiran Kumar', email: 'kiran.kumar@example.com', phone: '+91 98450 10004', password: 'Slbtp-VvruF16rCldD', days: 48 },
  { name: 'Sneha Patel', email: 'sneha.patel@example.com', phone: '+91 98450 10005', password: 'Slbtp-znGJa1JjXR9t', days: 36 },
  { name: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '+91 98450 10006', password: 'Slbtp-INn5P9ynO7-E', days: 25 },
];

// [placeIndex, userIndex, rating, comment, daysAgo]
const placeReviews = [
  [0, 0, 5, 'Took my parents here on a Sunday. The lights at 7 PM made their day. A must-see in Mysuru.', 9],
  [0, 1, 5, 'The palace is even more beautiful in person. Go on a Sunday evening for the illumination and keep at least two hours for the tour.', 6],
  [0, 2, 4, 'Well organised entry and audio guide. It gets crowded by 11 AM, so arrive early.', 14],
  [0, 3, 5, 'Every corner has a story. The Durbar Hall and stained-glass ceiling are unforgettable.', 29],
  [0, 4, 4, 'Loved the architecture. Parking was a bit of a wait on a weekend.', 41],
  [1, 2, 5, 'Climbed the steps at sunrise. The view from the top is worth every step, and the temple feels very peaceful early in the morning.', 11],
  [1, 4, 4, 'Beautiful temple and lovely city view. Be ready for a queue on weekends.', 23],
  [1, 5, 5, 'We drove up and reached by 7 AM. Had a wonderful darshan and breakfast at a small stall outside.', 35],
  [2, 0, 4, 'The musical fountain was lovely in the evening. Gardens are well kept and great for families.', 8],
  [2, 3, 5, 'Went with cousins and stayed for the light show. Pack snacks and carry a mat for the lawn.', 19],
  [2, 1, 4, 'Peaceful place before sunset. Boating was fun, though the fountain area gets crowded.', 27],
  [3, 5, 4, 'A quiet green break in the city. The aviary was the highlight for our kids.', 13],
  [3, 1, 5, 'Spent a slow morning here and spotted so many birds. Clean paths and plenty of shade.', 31],
  [3, 2, 4, 'Nice place for a walk and boating. Closed on Tuesdays, so plan accordingly.', 44],
  [4, 3, 5, 'One of the best zoos I have visited. Well-shaded paths and healthy animals. Keep 3 hours.', 5],
  [4, 0, 4, 'Took my niece and nephew. They loved the toy train and elephant enclosure. Go early.', 17],
  [4, 5, 4, 'Clean and well managed. Ticket counter queue was long on a Sunday.', 26],
  [5, 4, 4, 'A small but charming museum. My son loved the toy train and climbing into the old coaches.', 7],
  [5, 2, 5, 'The royal saloon is gorgeous. Great for photos and very informative for railway fans.', 21],
  [5, 1, 4, 'Good stop for an hour. Combine it with a walk around the railway station area.', 33],
  [6, 0, 5, 'The hanging bridge view is superb. Reached by 9 AM and had time before the crowd came.', 38],
  [6, 1, 5, 'Went in July and the falls were roaring. The short walk through the coffee estate is lovely.', 10],
  [6, 3, 4, 'Beautiful and breezy. Footwear with good grip is a must in the monsoon.', 24],
  [7, 5, 5, 'The river and forest make this a perfect half-day trip. Our rafting guide was patient and funny.', 12],
  [7, 4, 4, 'Elephant interaction was a moving experience. Book activities at the counter as soon as you arrive.', 22],
  [7, 2, 4, 'Lovely location on the Kaveri. Carry a change of clothes for the coracle ride.', 36],
  [8, 0, 5, 'A beautiful start to our Coorg trip. The viewpoint behind the temple is not to be missed.', 42],
  [8, 3, 5, 'Reached at sunrise and watched the mist lift off the hills. A calm, spiritual place.', 15],
  [8, 1, 4, 'The drive up is scenic and the temple is simple and peaceful. Carry a light jacket.', 28],
];

// [businessIndex, userIndex, rating, comment, daysAgo]
const businessReviews = [
  [0, 0, 5, 'The best masala dosa I have had in years. Crisp outside, soft inside, and that chutney is magic.', 4],
  [0, 2, 5, 'Simple, quick and full of locals. We went twice in two days.', 18],
  [0, 4, 4, 'Worth the wait. Go before 9 AM to avoid the queue.', 32],
  [1, 1, 5, 'Lovely leafy courtyard and great filter coffee. A calm place to work or plan the day.', 6],
  [1, 3, 4, 'Good breakfast and friendly staff. Service slowed down a little at brunch time.', 20],
  [1, 5, 4, 'Tried the wood-fired pizza and cold coffee. Nice mix of local and global flavours.', 30],
  [2, 4, 5, 'Soft idlis, crunchy vada and filter coffee for under a hundred rupees. What more do you need?', 9],
  [2, 0, 4, 'A no-fuss tiffin spot. The set dosa with butter is excellent.', 25],
  [2, 2, 5, 'Fresh and hot every time. The family running it is very welcoming.', 39],
  [3, 3, 5, 'Rooms are spacious and the courtyard is beautiful at night. Staff arranged a palace tour for us.', 5],
  [3, 1, 4, 'Great location near the palace. Breakfast could have more local options, but the stay was excellent.', 16],
  [3, 5, 5, 'The rooftop view of the illuminated palace is worth the price alone.', 34],
  [4, 2, 5, 'Woke up to birdsong and the smell of coffee blossoms. Home-cooked Kodava curry was superb.', 8],
  [4, 4, 4, 'Peaceful and very clean. The estate walk with the owner was informative.', 20],
  [4, 0, 5, 'Perfect base for exploring Coorg. The hosts treated us like family.', 40],
  [5, 5, 5, 'Colours, flowers and friendly vendors everywhere. Go in the morning and take a local guide.', 3],
  [5, 3, 4, 'A sensory overload in the best way. Bargain politely and carry small notes.', 18],
  [5, 1, 4, 'Great for flowers, spices and people-watching. It gets busy after 10 AM.', 29],
  [6, 0, 5, 'Bought Coorg coffee and cardamom here. The owner explained every farm it came from.', 7],
  [6, 4, 4, 'Fair prices and lovely gift wrapping. The silk collection is small but genuine.', 22],
  [6, 2, 5, 'My go-to shop for gifts from Mysuru. The handmade soaps smell wonderful.', 37],
  [7, 1, 5, 'Watching the artisans at work was the highlight of our trip. Bought safe wooden toys for my nephew.', 11],
  [7, 5, 4, 'Beautiful colours and real craftsmanship. Prices are fair for the time each piece takes.', 24],
  [7, 3, 5, 'A lovely workshop visit. The craftsman even let us try the lathe.', 43],
  [8, 3, 5, 'The sarees are stunning and the weaving demo was so interesting. Staff were patient and honest.', 6],
  [8, 0, 4, 'Beautiful collection of Mysore silk. A little pricey, but the quality shows.', 21],
  [8, 2, 4, 'Lovely stoles and crafts. Closed on Sundays, so plan for a weekday.', 32],
  [9, 4, 5, 'They planned a two-day Coorg route that fit our budget and pace. The plantation walk was excellent.', 10],
  [9, 1, 4, 'Good local guides and prompt replies on WhatsApp. Our homestay pickup was on time.', 23],
  [9, 5, 5, 'Booked a small-group trek and loved it. Not rushed and very well organised.', 36],
  [10, 2, 5, 'Driver arrived early, knew every shortcut and suggested a great breakfast stop. Clean cab.', 5],
  [10, 3, 4, 'Booked an airport transfer. Fair price and smooth ride.', 17],
  [10, 0, 4, 'Used them for a day trip to KRS. Courteous driver and no hidden charges.', 31],
  [11, 5, 5, 'The scooter was in great shape and the route map they gave us led to beautiful quiet roads.', 9],
  [11, 4, 4, 'Easy pickup and drop. Helmets were clean and the team was quick to respond when we called.', 26],
  [11, 1, 5, 'Rented a bike for three days. Perfect way to explore Coorg at our own pace.', 41],
];

export function seedDatabase(db) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count > 0) return;

  const insertAdmin = db.prepare(
    'INSERT INTO admins (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)'
  );
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const insertPlace = db.prepare(`
    INSERT INTO tourist_places
      (name, category, location, description, long_description, image_url, opening_hours,
       entry_fee, best_time, highlights, map_link, featured, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertBusiness = db.prepare(`
    INSERT INTO businesses
      (name, category, location, address, description, image_url, phone, email,
       opening_hours, map_link, featured, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertReview = db.prepare(`
    INSERT INTO reviews (user_id, target_type, target_id, rating, comment, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertFavPlace = db.prepare(
    'INSERT OR IGNORE INTO favorite_places (user_id, place_id, created_at) VALUES (?, ?, ?)'
  );
  const insertFavBusiness = db.prepare(
    'INSERT OR IGNORE INTO favorite_businesses (user_id, business_id, created_at) VALUES (?, ?, ?)'
  );
  const insertMessage = db.prepare(
    'INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  db.exec('BEGIN');
  try {
    insertAdmin.run('Aarav Menon', 'admin@slbtp.in', bcrypt.hashSync(DEMO_ADMIN_PASSWORD, 10), daysAgo(90, 9));

    const userIds = users.map((user) =>
      Number(
        insertUser.run(
          user.name,
          user.email,
          user.phone,
          bcrypt.hashSync(user.password, 10),
          daysAgo(user.days, 11)
        ).lastInsertRowid
      )
    );

    const placeIds = places.map((place) =>
      Number(
        insertPlace.run(
          place.name,
          place.category,
          place.location,
          place.description,
          place.long_description,
          place.image_url,
          place.opening_hours,
          place.entry_fee,
          place.best_time,
          place.highlights,
          place.map_link,
          place.featured,
          place.created_at
        ).lastInsertRowid
      )
    );

    const businessIds = businesses.map((business) =>
      Number(
        insertBusiness.run(
          business.name,
          business.category,
          business.location,
          business.address,
          business.description,
          business.image_url,
          business.phone,
          business.email,
          business.opening_hours,
          business.map_link,
          business.featured,
          business.created_at
        ).lastInsertRowid
      )
    );

    for (const [placeIndex, userIndex, rating, comment, days] of placeReviews) {
      const when = daysAgo(days, 12);
      insertReview.run(userIds[userIndex], 'place', placeIds[placeIndex], rating, comment, when, when);
    }
    for (const [businessIndex, userIndex, rating, comment, days] of businessReviews) {
      const when = daysAgo(days, 13);
      insertReview.run(userIds[userIndex], 'business', businessIds[businessIndex], rating, comment, when, when);
    }

    const favouritePlaces = {
      0: [0, 2, 6, 7],
      1: [0, 6, 4],
      2: [1, 2, 8],
      3: [0, 5, 7],
      4: [3, 6, 8],
      5: [2, 4, 5],
    };
    const favouriteBusinesses = {
      0: [1, 4, 5, 7, 8],
      1: [0, 3, 9],
      2: [1, 4, 10],
      3: [5, 8, 3],
      4: [0, 7, 11],
      5: [2, 6, 9],
    };
    for (const [userIndex, indexes] of Object.entries(favouritePlaces)) {
      for (const placeIndex of indexes) {
        insertFavPlace.run(userIds[userIndex], placeIds[placeIndex], daysAgo(4 + placeIndex, 15));
      }
    }
    for (const [userIndex, indexes] of Object.entries(favouriteBusinesses)) {
      for (const businessIndex of indexes) {
        insertFavBusiness.run(userIds[userIndex], businessIds[businessIndex], daysAgo(3 + businessIndex, 16));
      }
    }

    insertMessage.run(
      'Priya Kulkarni',
      'priya.k@example.com',
      'Listing our family homestay',
      'Hello, we run a four-room homestay near Suntikoppa and would like to be listed on the portal. Could you share the process for local hosts?',
      daysAgo(2, 11)
    );
    insertMessage.run(
      'Daniel Fernandes',
      'daniel.f@example.com',
      'Accessible travel tips',
      'My parents use a wheelchair. Could you add accessibility notes for the palace and gardens? It would help families like ours plan better.',
      daysAgo(5, 15)
    );
    insertMessage.run(
      'Rahul Jain',
      'rahul.j@example.com',
      'Feedback on the portal',
      'Used the portal for our Mysuru trip last weekend. The local food suggestions were spot on. Thank you for making planning so easy!',
      daysAgo(8, 18)
    );

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
