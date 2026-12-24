const menuGroups = {
  Explore: [['By Room','rooms'],['By Style','styles'],['Material Library','materials'],['Villa Tours','villa'],['Kids’ Room Ideas','room/Kids%E2%80%99%20Room'],['Interiors with a View','views'],['Candle Styling','candles'],['Before & After','makeover'],['Lighting & Décor','lighting'],['Paint & Colour','paint'],['Table Styling','table'],['Indoor Plants','plants']],
  'Plan Your Space': [['How It Works','steps'],['AI Design','ai'],['Start a Room','start'],['Budget Planner','budget']],
  'Designers & Services': [['Meet the Designers','designers'],['Find Service Providers','directory'],['Service Formats','services']],
  Furniture: [['Browse Furniture','furniture'],['Furniture Colour Studio','colour-studio'],['Find This Piece','find-piece'],['Reuse Furniture','reuse'],['Donation & Exchange Guide','reuse-guide'],['Post Furniture','post']],
  Membership: [['Homeowner Plan','plans'],['Professional Plans','plans/pro'],['Join as a Professional','register/pro'],['Membership FAQ','faq'],['Give Feedback','feedback']]
};
const rooms = [
  ['Living Room','Living Rooms','living','Leave a clear path around the seating and anchor the arrangement with one generous rug.'],
  ['Kitchen','Kitchens','kitchen','Light the worktop independently from the pendants over the island.'],
  ['Nursery','Nurseries','bedroom','Pair a soft olive wall with warm white and allow space near the changing area.'],
  ['Bedroom','Bedrooms','bedroom','Add a low, warm light on either side of the bed.'],
  ['Dining Room','Dining Rooms','villa','Keep clearance behind chairs and choose a low centrepiece.'],
  ['Kids’ Room','Kids’ Rooms','bedroom','Use reachable baskets and keep a clear floor area for play.'],
  ['Bathroom','Bathrooms','kitchen','Use layered light around the mirror and a separate general light.'],
  ['Home Office','Home Offices','living','Place the desk sideways to the window to reduce screen glare.'],
  ['Guest Room','Guest Rooms','bedroom','Leave a surface for luggage and add an accessible bedside light.'],
  ['Entryway','Entryways & Balconies','villa','Keep the doorway clear with a slim console and a tray for keys.']
];
const starterRooms=['Living Room','Kitchen','Bedroom','Dining Room','Kids’ Room','Home Office'];
const styles=[
 ['Modern','living','Clean lines, warm oak, ivory linen, and honed limestone.'],
 ['Classic','bedroom','Architectural mouldings, richer walnut, layered textiles, and antique brass.'],
 ['Modern Classic','villa','A classic architectural shell with warm, contemporary furniture.']
];
const serviceFormats=['Remote Design','On-site Visit','Design & Implementation Supervision'];
const pros=[
 {id:'studio',name:'Atelier Wadi',city:'Amman',category:'Interior Design',image:'portfolio-wadi',price:65,formats:serviceFormats,about:'Warm contemporary interiors with natural stone, timber, and layered lighting.'},
 {id:'noor',name:'Noor Lighting Studio',city:'Amman',category:'Lighting',image:'portfolio-noor',price:40,formats:serviceFormats.slice(0,2),about:'Lighting plans for kitchens, living rooms, and small studios.'},
 {id:'saha',name:'Saha Finishes',city:'Salt',category:'Painting & Finishes',image:'portfolio-saha',price:35,formats:[serviceFormats[1]],about:'Limewash, wall preparation, and paint finish consultations.'}
];
const products=[
 ['SÖDERHAMN','Sofa','catalogue-sofa','Modular seating in fabric','https://www.ikea.com/jo/en/search/?q=SODERHAMN'],
 ['STOCKHOLM','Rug','catalogue-rug','Woven texture for seating zones','https://www.ikea.com/jo/en/search/?q=STOCKHOLM%20rug'],
 ['RANARP','Lighting','catalogue-task-lamp','Directional lighting with a warm finish','https://www.ikea.com/jo/en/search/?q=RANARP'],
 ['LOHALS','Rug','catalogue-jute','Natural fibre and warm neutral tones','https://www.ikea.com/jo/en/search/?q=LOHALS'],
 ['BJÖRKSNÄS','Storage','catalogue-bedside','Light timber for bedrooms','https://www.ikea.com/jo/en/search/?q=BJORKSNAS']
];
const topics={
 lighting:['Lighting & Décor','Layer light for the way you live.','kitchen',[['Ambient','Use broad ceiling light for circulation and general tasks.'],['Task','Light worktops from beneath cabinetry to reduce shadows.'],['Accent','Use lamps or low wall lights to bring out texture.']]],
 paint:['Paint & Colour','Find the right colour for your walls.','bedroom',[['Paint by Room','Try warm off-white for living rooms, pale olive for nurseries, and soft clay for kitchens.'],['Paint Finishes','Matte softens reflections. Eggshell has a subtle sheen. Satin reflects more light.'],['Accent Walls & Textures','Try limewash behind a sofa or a clay accent behind a bed.']]],
 'indoor-furniture':['Indoor Furniture Design','Furniture that fits the way you live.','indoor-furniture-walnut',[
  ['Scale & Proportion','Measure the room and choose seating, tables and storage that leave enough room to move.'],
  ['Furniture Layout','Start with the largest piece, then place chairs and tables around the way you use the room.'],
  ['Materials & Finishes','Repeat a wood tone or fabric colour in a few pieces to tie the room together.']
 ]],
 decor:['The Finishing Touches','Make the room feel lived in.','living',[['Accessories','Group a low ceramic vessel with a small sculptural object.'],['Candles & Holders','Pair a dark holder with a stone tray.'],['Rugs & Textiles','Layer warm wool with linen and a textured cushion.'],['Mirrors & Wall Art','Hang art where it relates to the furniture below.']]],
 table:['Table Styling','The details that make a table feel finished.','table',[['Coffee Table Styling','Arrange two books, a small tray, and a low olive branch vase. Keep an area open for daily use.'],['Dining Table Centrepieces','Use seasonal flowers in a low, wide bowl so guests can see each other.'],['Entryway Console Styling','Pair a tall branch vase with a key tray and a mirror.']]],
 plants:['Indoor Plants','Find a place for greenery.','living',[['A Tall Plant by the Window','Use a bright corner with room for its mature canopy.'],['A Green Kitchen Shelf','Keep a small pot near indirect light and away from hot appliances.'],['A Quiet Corner','Leave walking clearance and choose a plant suited to the available light.']]]
};
const faqs=[
 ['Can I explore before creating an account?','Yes. Browse ideas and services anytime. Saving designs requires an active demo membership.'],
 ['What does AI Design give me?','Three local rule-based recommendations based on your measurements, style and budget. Your photo stays a reference.'],
 ['Can I request an in-person visit?','Yes, when a professional offers on-site visits. Confirmed appointments appear in My Requests.'],
 ['Can I buy furniture through MySpace?','Browse the retailer’s website or send a request for pre-owned furniture.'],
 ['How does demo membership work?','Homeowners use Essential. Professionals can choose Essential, Professional or Business. Activation requires no card and has no automatic renewal.']
];
const alt={hero:'Warm contemporary living room overlooking Amman',living:'Sculptural seating in a walnut and limestone living room',kitchen:'Walnut kitchen with a stone island and pendant lights',bedroom:'Warm neutral bedroom with olive textiles',villa:'Sunlit double-height contemporary villa',table:'Ceramic olive-branch vase and books on a stone coffee table'};



faqs.push(
 ['What can I do with a room plan?','Enter the room dimensions and spending target, add a reference photo, and save directions that suit the way you use the room. Open saved versions from My Projects.'],
 ['What types of spaces can I plan?','The starter picker has living, kitchen, bedroom, dining, kids’ room and home office. Room guides can also take you directly into planning a nursery, bathroom, guest room or entryway.'],
 ['Where do my photos and account data go?','The demo stores photos, requests and saved plans in this browser. Use the same browser and page address to access them again. Clearing site data removes local records.'],
 ['How does a service request become a project?','Choose a professional and one of their service formats, tell them about the project and set a service budget. Their acceptance creates a linked project. You can answer a quote separately.'],
 ['Can I cancel my membership?','Yes. From Subscription Account, choose End at Period Close. Access remains active until the displayed end date, and the demo preserves your saved records.'],
 ['Can I sell, swap or lend furniture?','Submit a listing and choose Reuse, Donate, Exchange or Borrow. Approved items appear in the marketplace. Incoming and outgoing requests are available under Reuse Requests.'],
 ['How do retailer links work?','The catalogue provides example furniture ranges and search links. Confirm dimensions, price and availability on the retailer’s site.'],
 ['How do I contact support?','Use Contact Demo Support in the footer to save a local ticket. You can describe an account issue or ask a question about a project.']
);




Object.assign(alt,{
  "collection-dining": "Walnut dining table beneath a sculptural pendant",
  "collection-workspace": "Daylit workspace with a desk and olive walls",
  "planning-measure": "Tape measure and room drawings on a work table",
  "planning-compare": "Upholstery swatches over furniture plans",
  "planning-consult": "A design consultation around living room plans",
  "portfolio-wadi": "Sage seating in a contemporary living room portfolio",
  "room-guest": "Guest bedroom with blue textiles and timber beds",
  "room-kids": "Children’s room with open shelving and sage walls",
  "room-balcony": "Limestone balcony with a lounge seat and city view",
  "catalogue-sofa": "Ivory modular sofa on a neutral studio background",
  "catalogue-rug": "Textured patterned rug in a modern living room",
  "catalogue-task-lamp": "Directional metal task lamp on a walnut desk",
  "catalogue-jute": "Natural flatwoven rug in a quiet interior",
  "catalogue-bedside": "Pale timber bedside cabinet",
  "reuse-lounge-chair": "Vintage walnut lounge chair in a sunny apartment",
  "reuse-brass-lamp": "Brass floor lamp against an olive plaster wall",
  "reuse-oak-bench": "Oak bench with a leather seat in an entryway",
  "portfolio-noor": "Kitchen with warm light beneath the cabinetry",
  "editorial-lighting-second": "Warm pendant lighting and wall sconces in a dining room",
  "editorial-paint-second": "Paint samples and a brush beside an olive plaster wall",
  "guide-lighting": "Daylit entry with layered task and ambient lighting",
  "guide-paint": "Pale sage limewash wall with chalk finish samples",
  "guide-decor": "Decorative glass, linens and ceramics in daylight",
  "guide-table": "Travertine table with a branch vase and linens",
  "guide-plants": "Potted fern and ficus in a bright apartment nook",
  "views-window": "Low lounge chair beside a window overlooking Amman",
  "views-terrace": "Terrace planters and striped cushions in daylight",
  "nursery-style-detail": "Quiet nursery with a cream crib and birch finishes",
  "portfolio-saha": "Azure plaster and finish samples in an interior studio",
  "guide-planning": "Linen and stone samples next to architectural drawings",
  "collection-living": "Modern apartment living room with a sculptural ivory sofa",
  "tour-entry": "Villa foyer with a walnut console and a short staircase",
  "tour-hall": "Double-height villa hall with two seating zones seen from above",
  "tour-kitchen": "Villa kitchen with warm timber and a bronze canopy",
  "tour-suite": "Villa bedroom with blue accents and embroidered linens",
  "feedback-interior": "Quiet seating corner with a single lamp at dusk"
});
Object.assign(alt,{
 'room-living-cover':'Modern Amman living room with timber furniture and a sage chair',
 'room-bedroom-cover':'Slate-blue bedroom with soft linen and natural light',
 'room-dining-cover':'Oval dining table beneath a woven pendant',
 'room-office-cover':'Dark oak desk in a daylit home office',
 'feedback-journal':'Linen table lamp and note cards in a warm interior',
 'room-entry-cover':'Sage entrance door, walnut bench and artisan tile'
});
Object.assign(alt,{
 'preview-lighting-layered':'Daylit living room with celadon walls, a ceiling pendant, reading lamp and wall sconces',
 'preview-wall-paint-palette':'Off-white, pale olive and blush clay paint samples beside a paintbrush'
});

Object.assign(alt,{
 'story-layout':'A daylit living room with a blue-gray sofa, olive cushions and a round stone table',
 'story-designer':'A designer pointing to a kitchen floor plan beside finish samples',
 'story-exchange':'A plum upholstered lounge chair with a chrome frame'
});
Object.assign(alt,{
 'fresh-kids-room':'Children’s room with dusty blue panelling, coral stripes and sage shelving',
 'fresh-sage-kitchen':'Sage kitchen with a cream island and opal pendant lights',
 'fresh-floral-centrepiece':'Blush roses, white flowers and eucalyptus in a dusty-blue vase',
 'fresh-taper-candles':'Ivory candles in sage and dusty-rose holders on plum linen'
});
