/* SiriPay demo data - same numbers as the Figma screens */
const IMG = {
  p: k => `assets/p/${k}.jpg`,
  c: k => `assets/c/${k}.png`,
  l: k => `assets/l/${k}.png`,
  b: k => `assets/b/${k}.png`,
};

const BRANDS = [
  {id:"myntra", name:"Myntra", cat:"Fashion", off:3.5, where:"Online", tag:"Fashion · Online", vals:[1000,2000,5000]},
  {id:"amazon", name:"Amazon Shopping", short:"Amazon", cat:"Shopping", off:1, where:"Online", tag:"Shopping · Online", vals:[500,1000,2000,5000]},
  {id:"flipkart", name:"Flipkart", cat:"Shopping", off:2, where:"Online", tag:"Shopping · Online", vals:[500,1000,2000,5000]},
  {id:"swiggy", name:"Swiggy", cat:"Food", off:3.5, where:"Online", tag:"Food · Online", vals:[250,500,1000,2000]},
  {id:"zomato", name:"Zomato", cat:"Food", off:3, where:"Online", tag:"Food · Online", vals:[250,500,1000]},
  {id:"dominos", name:"Domino's", cat:"Food", off:9, where:"Online + In-store", tag:"Food · In-store", vals:[250,500,1000]},
  {id:"pvr", name:"PVR INOX", cat:"Movies", off:16, where:"App + Cinema", tag:"Movies · In-store", vals:[500,1000,2000]},
  {id:"bookmyshow", name:"BookMyShow", cat:"Movies", off:5, where:"Online", tag:"Movies · Online", vals:[500,1000]},
  {id:"starbucks", name:"Starbucks", cat:"Food", off:7, where:"In-store", tag:"Cafe · In-store", vals:[500,1000,1500]},
  {id:"ajio", name:"AJIO", cat:"Fashion", off:7.5, where:"Online", tag:"Fashion · Online", vals:[1000,2000,5000]},
  {id:"pantaloons", name:"Pantaloons", cat:"Fashion", off:8.45, where:"In-store", tag:"Fashion · In-store", vals:[1000,2000,5000]},
  {id:"nykaa", name:"Nykaa", cat:"Beauty", off:6, where:"Online", tag:"Beauty · Online", vals:[500,1000,2000]},
  {id:"bigbasket", name:"bigbasket", cat:"Groceries", off:3, where:"Online", tag:"Groceries · Online", vals:[500,1000,2000]},
  {id:"blinkit", name:"Blinkit", cat:"Groceries", off:2.5, where:"Online", tag:"Groceries · Online", vals:[500,1000]},
  {id:"zepto", name:"Zepto", cat:"Groceries", off:2.5, where:"Online", tag:"Groceries · Online", vals:[500,1000]},
  {id:"croma", name:"Croma", cat:"Electronics", off:3.5, where:"Online + In-store", tag:"Electronics", vals:[1000,2000,5000]},
  {id:"decathlon", name:"Decathlon", cat:"Fashion", off:4, where:"In-store", tag:"Sports · In-store", vals:[1000,2000]},
  {id:"taj", name:"Taj Experiences", cat:"Travel", off:13.75, where:"Hotels", tag:"Hotels · Stays", vals:[2000,5000,10000]},
  {id:"marriott", name:"Marriott Bonvoy", cat:"Travel", off:8, where:"Hotels", tag:"Hotels · Stays", vals:[2000,5000]},
  {id:"makemytrip", name:"MakeMyTrip", cat:"Travel", off:7, where:"Online", tag:"Travel · Online", vals:[1000,2000,5000]},
  {id:"cleartrip", name:"Cleartrip", cat:"Travel", off:7.5, where:"Online", tag:"Travel · Online", vals:[1000,2000,5000]},
  {id:"airindia", name:"Air India", cat:"Travel", off:5, where:"Online", tag:"Flights · Online", vals:[2000,5000]},
  {id:"uber", name:"Uber", cat:"Travel", off:2, where:"App", tag:"Rides · App", vals:[250,500,1000]},
];
const brand = id => BRANDS.find(b => b.id === id);

const GIFT_CATS = [
  {k:"Food", photo:"food", up:"Up to 3.5%"}, {k:"Fashion", photo:"fashion", up:"Up to 7.5%"},
  {k:"Groceries", photo:"groceries", up:"Up to 3%"}, {k:"Movies", photo:"movies", up:"Up to 16%"},
  {k:"Travel", photo:"travel", up:"Up to 13.75%"}, {k:"Beauty", photo:"beauty", up:"Up to 6%"},
  {k:"Electronics", photo:"electronics", up:"Up to 3.5%"}, {k:"Shopping", photo:"offers", up:"Up to 2%"},
];

const SERVICES = {
  shop:[{k:"giftcards",n:"Gift cards",s:"500+ brands",ph:"gift",ic:"gift"},{k:"offers",n:"Offers",s:"12 live",ph:"offers",ic:"tag"},{k:"gold",n:"Gold & Silver",s:"From ₹10",ph:"gold",ic:"coin"},{k:"cashback",n:"Cashback",s:"Up to 8%",ph:"cashback",ic:"percent"},{k:"dining",n:"Dining",s:"Up to 25%",ph:"dining",ic:"dining"}],
  pay:[{k:"mobile",n:"Mobile",ph:"mobile",ic:"phone"},{k:"electricity",n:"Electricity",ph:"electricity",ic:"bolt"},{k:"fastag",n:"FASTag",ph:"fastag",ic:"car"},{k:"dth",n:"DTH",ph:"dth",ic:"tv"},{k:"broadband",n:"Broadband",ph:"broadband",ic:"wifi"},{k:"gas",n:"Piped gas",ph:"gas",ic:"flame"},{k:"water",n:"Water",ph:"water",ic:"drop"},{k:"lpg",n:"LPG cylinder",ph:"lpg",ic:"cylinder"},{k:"creditcard",n:"Credit card",ph:"creditcard",ic:"card"},{k:"postpaid",n:"Postpaid",ph:"postpaid",ic:"postpaid"},{k:"landline",n:"Landline",ph:"landline",ic:"landline"},{k:"meter",n:"Prepaid meter",ph:"meter",ic:"meter"},{k:"subscription",n:"Subscriptions",ph:"subscription",ic:"play"},{k:"ncmc",n:"Metro card",ph:"ncmc",ic:"metro"},{k:"education",n:"Education fees",ph:"education",ic:"school"},{k:"municipal",n:"Municipal tax",ph:"municipal",ic:"building"},{k:"society",n:"Society",ph:"society",ic:"key"},{k:"loan",n:"Loan EMI",ph:"loan",ic:"loan"},{k:"ev",n:"EV recharge",ph:"ev",ic:"ev"}],
  travel:[{k:"flights",n:"Flights",s:"from ₹1,899",ph:"flights",ic:"plane"},{k:"hotels",n:"Hotels",s:"up to 14% off",ph:"hotels",ic:"hotel"},{k:"bus",n:"Bus",s:"2,000+ routes",ph:"bus",ic:"bus"},{k:"trains",n:"Trains",s:"IRCTC partner",ph:"trains",ic:"train"},{k:"holidays",n:"Holidays",s:"curated trips",ph:"holidays",ic:"palm"},{k:"experiences",n:"Experiences",s:"dining · spa",ph:"spa",ic:"sparkle"}],
  soon:[{k:"insurance",n:"Insurance",ph:"insurance",ic:"shield"},{k:"mutualfunds",n:"Mutual funds",ph:"mutualfunds",ic:"chart"},{k:"goldloan",n:"Gold loan",ph:"goldloan",ic:"loan"}],
};
const svc = k => [...SERVICES.shop,...SERVICES.pay,...SERVICES.travel,...SERVICES.soon].find(s => s.k === k);

const BILLERS = {
  electricity:{label:"Electricity bill", field:"CA number", ph:"Enter 10-digit CA number", demo:"1520883400", billers:["BSES Rajdhani Power Ltd","BSES Yamuna Power Ltd","Tata Power-DDL","Adani Electricity Mumbai","MSEDCL Maharashtra"], amount:2340, due:"24 Dec 2026", ic:"bolt"},
  dth:{label:"DTH recharge", field:"Subscriber ID", ph:"Registered mobile or ID", demo:"3012458890", billers:["Tata Play","Airtel Digital TV","Dish TV","Sun Direct"], amount:399, due:"Pack ends 28 Dec", ic:"tv"},
  broadband:{label:"Broadband bill", field:"Account number", ph:"Enter account number", demo:"1224558901", billers:["Airtel Xstream Fiber","JioFiber","ACT Fibernet","Excitel"], amount:999, due:"2 Jan 2027", ic:"wifi"},
  gas:{label:"Piped gas bill", field:"BP number", ph:"Enter BP number", demo:"5000231190", billers:["Indraprastha Gas","Mahanagar Gas","Adani Total Gas","Gujarat Gas"], amount:684, due:"30 Dec 2026", ic:"flame"},
  water:{label:"Water bill", field:"K number", ph:"Enter K number", demo:"9921004412", billers:["Delhi Jal Board","BWSSB Bengaluru","MCGM Mumbai"], amount:412, due:"5 Jan 2027", ic:"drop"},
  lpg:{label:"Book LPG cylinder", field:"LPG ID / mobile", ph:"Registered mobile number", demo:"9876543210", billers:["Indane","HP Gas","Bharat Gas"], amount:853, due:"Delivery in 2 days", ic:"cylinder"},
  creditcard:{label:"Credit card bill", field:"Card number (last 4)", ph:"Last 4 digits", demo:"4417", billers:["HDFC Bank","ICICI Bank","SBI Card","Axis Bank"], amount:12480, due:"27 Dec 2026", ic:"card"},
  postpaid:{label:"Postpaid bill", field:"Mobile number", ph:"10-digit mobile number", demo:"9876543210", billers:["Airtel Postpaid","Jio Postpaid","Vi Postpaid"], amount:599, due:"26 Dec 2026", ic:"postpaid"},
  landline:{label:"Landline bill", field:"Phone number with STD", ph:"e.g. 01123456789", demo:"01145678901", billers:["Airtel Landline","BSNL Landline","MTNL Delhi"], amount:470, due:"29 Dec 2026", ic:"landline"},
  meter:{label:"Prepaid meter", field:"Meter number", ph:"Enter meter number", demo:"77012456", billers:["BSES Prepaid","Tata Power Prepaid"], amount:1000, due:"Balance ₹212 left", ic:"meter"},
  subscription:{label:"Subscriptions", field:"Registered mobile", ph:"10-digit mobile number", demo:"9876543210", billers:["JioHotstar","Netflix","Spotify","YouTube Premium"], amount:299, due:"Renews 1 Jan", ic:"play"},
  ncmc:{label:"Metro card recharge", field:"Card number", ph:"16-digit card number", demo:"6080123412341234", billers:["Delhi Metro","Mumbai Metro One","Namma Metro"], amount:500, due:"Balance ₹48", ic:"metro"},
  education:{label:"Education fees", field:"Student ID", ph:"Enter student ID", demo:"DPS22019", billers:["Delhi Public School","Amity University","Manipal Academy"], amount:24500, due:"Term 3 · 10 Jan", ic:"school"},
  municipal:{label:"Municipal tax", field:"Property ID", ph:"Enter property ID", demo:"UPIC0090123", billers:["MCD Delhi","BBMP Bengaluru","GHMC Hyderabad"], amount:5820, due:"31 Mar 2027", ic:"building"},
  society:{label:"Society maintenance", field:"Flat number", ph:"e.g. B-1204", demo:"B-1204", billers:["ATS Greens, Greater Noida","Gaur City 2","Supertech Capetown"], amount:3450, due:"5 Jan 2027", ic:"key"},
  loan:{label:"Loan EMI", field:"Loan account number", ph:"Enter loan account", demo:"LN00456712", billers:["Bajaj Finance","HDFC Bank Loans","Tata Capital"], amount:8900, due:"5 Jan 2027", ic:"loan"},
  ev:{label:"EV charging wallet", field:"Registered mobile", ph:"10-digit mobile", demo:"9876543210", billers:["Tata Power EZ Charge","Statiq","ChargeZone"], amount:500, due:"Wallet ₹40", ic:"ev"},
};

const PLANS = [
  {p:299, v:"28 days", d:"1.5 GB/day", x:"Unlimited calls · 100 SMS/day", tags:["Popular","Unlimited"], top:true},
  {p:349, v:"28 days", d:"2 GB/day", x:"Unlimited 5G · JioCinema", tags:["Popular","Unlimited","Data"]},
  {p:719, v:"84 days", d:"2 GB/day", x:"Unlimited calls · 100 SMS/day", tags:["Popular","Unlimited"]},
  {p:3599, v:"365 days", d:"2.5 GB/day", x:"Unlimited 5G · 100 SMS/day", tags:["Annual","Unlimited"]},
  {p:19, v:"1 day", d:"1.5 GB", x:"Data add-on", tags:["Data","Top-up"]},
  {p:61, v:"Plan validity", d:"6 GB", x:"Data add-on", tags:["Data","Top-up"]},
  {p:1199, v:"84 days", d:"3 GB/day", x:"Unlimited 5G · Netflix Basic", tags:["Unlimited","OTT"]},
  {p:100, v:"Unlimited", d:"Talktime ₹81.75", x:"Talktime top-up", tags:["Top-up"]},
];

const CONTACTS = [
  {n:"Arjun Mehta", m:"9811022345", op:"Jio"}, {n:"Deepak Kumar", m:"9958061273", op:"Airtel"}, {n:"Kavya Singh", m:"7042088190", op:"Vi"},
  {n:"Mom", m:"9873144562", op:"Jio"}, {n:"Neha Gupta", m:"8800213456", op:"Airtel"}, {n:"Priya Sharma", m:"9650377821", op:"Jio"},
  {n:"Rahul Verma", m:"9810455672", op:"Airtel"}, {n:"Papa", m:"9871022113", op:"Vi"},
];

const AIRLINES = {
  "6E":{n:"IndiGo", c:"#1A2D7C"}, "AI":{n:"Air India", c:"#C8102E"}, "QP":{n:"Akasa Air", c:"#FF6D38"}, "SG":{n:"SpiceJet", c:"#E5202E"}, "UK":{n:"Vistara", c:"#5B2050"},
};
const CITIES = [
  {c:"DEL", n:"New Delhi", a:"Indira Gandhi Intl"}, {c:"GOI", n:"Goa", a:"Mopa / Dabolim"}, {c:"BOM", n:"Mumbai", a:"Chhatrapati Shivaji"},
  {c:"BLR", n:"Bengaluru", a:"Kempegowda Intl"}, {c:"HYD", n:"Hyderabad", a:"Rajiv Gandhi Intl"}, {c:"CCU", n:"Kolkata", a:"Netaji Subhas"},
  {c:"MAA", n:"Chennai", a:"Chennai Intl"}, {c:"JAI", n:"Jaipur", a:"Jaipur Intl"}, {c:"COK", n:"Kochi", a:"Cochin Intl"},
];
const FLIGHTS = [
  {al:"6E", no:"6E 512", d:"06:10", a:"08:45", dur:"2h 35m", st:"Non-stop", p:3612, tag:"CHEAPEST · BEST VALUE"},
  {al:"AI", no:"AI 649", d:"09:30", a:"12:05", dur:"2h 35m", st:"Non-stop", p:3940},
  {al:"QP", no:"QP 786", d:"11:15", a:"13:50", dur:"2h 35m", st:"Non-stop", p:4105},
  {al:"SG", no:"SG 923", d:"14:40", a:"19:10", dur:"4h 30m", st:"1 stop · BOM", p:3780},
  {al:"6E", no:"6E 2134", d:"17:55", a:"20:30", dur:"2h 35m", st:"Non-stop", p:4480},
  {al:"UK", no:"UK 851", d:"20:20", a:"22:55", dur:"2h 35m", st:"Non-stop", p:5210},
];
const BUSES = [
  {al:"ZingBus", t:"AC Sleeper (2+1)", d:"21:30", a:"06:15", dur:"8h 45m", p:1199, seats:12},
  {al:"IntrCity SmartBus", t:"AC Sleeper (2+1)", d:"22:00", a:"06:40", dur:"8h 40m", p:1349, seats:6},
  {al:"UPSRTC Volvo", t:"AC Seater (2+2)", d:"23:15", a:"07:30", dur:"8h 15m", p:899, seats:21},
];
const TRAINS = [
  {al:"Vande Bharat Exp", t:"22436 · CC", d:"06:00", a:"14:00", dur:"8h 00m", p:1755, seats:"AVL 42"},
  {al:"Rajdhani Express", t:"12302 · 3A", d:"16:55", a:"09:55", dur:"17h 00m", p:2865, seats:"AVL 18"},
  {al:"Shatabdi Express", t:"12004 · CC", d:"06:10", a:"12:40", dur:"6h 30m", p:1215, seats:"WL 4"},
];
const HOTELS = [
  {id:"villa", n:"Sea-view villa, Candolim", s:"Private pool · 3 guests", p:8450, mrp:9900, r:4.94, ph:"villa", city:"Goa", tag:"Most loved"},
  {id:"resort", n:"Palm Grove Resort, Calangute", s:"Beachfront · breakfast", p:6120, mrp:7200, r:4.81, ph:"resort", city:"Goa"},
  {id:"room", n:"The Bayview Suites, Panjim", s:"City view · free cancellation", p:4380, mrp:5100, r:4.62, ph:"hotelroom", city:"Goa"},
  {id:"hotel", n:"Taj Fort Aguada", s:"Heritage · spa", p:14900, mrp:16900, r:4.9, ph:"hotels", city:"Goa"},
];
const HOLIDAYS = [
  {id:"kerala", n:"Kerala backwaters", s:"5N/6D · houseboat · Munnar", p:28999, ph:"holidays"},
  {id:"maldives", n:"Maldives water villa", s:"4N/5D · all meals · flights", p:54999, ph:"villa"},
  {id:"goa", n:"Goa beach escape", s:"3N/4D · resort · transfers", p:14999, ph:"resort"},
];
const EXP_CATS = [{k:"Dining", ph:"dining"}, {k:"Spa", ph:"spa"}, {k:"Massage", ph:"massage"}, {k:"Cafés", ph:"cafe"}, {k:"Bars", ph:"bar"}, {k:"Events", ph:"concert"}, {k:"Adventure", ph:"adventure"}, {k:"Wellness", ph:"yoga"}];
const VENUES = [
  {id:"skyline", n:"Skyline Social", cat:"Dining", s:"Modern Indian · Aerocity · 2.1 km", cost:"₹2,400 for two", r:4.6, ph:"rooftop", deal:"Flat 20% off + 5% coins",
    pk:[{n:"Table for 2 · dinner", d:"3-course set menu", p:2400, m:3000},{n:"Sunset brunch for 2", d:"Sat & Sun · 12-4 PM", p:2999, m:3699}]},
  {id:"saffron", n:"Saffron Buffet House", cat:"Dining", s:"Buffet · Connaught Place · 4.8 km", cost:"₹1,800 for two", r:4.4, ph:"buffet", deal:"15% off on buffet",
    pk:[{n:"Lunch buffet", d:"Per person · 12-3:30 PM", p:899, m:1049},{n:"Dinner buffet", d:"Per person · 7-11 PM", p:1099, m:1299}]},
  {id:"copper", n:"The Copper Café", cat:"Cafés", s:"Café · Hauz Khas · 6.0 km", cost:"₹900 for two", r:4.5, ph:"cafe", deal:"Free dessert + 10% off",
    pk:[{n:"Brunch for 2", d:"Any day till 1 PM", p:899, m:999}]},
  {id:"ivory", n:"Ivory Spa", cat:"Spa", s:"Spa & wellness · Connaught Place · 3.2 km", cost:"From ₹1,999", r:4.8, ph:"spa", deal:"20% off + 5% SiriPay Coins",
    pk:[{n:"Swedish massage", d:"60 min · full body", p:1999, m:2499},{n:"Deep tissue therapy", d:"75 min · back & shoulders", p:2799, m:3499},{n:"Couple spa ritual", d:"90 min · for two", p:5599, m:6999}]},
  {id:"lotus", n:"Lotus Thai Massage", cat:"Massage", s:"Thai massage · Saket · 5.1 km", cost:"From ₹1,499", r:4.5, ph:"massage", deal:"Flat ₹300 off",
    pk:[{n:"Thai massage", d:"60 min", p:1499, m:1799},{n:"Foot reflexology", d:"45 min", p:999, m:1199}]},
  {id:"hops", n:"Hops & Barrels", cat:"Bars", s:"Brewpub · Cyber Hub · 9 km", cost:"₹2,000 for two", r:4.3, ph:"bar", deal:"1+1 on draught",
    pk:[{n:"Happy hours for 2", d:"4-8 PM", p:1499, m:1999}]},
  {id:"sunburn", n:"Sunburn Arena Live", cat:"Events", s:"Concert · Sat 27 Dec · Noida", cost:"From ₹1,499", r:4.7, ph:"concert", deal:"5% off for SiriPay users",
    pk:[{n:"General admission", d:"Entry from 5 PM", p:1499, m:1599},{n:"Fan pit", d:"Front zone", p:3499, m:3699}]},
  {id:"skydive", n:"Paragliding at Bir Billing", cat:"Adventure", s:"Adventure · Himachal", cost:"From ₹2,999", r:4.9, ph:"adventure", deal:"₹500 off this week",
    pk:[{n:"Tandem flight", d:"15-20 min · video", p:2999, m:3499}]},
  {id:"yoga", n:"Sunrise Yoga Retreat", cat:"Wellness", s:"Wellness · Rishikesh", cost:"From ₹1,299", r:4.6, ph:"yoga", deal:"10% off",
    pk:[{n:"Morning class pass", d:"5 sessions", p:1299, m:1499}]},
];

const OCCASIONS = [
  {k:"Birthday", ph:"occ_birthday"}, {k:"Wedding", ph:"occ_wedding"}, {k:"Anniversary", ph:"occ_anniversary"}, {k:"Diwali", ph:"occ_diwali"},
  {k:"Christmas", ph:"occ_christmas"}, {k:"Thank you", ph:"occ_thankyou"}, {k:"New job", ph:"occ_newjob"}, {k:"Rakhi", ph:"occ_rakhi"},
  {k:"Valentine's", ph:"occ_valentine"}, {k:"New baby", ph:"occ_baby"}, {k:"Farewell", ph:"occ_farewell"}, {k:"Holi", ph:"occ_holi"}, {k:"Mother's Day", ph:"occ_mothers"},
];
const GIFT_PACKS = [
  {k:"food", n:"Food Card", sub:"Swiggy · Zomato · Domino's", brands:["swiggy","zomato","dominos"], off:3, art:"swiggy", bg:"linear-gradient(135deg,#3B1A8E,#6A3BF0)"},
  {k:"travel", n:"Travel Card", sub:"MakeMyTrip · Cleartrip · Air India", brands:["makemytrip","cleartrip","airindia"], off:4, art:"makemytrip", bg:"linear-gradient(135deg,#123A6B,#3F7BD6)"},
  {k:"luxe", n:"Luxe Card", sub:"Taj · Marriott · AJIO", brands:["taj","marriott","ajio"], off:7, art:"taj", bg:"linear-gradient(135deg,#4A2F07,#A67C2B)"},
  {k:"style", n:"Style Card", sub:"Myntra · AJIO · Nykaa", brands:["myntra","ajio","nykaa"], off:5, art:"myntra", bg:"linear-gradient(135deg,#6B0F3A,#D0357A)"},
];

const OFFERS = [
  {t:"16% off", s:"PVR INOX gift cards", c:"Gift cards", featured:true, art:"pvr", till:"31 Dec", go:["brand","pvr"]},
  {t:"Flat ₹100 off on first recharge", s:"Min. recharge ₹199", c:"Recharge", ic:"phone", go:["mobile"]},
  {t:"5% extra SiriPay Coins on gold", s:"On purchases above ₹1,000", c:"Gold", ic:"coin", go:["metal","gold"]},
  {t:"₹500 off on domestic flights", s:"Min. booking ₹4,000", c:"Travel", ic:"plane", go:["flights"]},
  {t:"₹50 cashback on electricity bill", s:"Once per month", c:"Recharge", ic:"bolt", go:["bill","electricity"]},
  {t:"13.75% off Taj Experiences", s:"Stays, dining and spa", c:"Gift cards", ic:"gift", go:["brand","taj"]},
  {t:"Flat 20% off at Skyline Social", s:"Dine-out festival · ends Sunday", c:"Travel", ic:"dining", go:["venue","skyline"]},
];

const NOTIFS = [
  {ic:"bolt", t:"BSES bill due on 24 Dec", s:"₹2,340 · pay now and earn 23 coins", ago:"2h", unread:true, go:["bill","electricity"]},
  {ic:"gift", t:"Your Myntra card is ready", s:"₹5,000 card saved in My gift cards", ago:"Today", unread:true, go:["mycards"]},
  {ic:"plane", t:"Web check-in is open", s:"IndiGo 6E 512 · DEL → GOI · Fri, 26 Dec", ago:"Yesterday", go:["bookings"]},
  {ic:"coin", t:"Gold is up 0.82% today", s:"24K at ₹7,842/g - buy from ₹10", ago:"Yesterday", go:["metal","gold"]},
  {ic:"tag", t:"Weekend deal: 16% off PVR INOX", s:"Ends Sunday midnight", ago:"2d", go:["brand","pvr"]},
];

const FAQ = [
  ["How do I buy a gift card?", "Open Gift cards, pick a brand and value, then add to cart or tap Buy now. The card is delivered instantly and saved in My gift cards."],
  ["Where can I find my gift cards?", "Go to Gift › My gift cards, or Orders › Gift cards. Tap any card to see its number and PIN."],
  ["My recharge failed but money was deducted", "Failed payments are refunded to the source automatically within 24 hours. You can track it in Orders."],
  ["How do I check gift card balance?", "Open the card in My gift cards - the balance updates every time you use it on the brand's app."],
  ["Can I send a gift card to someone?", "Yes. Use Gift › Create a gift, choose a theme and a card, and share the link on WhatsApp or SMS."],
  ["How do I sell my digital gold?", "Open Gold & Silver › Sell. The amount reaches your SiriPay wallet instantly."],
  ["How do I cancel a flight booking?", "Open Orders › Travel, select the booking and tap Cancel. Refunds follow the airline's rules."],
];

/* starting state - matches the Figma demo user */
const SEED = () => ({
  v: 3,
  auth: false, onboarded: false,
  user: {name:"Anshul Malik", phone:"9876543210", email:"anshul.malik@gmail.com", avatar:null, dob:null},
  wallet: 1240, coins: 250, saved: 1286,
  perms: {location:null, contacts:null, sms:null},
  cart: [{id:"myntra", v:5000, q:1}, {id:"swiggy", v:1000, q:1}, {id:"pvr", v:500, q:1}],
  gold: 2.384, silver: 48.2,
  cards: [
    {id:"myntra", v:5000, no:"6001 2200 8811 4521", pin:"482916", exp:"19 Dec 2027", status:"Active"},
    {id:"amazon", v:2000, no:"AQ7K-9TRM-55LP", pin:"-", exp:"02 Nov 2027", status:"Active"},
    {id:"starbucks", v:1500, no:"7019 4433 2210 8812", pin:"7731", exp:"31 Dec 2026", status:"Active", soon:true},
    {id:"pvr", v:850, no:"PVR8 8120 4412", pin:"1290", exp:"14 Mar 2027", status:"Active"},
    {id:"swiggy", v:500, no:"SWG-77DK-2P4L", pin:"-", exp:"Used on 2 Dec", status:"Used"},
  ],
  bookings: [
    {k:"exp", t:"Ivory Spa · Swedish massage", s:"Sat, 20 Dec · 4:00 PM · 1 guest", ph:"spa", st:"Confirmed", when:"up"},
    {k:"flight", t:"IndiGo 6E 512 · DEL → GOI", s:"Fri, 26 Dec · 06:10 · PNR X7KQ2M", ph:"flights", st:"Confirmed", when:"up"},
    {k:"hotel", t:"Sea-view villa, Candolim", s:"26-28 Dec · 2 nights · 2 guests", ph:"villa", st:"Confirmed", when:"up"},
    {k:"exp", t:"Skyline Social · table for 2", s:"Wed, 31 Dec · 8:30 PM", ph:"rooftop", st:"Pending", when:"up"},
    {k:"hotel", t:"The Bayview Suites, Panjim", s:"12-14 Oct · 2 nights", ph:"hotelroom", st:"Completed", when:"past"},
    {k:"flight", t:"Akasa QP 1102 · BOM → DEL", s:"2 Nov · cancelled by you", ph:"flights", st:"Cancelled", when:"cancel"},
  ],
  orders: [
    {id:"SP2612191243001", cat:"gift", day:"Today", t:"Myntra gift card · ₹5,000", s:"Gift card · 12:43 PM", amt:4825, st:"Delivered", vis:["card","myntra"]},
    {id:"SP2612191240087", cat:"bill", day:"Today", t:"BSES Rajdhani · electricity", s:"Bill · BBPS ref BD0129844712", amt:2340, st:"Paid", vis:["ph","electricity"]},
    {id:"EXP-20412", cat:"exp", day:"Today", t:"Ivory Spa · Swedish massage", s:"Experience · Sat, 20 Dec", amt:1999, st:"Upcoming", vis:["ph","spa"]},
    {id:"X7KQ2M", cat:"travel", day:"Yesterday", t:"IndiGo DEL → GOI", s:"Flight · PNR X7KQ2M", amt:3612, st:"Upcoming", vis:["ph","flights"]},
    {id:"SP2612191005019", cat:"bill", day:"Yesterday", t:"Jio prepaid · 98765 43210", s:"Recharge · ₹299 plan", amt:294, st:"Success", vis:["ph","mobile"]},
    {id:"SPG2612180930", cat:"gold", day:"Yesterday", t:"Digital gold · 0.2493 g", s:"Gold · invoice emailed", amt:2000, st:"Added", vis:["ph","gold"]},
    {id:"SP2612121811", cat:"bill", day:"12 Dec", t:"HDFC FASTag · DL3C AB 1234", s:"Recharge", amt:500, st:"Success", vis:["ph","fastag"]},
    {id:"SP2612121530", cat:"gift", day:"12 Dec", t:"PVR INOX gift card · ₹500", s:"Gift card", amt:420, st:"Delivered", vis:["card","pvr"]},
    {id:"SP2612120944", cat:"bill", day:"12 Dec", t:"Airtel Xstream Fiber", s:"Bill · failed, refunded", amt:999, st:"Refunded", vis:["ph","broadband"]},
  ],
  ledger: [
    {day:"Today", t:"Myntra gift card", s:"12:43 PM · Gift card", a:-4825, ic:"gift"},
    {day:"Today", t:"BSES Rajdhani", s:"12:40 PM · Electricity bill", a:-2340, ic:"bolt"},
    {day:"Today", t:"SiriPay Coins earned", s:"12:40 PM · Bill payment", a:23, coin:true, ic:"coin"},
    {day:"Yesterday", t:"IndiGo DEL → GOI", s:"6:12 PM · Flight", a:-3612, ic:"plane"},
    {day:"Yesterday", t:"Jio prepaid", s:"10:05 AM · ₹299 plan", a:-294, ic:"phone"},
    {day:"Yesterday", t:"Digital gold", s:"9:30 AM · 0.2493 g", a:-2000, ic:"coin"},
  ],
  notifs: NOTIFS.map(n => ({...n})),
  sip: null, autopay: {}, settings: {lock:true, notif:true, remind:true},
  notifyMe: {},
  apps: {swiggy: true, uber: true}, chat: [], aiPending: null,
});
