/* Invented sample records. TODAY is fixed so the figures always agree with each other. */
var TODAY = '2026-09-17';

var STATUS = {
  booked: 'Booked',
  road: 'On the road',
  late: 'Late',
  hold: 'On hold',
  delivered: 'Delivered'
};

var DRIVERS = ['Aled Prosser', 'Bukola Adeyemi', 'Carys Whitlock', 'Imran Qureshi', 'Moira Tennant', 'Piotr Zielinski'];
var BAYS = ['1', '2', '3', '4', '5', '6'];
var WINDOWS = ['08:00 to 10:00', '10:00 to 12:00', '12:00 to 14:00', '14:00 to 16:00', '16:00 to 18:00'];

var SAMPLE_SHIPMENTS = [
  ['HX-20418', 'Northfell Community Hospital', 'Penwick', '2026-09-16', '2026-09-17', 3, 1240, 4, 'Moira Tennant', 'late', '2', ['Infusion pumps', 'Bed linen'], 'A61 closed at Skelby. Now expected 17:20.'],
  ['HX-20419', 'Tarn & Daughters Joinery', 'Oxmoor', '2026-09-15', '2026-09-17', 1, 6800, 11, 'Piotr Zielinski', 'road', '4', ['Oak boards', 'Birch ply'], ''],
  ['HX-20420', 'Brackwater Brewery', 'Brackwater', '2026-09-16', '2026-09-17', 0, 12450, 22, 'Imran Qureshi', 'delivered', '1', ['Empty kegs', 'Malt sacks'], ''],
  ['HX-20421', 'Lune Street Primary School', 'Penwick', '2026-09-16', '2026-09-17', 2, 340, 1, 'Carys Whitlock', 'road', '3', ['Exercise books', 'Chairs'], ''],
  ['HX-20422', 'Garside Tile Warehouse', 'Stainrigg', '2026-09-16', '2026-09-17', 4, 18900, 24, null, 'booked', '5', ['Floor tiles', 'Grout'], 'No driver for the 16:00 slot today.'],
  ['HX-20423', 'Marrow & Pike Greengrocers', 'Thornaby Cross', '2026-09-17', '2026-09-17', 1, 960, 3, 'Bukola Adeyemi', 'road', '3', ['Root vegetables', 'Apples'], ''],
  ['HX-20424', 'Eskdale Veterinary Group', 'Eskholme', '2026-09-15', '2026-09-17', 0, 85, 1, 'Carys Whitlock', 'delivered', '2', ['Vaccines, chilled', 'Dressings'], ''],
  ['HX-20425', 'Copperline Plumbing Supplies', 'Oxmoor', '2026-09-15', '2026-09-16', 3, 2310, 6, 'Aled Prosser', 'late', '6', ['Copper pipe', 'Boilers'], 'Missed yesterday\u2019s slot. Needs a new time.'],
  ['HX-20426', 'Wetherlam Outdoor Centre', 'Coldbeck', '2026-09-17', '2026-09-18', 1, 1125, 5, 'Moira Tennant', 'booked', '2', ['Canoes', 'Helmets'], ''],
  ['HX-20427', 'Ashgill Paper Company', 'Stainrigg', '2026-09-17', '2026-09-18', 0, 21600, 26, null, 'booked', '1', ['Paper reels', 'Pallet wrap'], 'No driver for tomorrow at 08:00.'],
  ['HX-20428', 'Selby Row Dental Practice', 'Penwick', '2026-09-16', '2026-09-18', 2, 210, 1, 'Carys Whitlock', 'hold', '3', ['Dental chair', 'Lamps'], 'Practice asked us to wait until the lift is fixed.'],
  ['HX-20429', 'Hallgarth Farm Stores', 'Coldbeck', '2026-09-17', '2026-09-18', 3, 9750, 14, 'Imran Qureshi', 'booked', '4', ['Fence posts', 'Seed'], ''],
  ['HX-20430', 'Penwick Town Library', 'Penwick', '2026-09-17', '2026-09-21', 1, 430, 2, 'Bukola Adeyemi', 'booked', '3', ['Shelving', 'Books'], ''],
  ['HX-20431', 'Rook Hill Bakery', 'Thornaby Cross', '2026-09-18', '2026-09-21', 0, 5200, 8, 'Piotr Zielinski', 'booked', '1', ['Bread flour', 'Rye flour'], ''],
  ['HX-20432', 'Skelby Harbour Chandlery', 'Skelby', '2026-09-18', '2026-09-22', 2, 1875, 4, 'Aled Prosser', 'booked', '6', ['Mooring rope', 'Anchors'], ''],
  ['HX-20433', 'Inglewood Care Home', 'Eskholme', '2026-09-21', '2026-09-22', 1, 640, 3, 'Moira Tennant', 'booked', '2', ['Mattresses', 'Hoists'], ''],
  ['HX-20434', 'Fallow & Finch Upholstery', 'Oxmoor', '2026-09-21', '2026-09-23', 3, 720, 5, 'Carys Whitlock', 'booked', '5', ['Foam', 'Wool cloth'], ''],
  ['HX-20435', 'Stainrigg Quarry Office', 'Stainrigg', '2026-09-22', '2026-09-24', 0, 14300, 18, 'Imran Qureshi', 'booked', '4', ['Conveyor belts', 'Steel mesh'], ''],
  ['HX-20436', 'Coldbeck Community Cinema', 'Coldbeck', '2026-09-23', '2026-09-25', 2, 390, 2, 'Bukola Adeyemi', 'booked', '3', ['Projector', 'Seats'], ''],
  ['HX-20410', 'Brackwater Brewery', 'Brackwater', '2026-09-09', '2026-09-10', 0, 11980, 21, 'Imran Qureshi', 'delivered', '1', ['Malt sacks', 'Labels'], ''],
  ['HX-20411', 'Eskholme Garden Nursery', 'Eskholme', '2026-09-09', '2026-09-10', 3, 3400, 9, 'Piotr Zielinski', 'delivered', '5', ['Compost', 'Clay pots'], ''],
  ['HX-20412', 'Lune Street Primary School', 'Penwick', '2026-09-10', '2026-09-11', 1, 275, 1, 'Carys Whitlock', 'delivered', '3', ['Art paper', 'Paint'], ''],
  ['HX-20413', 'Rook Hill Bakery', 'Thornaby Cross', '2026-09-11', '2026-09-14', 0, 4950, 8, 'Aled Prosser', 'delivered', '1', ['Bread flour', 'Yeast'], ''],
  ['HX-20414', 'Skelby Lifeboat Station', 'Skelby', '2026-09-11', '2026-09-14', 2, 1090, 3, 'Moira Tennant', 'delivered', '6', ['Life jackets', 'Winch parts'], ''],
  ['HX-20415', 'Ashgill Paper Company', 'Stainrigg', '2026-09-14', '2026-09-15', 0, 20450, 25, 'Imran Qureshi', 'delivered', '1', ['Paper reels', 'Card'], ''],
  ['HX-20416', 'Oxmoor Cycle Works', 'Oxmoor', '2026-09-14', '2026-09-15', 1, 580, 4, 'Bukola Adeyemi', 'delivered', '4', ['Bicycle frames', 'Tyres'], ''],
  ['HX-20417', 'Tarn & Daughters Joinery', 'Oxmoor', '2026-09-15', '2026-09-16', 3, 7150, 12, 'Piotr Zielinski', 'delivered', '4', ['Oak boards', 'Hinges'], '']
].map(function (r, i) {
  var people = ['Hannah Orrell', 'Dev Malhotra', 'Siobhan Keane', 'Tomasz Wrona', 'Grace Okonjo'];
  var slug = r[1].toLowerCase().replace(/[^a-z]+/g, '');
  return {
    ref: r[0], consignee: r[1], town: r[2], collect: r[3], deliver: r[4], window: WINDOWS[r[5]],
    weight: r[6], pallets: r[7], driver: r[8], status: r[9], bay: r[10], goods: r[11], why: r[12],
    contact: people[i % people.length],
    email: (i === 0 ? 'goodsinwards.receiving@' : 'goods-in@') + slug + '.example',
    phone: '01632 960 ' + String(118 + i * 7),
    tracking: '4471 ' + String(3018 + i * 137) + ' ' + String(5526 + i * 89),
    instructions: i === 0 ? 'Use the rear entrance on Mill Lane. Ring the porter ten minutes before arrival.' : 'Report to reception on arrival.',
    notes: i === 0
      ? [{ who: 'Moira Tennant', when: '17 Sep, 13:05', text: 'Turned back at Skelby, going round by Coldbeck.' },
         { who: 'Office', when: '17 Sep, 13:12', text: 'Rang the ward. They can take delivery until 18:00.' }]
      : []
  };
});

/* Tonnes delivered per day, [on time, late], 18 August to 16 September 2026. */
var DELIVERED = [
  [41, 3], [38, 0], [46, 5], [52, 2], [14, 0], [0, 0], [36, 1], [44, 0], [49, 6], [40, 2],
  [51, 0], [12, 0], [0, 0], [33, 4], [45, 1], [47, 0], [39, 3], [54, 2], [16, 0], [0, 0],
  [37, 0], [48, 9], [42, 2], [50, 0], [55, 4], [15, 0], [0, 0], [35, 2], [46, 0], [43, 7]
].map(function (d, i) {
  var day = new Date(Date.UTC(2026, 7, 18 + i));
  return { date: day.toISOString().slice(0, 10), onTime: d[0], late: d[1] };
});
