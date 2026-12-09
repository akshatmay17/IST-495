// lib/data.ts -- the app's built-in reference data (no database needed):
//   TRANSFER_PROGRAMS  airline and hotel partners for each points program (Travel screen)
//   CARD_DB            the catalog of 50+ US credit cards (Add Card, Optimizer, Compare...)
//   SAMPLE_BILLS       example shared bills for the Split screen
//   QCHIPS             suggested questions shown in the Advisor chat
//   bestCardFor()      picks the user's best card for a kind of purchase
//
// The card details were checked by hand against issuers' public pages in
// 2026. Offers change often, so the app labels them as a snapshot.

import { f } from "@/lib/format";
import type { Bill, CreditCard, Goal, UserProfile } from "@/lib/types";

/* ============================================================
   TRANSFER PARTNERS -- real airline/hotel transfer data
   ============================================================ */
// Each entry: the program, the card issuer it belongs to, a short tip, and
// its airline and hotel partners. ratio = how points convert, e.g. "1:1"
// means 1,000 card points become 1,000 airline miles.
export const TRANSFER_PROGRAMS = [
  {
    id:"chase", name:"Chase Ultimate Rewards", issuer:"Chase", color:"#2563EB",
    note:"Southwest only partners with Chase -- if you fly Southwest, this is the only program that gets you there.",
    airlines:[
      {name:"United MileagePlus", ratio:"1:1", best:"Domestic flights & Star Alliance partners"},
      {name:"Southwest Rapid Rewards", ratio:"1:1", best:"Companion Pass pursuers, no blackout dates"},
      {name:"JetBlue TrueBlue", ratio:"1:1", best:"Northeast & Caribbean routes"},
      {name:"British Airways Avios", ratio:"1:1", best:"Short-haul partner flights, distance-based pricing"},
      {name:"Air France/KLM Flying Blue", ratio:"1:1", best:"Transatlantic Business Class to Europe"},
      {name:"Virgin Atlantic Flying Club", ratio:"1:1", best:"ANA & Delta partner awards"},
      {name:"Iberia Avios", ratio:"1:1", best:"Spain & South America routes"},
      {name:"Aer Lingus Avios", ratio:"1:1", best:"Ireland & transatlantic"},
      {name:"Emirates Skywards", ratio:"1:1", best:"First/Business Class to Middle East & Asia"},
      {name:"Singapore Airlines KrisFlyer", ratio:"1:1", best:"Premium cabin to Asia"},
    ],
    hotels:[
      {name:"World of Hyatt", ratio:"1:1*", best:"Best hotel redemption value of any program", flag:"*Sapphire Reserve keeps 1:1. New Sapphire Preferred/Ink Business Preferred applicants (since June 15, 2026) get a worse 4:3 ratio -- existing cardholders keep 1:1 until Sept 30, 2026."},
      {name:"Marriott Bonvoy", ratio:"1:1", best:"Largest hotel footprint worldwide"},
      {name:"IHG One Rewards", ratio:"1:1", best:"Rarely the best value -- usually better to book via portal or transfer elsewhere"},
      {name:"World of Wyndham", ratio:"1:1", best:"Added Feb 2026 -- budget-friendly stays"},
    ],
  },
  {
    id:"amex", name:"Amex Membership Rewards", issuer:"Amex", color:"#C9A24C",
    note:"Most partners of any program (20 total). Amex charges a 60-cent-per-1,000-point fee (capped ~$99) when transferring to U.S. airline partners -- factor this into your math.",
    airlines:[
      {name:"Delta SkyMiles", ratio:"1:1", best:"Only way to transfer MR points to Delta"},
      {name:"Air France/KLM Flying Blue", ratio:"1:1", best:"Frequent promo transfer bonuses (25-30%)"},
      {name:"ANA Mileage Club", ratio:"1:1", best:"First Class to Japan -- legendary value"},
      {name:"British Airways Avios", ratio:"1:1", best:"Short-haul & distance-based awards"},
      {name:"Cathay Pacific Asia Miles", ratio:"1:1", best:"Business/First to Asia"},
      {name:"Emirates Skywards", ratio:"1:1", best:"Emirates First Class suites"},
      {name:"Singapore Airlines KrisFlyer", ratio:"1:1", best:"Suites Class -- one of aviation's best products"},
      {name:"Virgin Atlantic Flying Club", ratio:"1:1", best:"ANA & Delta partner bookings, 25-30% transfer bonuses"},
      {name:"Air Canada Aeroplan", ratio:"1:1", best:"Star Alliance flexibility, no fuel surcharges"},
      {name:"Avianca LifeMiles", ratio:"1:1", best:"Star Alliance awards, mixed-cabin pricing"},
      {name:"Hawaiian Airlines", ratio:"1:1", best:"Hawaii routes"},
      {name:"JetBlue TrueBlue", ratio:"1:1", best:"Northeast U.S. routes"},
      {name:"Qantas Frequent Flyer", ratio:"1:1", best:"Australia & South Pacific"},
      {name:"Etihad Guest", ratio:"1:1", best:"Transfers end permanently June 30, 2026", flag:"This partnership is being discontinued -- transfer before the deadline if planning to use it."},
    ],
    hotels:[
      {name:"Marriott Bonvoy", ratio:"1:1", best:"Largest hotel network"},
      {name:"Hilton Honors", ratio:"1:2", best:"Double points on transfer -- decent for mid-tier Hilton stays"},
      {name:"Choice Privileges", ratio:"1:1", best:"Budget hotel stays"},
    ],
  },
  {
    id:"citi", name:"Citi ThankYou Points", issuer:"Citi", color:"#56CCF2",
    note:"Smaller partner list (11 airlines, no hotels) but strong for Asia and Europe routes via Cathay Pacific and Air France/KLM.",
    airlines:[
      {name:"JetBlue TrueBlue", ratio:"1:1", best:"Northeast & Caribbean"},
      {name:"Virgin Atlantic Flying Club", ratio:"1:1", best:"ANA & Delta partner awards"},
      {name:"Air France/KLM Flying Blue", ratio:"1:1", best:"Europe routes, promo bonuses"},
      {name:"Cathay Pacific Asia Miles", ratio:"1:1", best:"Business/First to Asia"},
      {name:"Emirates Skywards", ratio:"1:1", best:"Middle East & luxury cabins"},
      {name:"EVA Air Infinity MileageLands", ratio:"1:1", best:"Taiwan & Asia routes"},
      {name:"Qantas Frequent Flyer", ratio:"1:1", best:"Australia routes"},
      {name:"Singapore Airlines KrisFlyer", ratio:"1:1", best:"Premium cabins to Asia"},
      {name:"Thai Airways Royal Orchid Plus", ratio:"1:1", best:"Southeast Asia"},
      {name:"Turkish Airlines Miles&Smiles", ratio:"1:1", best:"Sweet-spot pricing to Europe/Africa"},
      {name:"Avianca LifeMiles", ratio:"1:1", best:"Star Alliance flexibility"},
    ],
    hotels:[],
  },
  {
    id:"capone", name:"Capital One Miles", issuer:"Capital One", color:"#E43F5A",
    note:"No hotel partners, but a strong airline list with several partners not found in Chase or Amex (TAP Portugal, Finnair, Virgin Red).",
    airlines:[
      {name:"Air Canada Aeroplan", ratio:"1:1", best:"Star Alliance, no fuel surcharges"},
      {name:"Air France/KLM Flying Blue", ratio:"1:1", best:"Europe routes, promo bonuses"},
      {name:"British Airways Avios", ratio:"1:1", best:"Short-haul distance-based pricing"},
      {name:"Cathay Pacific Asia Miles", ratio:"1:1", best:"Asia premium cabins"},
      {name:"Emirates Skywards", ratio:"1:1", best:"Middle East & luxury cabins"},
      {name:"Etihad Guest", ratio:"1:1", best:"Abu Dhabi routes"},
      {name:"EVA Air Infinity MileageLands", ratio:"1:1", best:"Taiwan & Asia"},
      {name:"Finnair Plus", ratio:"1:1", best:"Nordic & Asia via Helsinki"},
      {name:"Qantas Frequent Flyer", ratio:"1:1", best:"Australia routes"},
      {name:"Singapore Airlines KrisFlyer", ratio:"1:1", best:"Premium cabins to Asia"},
      {name:"TAP Air Portugal Miles&Go", ratio:"1:1", best:"Portugal & Europe stopover routes"},
      {name:"Turkish Airlines Miles&Smiles", ratio:"1:1", best:"Sweet-spot Europe/Africa pricing"},
      {name:"Avianca LifeMiles", ratio:"1:1", best:"Star Alliance, mixed-cabin awards"},
      {name:"Virgin Red", ratio:"1:1", best:"Virgin Atlantic flights"},
    ],
    hotels:[],
  },
];
// Map a card's issuer to its transfer program (only true for points/miles cards, not cash back)
export const issuerToProgram = (issuer:string) => TRANSFER_PROGRAMS.find(p=>p.issuer===issuer);

/* ============================================================
   CARD DATABASE -- 50+ real US cards
   ============================================================ */
// Each card has:
//   id           short stable id, stored with the user's card as dbId
//   name/issuer  display name and bank
//   apr          interest rate range as published by the issuer
//   gradient     the colors used for the card's artwork in the app
//   rewardRate   earning rates, comma-separated ("4x Dining, 4x Groceries");
//                bestCardFor() and the Optimizer read the numbers from this text
//   annualFee    in US dollars
//   signupBonus, bestFor, keyBenefits, bestPlaces, notGoodFor
//                the details shown on the Add Card screen
//   category     "travel", "cashback", ... used by the search filter chips
export const CARD_DB = [
  {
    id:"csr", name:"Sapphire Reserve", issuer:"Chase", apr:"22.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#0F1832 0%,#1E3A6E 50%,#0D2347 100%)",
    accentColor:"#4F9BF5", rewardRate:"8x Chase Travel, 4x Direct, 3x Dining", annualFee:795, perksValue:1400, cashback:"Points", category:"travel",
    signupBonus:"125,000 points after spending $6,000 in first 3 months -- worth $2,500+ toward travel (current elevated offer, highest ever)",
    bestFor:["Restaurants & dining worldwide","Flights, hotels, car rentals","Airport lounge access (Priority Pass)","Luxury hotel collection benefits","Travel insurance & trip protection"],
    keyBenefits:["$300 annual travel credit (auto-applied)","$500 annual hotel credit via The Edit by Chase","$300 annual dining credit (Sapphire Reserve Exclusive Tables)","Priority Pass Select + Chase Sapphire Lounge access","8x on all Chase Travel, 4x on direct flights & hotels","Primary rental car insurance + comprehensive trip protection","IHG One Rewards Platinum Elite status","Apple TV+ and Apple Music complimentary subscriptions"],
    bestPlaces:["Any restaurant or cafe","Airlines & hotel bookings","Uber & Lyft rides","Chase Ultimate Rewards travel portal","Partner hotels: Hyatt, IHG, Marriott"],
    notGoodFor:["Groceries (only 1x)","Gas stations (only 1x)","Bills and subscriptions (only 1x)"],
  },
  {
    id:"csp", name:"Sapphire Preferred", issuer:"Chase", apr:"19.24%-27.49% Variable",
    gradient:"linear-gradient(135deg,#0A2240 0%,#1A4A80 50%,#0A2240 100%)",
    accentColor:"#5BA8F7", rewardRate:"3x Dining, 2x Travel", annualFee:95, perksValue:220, cashback:"Points", category:"travel",
    signupBonus:"75,000 points after spending $4,000 in first 3 months -- worth $935+ toward travel",
    bestFor:["Dining and restaurants","Travel bookings","Streaming services (2x)","Online grocery (3x)"],
    keyBenefits:["$50 annual hotel credit through Chase portal","25% more value redeeming through Chase portal","Trip delay & cancellation insurance","No foreign transaction fees","Secondary rental car insurance"],
    bestPlaces:["Restaurants and takeout","Hotel and flight bookings","Streaming: Netflix, Spotify, Hulu","Grocery delivery: DoorDash, Instacart"],
    notGoodFor:["In-store grocery shopping (1x)","Gas (1x)","General merchandise (1x)"],
  },
  {
    id:"cff", name:"Freedom Flex", issuer:"Chase", apr:"19.99%-28.74% Variable",
    gradient:"linear-gradient(135deg,#1A1A2E 0%,#16213E 50%,#0F3460 100%)",
    accentColor:"#E94560", rewardRate:"5x Rotating categories", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 cash bonus after spending $500 in first 3 months",
    bestFor:["Quarterly rotating 5x categories","Drugstores (3x always)","Dining (3x always)","Travel through Chase portal (5x)"],
    keyBenefits:["5% on rotating quarterly categories (up to $1,500/quarter)","3% on dining and drugstores","No annual fee","Cell phone protection","Purchase protection up to $500"],
    bestPlaces:["Rotating Q categories: groceries, gas, Amazon, PayPal, select merchants","CVS, Walgreens, Rite Aid (3x)","Restaurants (3x)"],
    notGoodFor:["Everything else (only 1x)","Must activate quarterly bonuses manually"],
  },
  {
    id:"cfu", name:"Freedom Unlimited", issuer:"Chase", apr:"19.99%-28.74% Variable",
    gradient:"linear-gradient(135deg,#1C1C2E 0%,#2C2C5E 50%,#1C1C2E 100%)",
    accentColor:"#A78BFA", rewardRate:"1.5x Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"Additional 1.5% on everything for first year (total 3% on all purchases up to $20,000)",
    bestFor:["Everyday catch-all spending","Categories other cards miss","Pharmacies (3x)","Dining (3x)"],
    keyBenefits:["Flat 1.5% on every purchase -- no categories to track","3% on dining and drugstores","No annual fee","Pairs perfectly with Sapphire cards to unlock 50% more value","Purchase and trip cancellation protection"],
    bestPlaces:["Anything your other cards dont cover","Amazon, Walmart, Target","Gas stations (1.5x -- decent fallback)","Bills and subscriptions"],
    notGoodFor:["Anywhere you have a category card -- always use the better card first"],
  },
  {
    id:"amg", name:"Gold Card", issuer:"Amex", apr:"21.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#2C1A00 0%,#8B6010 35%,#C9920A 65%,#8B6010 100%)",
    accentColor:"#F0B429", rewardRate:"4x Dining & Groceries, 5x Hotels via Amex", annualFee:325, perksValue:424, cashback:"Points", category:"dining",
    signupBonus:"Up to 100,000 Membership Rewards points after spending $8,000 in first 6 months (2026 refresh; offers vary by applicant)",
    bestFor:["Restaurants and dining worldwide","US supermarkets (up to $25k/year)","Flights booked directly with airlines","All other travel (2x)"],
    keyBenefits:["$120 Uber Cash credit annually ($10/month)","$120 dining credit at Grubhub, Cheesecake Factory, Goldbelly, Wine.com","4x at US supermarkets -- best grocery card in US","4x at restaurants worldwide -- including food delivery","No foreign transaction fees","Trip delay insurance"],
    bestPlaces:["Every restaurant, cafe, and food delivery app","Whole Foods, Kroger, Safeway, Trader Joes, Costco","Grubhub, DoorDash, Seamless, Uber Eats","Direct airline bookings (2x)","Amex Travel portal"],
    notGoodFor:["Hotels (only 1x unless booked via Amex)","Gas stations (only 1x)","Drug stores (only 1x)"],
  },
  {
    id:"amp", name:"Platinum Card", issuer:"Amex", apr:"20.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#1A1A1A 0%,#3D3D3D 50%,#1A1A1A 100%)",
    accentColor:"#C0C0C0", rewardRate:"5x Flights & Hotels", annualFee:895, perksValue:3500, cashback:"Points", category:"travel",
    signupBonus:"Up to 175,000 Membership Rewards points after spending $12,000 in first 6 months (offers vary; fee is $895/year as of 2026)",
    bestFor:["Frequent flyers -- 5x on all flights","Luxury hotel stays","Lounge access worldwide","Premium travel benefits"],
    keyBenefits:["$200 airline fee credit annually","$200 hotel credit (Fine Hotels + Resorts)","$240 digital entertainment credit","$155 Walmart+ credit","$100 Saks Fifth Avenue credit","Centurion Lounge + Priority Pass access","Global Entry / TSA PreCheck credit","Hotel status: Marriott Gold, Hilton Gold"],
    bestPlaces:["Direct airline ticket purchases (5x)","Fine Hotels and Resorts collection","Centurion Lounges at major airports","Amex Travel portal","Saks Fifth Avenue"],
    notGoodFor:["Dining (only 1x -- use Amex Gold instead)","Groceries (only 1x)","Everyday spending -- fee is only worth it for heavy travelers"],
  },
  {
    id:"ambc", name:"Blue Cash Preferred", issuer:"Amex", apr:"19.24%-29.99% Variable",
    gradient:"linear-gradient(135deg,#001B5E 0%,#0038A8 50%,#001B5E 100%)",
    accentColor:"#60A5FA", rewardRate:"6x Groceries, 6x Streaming", annualFee:95, perksValue:240, cashback:"Cash Back", category:"groceries",
    signupBonus:"$250 back after spending $3,000 in first 6 months",
    bestFor:["US supermarkets -- best grocery cashback card","Streaming services (Netflix, Disney+, Spotify)","US gas stations (3%)","Transit: subway, buses, taxis (3%)"],
    keyBenefits:["6% at US supermarkets up to $6,000/year","6% on select US streaming","3% at US gas stations","3% on transit (Uber, Lyft, trains, buses)","$84 Disney Bundle credit ($7/month)","Car rental loss and damage insurance"],
    bestPlaces:["Whole Foods, Trader Joes, Kroger, Safeway, Costco, Walmart grocery","Netflix, Hulu, Disney+, Peacock, Spotify, Apple Music","Shell, Exxon, BP, Chevron","Uber, Lyft, Amtrak, transit passes"],
    notGoodFor:["Dining out (only 1x -- use Amex Gold)","Warehouse clubs count as 1x not 6x","International purchases"],
  },
  {
    id:"ambu", name:"Blue Cash Everyday", issuer:"Amex", apr:"19.24%-29.99% Variable",
    gradient:"linear-gradient(135deg,#001B5E 0%,#003092 50%,#001B5E 100%)",
    accentColor:"#93C5FD", rewardRate:"3x Groceries", annualFee:0, perksValue:0, cashback:"Cash Back", category:"groceries",
    signupBonus:"$200 back after spending $2,000 in first 6 months",
    bestFor:["US supermarkets (no annual fee version)","Online shopping (3%)","US gas stations (2%)"],
    keyBenefits:["3% at US supermarkets up to $6,000/year","3% on online shopping","2% at US gas stations","No annual fee","Car rental loss and damage insurance"],
    bestPlaces:["Whole Foods, Kroger, Safeway, Target grocery","Amazon, Walmart.com, online retailers","Shell, Exxon, BP, Chevron"],
    notGoodFor:["Worth upgrading to Blue Cash Preferred if you spend $31+/month on groceries"],
  },
  {
    id:"covx", name:"Venture X", issuer:"Capital One", apr:"19.49%-28.49% Variable",
    gradient:"linear-gradient(135deg,#080C18 0%,#0D1F3C 50%,#162B50 100%)",
    accentColor:"#38BDF8", rewardRate:"2x Everything, 5x Travel", annualFee:395, perksValue:620, cashback:"Miles", category:"travel",
    signupBonus:"75,000 miles after spending $4,000 in first 3 months -- worth $750 in travel",
    bestFor:["All everyday spending (flat 2x)","Travel booked through Capital One portal (5x)","Hotels and car rentals (5x portal)","Flights booked through portal (5x)"],
    keyBenefits:["$300 travel credit for Capital One portal bookings","10,000 miles anniversary bonus (worth $100)","Priority Pass lounge access for primary cardholder (guest access limited starting Feb 2026)","Capital One lounge access","No foreign transaction fees","Cell phone protection","Global Entry / TSA PreCheck credit"],
    bestPlaces:["Capital One Travel portal for 5x","Every purchase for flat 2x (best catch-all premium card)","Airports with Capital One Lounges: DFW, DEN, LAS, IAD","Any hotel or airline via portal"],
    notGoodFor:["If you dont use Capital One travel portal -- loses much of its value","Dining category-specific spending (Amex Gold is better)"],
  },
  {
    id:"cov", name:"Venture", issuer:"Capital One", apr:"19.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#0A1628 0%,#1A3A5C 50%,#0A1628 100%)",
    accentColor:"#60A5FA", rewardRate:"2x Everything", annualFee:95, perksValue:0, cashback:"Miles", category:"travel",
    signupBonus:"75,000 miles after spending $4,000 in first 3 months",
    bestFor:["Simple flat-rate travel rewards","No category tracking needed","Hotels and flights (2x everywhere)"],
    keyBenefits:["2x miles on every purchase","No foreign transaction fees","Global Entry / TSA PreCheck credit ($100)","Transfer miles to 15+ travel partners","Miles never expire"],
    bestPlaces:["Literally everywhere -- flat 2x","Great fallback card for any purchase"],
    notGoodFor:["Category-specific spending where other cards earn 3x-6x"],
  },
  {
    id:"coqs", name:"Quicksilver", issuer:"Capital One", apr:"19.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#1A1018 0%,#3A1A30 50%,#1A1018 100%)",
    accentColor:"#E879F9", rewardRate:"1.5x Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 after spending $500 in first 3 months",
    bestFor:["Simple no-fee cashback","No category tracking","International travel (no FX fee)"],
    keyBenefits:["1.5% cash back on every purchase","No annual fee","No foreign transaction fees","0% intro APR for 15 months on purchases"],
    bestPlaces:["Any purchase you cant categorize","International purchases (no FX fee unlike many no-fee cards)"],
    notGoodFor:["Domestic dining, groceries, travel -- better cards exist for each"],
  },
  {
    id:"cdc", name:"Double Cash", issuer:"Citi", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#0F1923 0%,#1A2F42 50%,#0F1923 100%)",
    accentColor:"#34D399", rewardRate:"2% Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 cash back after spending $1,500 in first 6 months",
    bestFor:["Best flat-rate cashback with no annual fee","1% when you buy + 1% when you pay","Great for paying off balances"],
    keyBenefits:["2% on everything (1% purchase + 1% payment)","No annual fee","Convert to ThankYou points if you have Citi Premier","0% intro APR on balance transfers for 18 months"],
    bestPlaces:["Everything you buy and pay off monthly","Pairs with Citi Premier for transfer value"],
    notGoodFor:["Carrying a balance -- the 1% on payment is lost"],
  },
  {
    id:"cpc", name:"Premier", issuer:"Citi", apr:"21.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#0A1628 0%,#1A3360 50%,#0A1628 100%)",
    accentColor:"#6366F1", rewardRate:"3x Hotels, Air, Dining", annualFee:95, perksValue:0, cashback:"Points", category:"travel",
    signupBonus:"60,000 points after spending $4,000 in first 3 months",
    bestFor:["Hotels (3x)","Flights (3x)","Restaurants (3x)","Grocery stores (3x)","Gas stations (3x)"],
    keyBenefits:["3x on 5 major categories simultaneously","$100 annual hotel savings benefit","Transfer to 16 airline partners","No foreign transaction fees","Points worth 1 cent each or more via transfers"],
    bestPlaces:["Any hotel worldwide (3x)","Any airline booking (3x)","Restaurants and cafes (3x)","Supermarkets (3x)","Gas stations (3x)"],
    notGoodFor:["Lounge access","Premium travel protections (use Chase Sapphire for those)"],
  },
  {
    id:"disc", name:"Discover it", issuer:"Discover", apr:"17.24%-28.24% Variable",
    gradient:"linear-gradient(135deg,#1A0A00 0%,#7A3800 50%,#1A0A00 100%)",
    accentColor:"#FB923C", rewardRate:"5x Rotating, 1x Other", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"Cashback Match -- Discover matches all cash back earned in first year automatically",
    bestFor:["First year -- cashback doubled on everything","Quarterly 5% rotating categories","No annual fee","Gas, restaurants, Amazon, grocery (rotating)"],
    keyBenefits:["Cashback Match in year 1 = effectively 10% on rotating, 2% on everything","5% on rotating categories (up to $1,500/quarter)","Free FICO credit score monthly","No foreign transaction fees","Free social security number alerts"],
    bestPlaces:["Gas stations when its the 5% category","Amazon.com when its the 5% category","Restaurants when its the 5% category","Grocery stores when its the 5% category"],
    notGoodFor:["Not widely accepted internationally","After year 1 cashback match ends, less competitive"],
  },
  {
    id:"apple", name:"Apple Card", issuer:"Apple/Goldman Sachs", apr:"19.24%-29.49% Variable",
    gradient:"linear-gradient(135deg,#1C1C1E 0%,#2C2C2E 50%,#1C1C1E 100%)",
    accentColor:"#F5F5F7", rewardRate:"3% Apple, 2% Apple Pay", annualFee:0, perksValue:0, cashback:"Daily Cash", category:"cashback",
    signupBonus:"No traditional signup bonus -- Daily Cash paid instantly every day",
    bestFor:["Apple purchases -- App Store, Apple Music, Apple TV+","Apple Pay at any contactless terminal","Merchants that dont accept Apple Pay (titanium card, 1%)"],
    keyBenefits:["3% Daily Cash at Apple and Apple Pay partners (Uber, Nike, Panera, Exxon)","2% Daily Cash on any Apple Pay purchase","No fees -- no annual, no foreign transaction, no late fee","Daily Cash paid instantly to Apple Cash","Privacy focused -- no card number on physical card","0% financing on Apple products"],
    bestPlaces:["Apple Store and Apple.com","App Store and Apple subscriptions","Uber and Uber Eats (3%)","Nike stores and Nike.com (3%)","Panera Bread (3%)","Exxon and Mobil stations (3%)","Any store with contactless Apple Pay terminal (2%)"],
    notGoodFor:["Places that dont accept Apple Pay (only 1% with physical card)","Non-Apple purchases where other cards earn 2-6%"],
  },
  {
    id:"wells", name:"Active Cash", issuer:"Wells Fargo", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#140000 0%,#480000 50%,#140000 100%)",
    accentColor:"#F87171", rewardRate:"2% Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 cash rewards bonus after spending $500 in first 3 months",
    bestFor:["Simple flat 2% cashback on everything","No annual fee","Cell phone protection is unique for no-fee card"],
    keyBenefits:["Unlimited 2% cash rewards on all purchases","No annual fee","$600 cell phone protection when you pay your bill with the card","0% intro APR for 15 months","Access to Wells Fargo ATMs worldwide"],
    bestPlaces:["Everything -- it is a flat 2% catch-all","Pay your cell phone bill with it for free phone protection"],
    notGoodFor:["Category spenders -- Amex Gold and Chase Freedom earn more in categories"],
  },
  {
    id:"boar", name:"Customized Cash Rewards", issuer:"Bank of America", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#001A3A 0%,#003580 50%,#001A3A 100%)",
    accentColor:"#60A5FA", rewardRate:"3% Choice category, 2% Grocery", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 online cash rewards bonus after spending $1,000 in first 90 days",
    bestFor:["Your chosen 3% category (gas, online shopping, dining, travel, drug stores, or home improvement)","Grocery stores and wholesale clubs (2%)","Preferred Rewards members -- earn up to 75% more"],
    keyBenefits:["Choose your own 3% category and change monthly","2% at grocery stores and wholesale clubs","No annual fee","Bank of America Preferred Rewards = 25-75% bonus on earnings","$2,500 combined quarterly cap on 2% and 3% categories"],
    bestPlaces:["Your chosen 3% category -- gas stations, Amazon, restaurants, etc","Costco, BJs, Sams Club (2%)","Grocery stores (2%)"],
    notGoodFor:["Spending above $2,500/quarter in bonus categories (drops to 1%)","Without Preferred Rewards, competitive cards earn more"],
  },
  {
    id:"usb", name:"Altitude Reserve", issuer:"US Bank", apr:"21.24%-28.24% Variable",
    gradient:"linear-gradient(135deg,#0A0A1A 0%,#1A1A40 50%,#0A0A1A 100%)",
    accentColor:"#818CF8", rewardRate:"3x Mobile Pay & Travel", annualFee:400, perksValue:500, cashback:"Points", category:"travel",
    signupBonus:"50,000 points after spending $4,500 in first 90 days -- worth $750 in travel",
    bestFor:["Mobile Pay purchases (Apple Pay, Google Pay, Samsung Pay -- 3x)","Travel purchases (3x)","Anyone who pays with phone at most retailers"],
    keyBenefits:["$325 annual travel and dining credit","3x on all mobile wallet purchases -- huge category","Real-time mobile rewards -- redeem against any travel purchase","Priority Pass airport lounge access","Global Entry or TSA PreCheck credit","No foreign transaction fees"],
    bestPlaces:["Any store accepting Apple Pay or Google Pay -- earns 3x","Hotels, flights, rental cars (3x)","Restaurants via mobile pay (3x)"],
    notGoodFor:["Stores not accepting mobile payments","Lower-value points than Chase/Amex for complex redemptions"],
  },
  {
    id:"mar", name:"Marriott Bonvoy Boundless", issuer:"Chase", apr:"21.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#1A0A00 0%,#4A1A00 50%,#1A0A00 100%)",
    accentColor:"#FB923C", rewardRate:"6x Marriott, 2x All", annualFee:95, perksValue:200, cashback:"Points", category:"hotel",
    signupBonus:"3 Free Night Awards (each worth up to 50,000 points) after spending $3,000 in first 3 months",
    bestFor:["Marriott hotel stays worldwide (6x)","Everyday spending to earn toward free nights","Marriott Silver Elite status automatically"],
    keyBenefits:["One Free Night Award every card anniversary (up to 35,000 points)","Marriott Bonvoy Silver Elite status","15 Elite Night Credits toward status each year","6x points at 8,000+ Marriott properties worldwide","2x on everything else","No foreign transaction fees"],
    bestPlaces:["All Marriott brands: Marriott, Sheraton, Westin, W Hotels, St. Regis, Ritz-Carlton","Marriott Bonvoy restaurants and spas","Everyday spending to accumulate free nights"],
    notGoodFor:["Non-Marriott hotels","Travel booked outside Marriott ecosystem"],
  },
  {
    id:"hlt", name:"Hilton Honors Surpass", issuer:"Amex", apr:"21.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#001028 0%,#002060 50%,#001028 100%)",
    accentColor:"#60A5FA", rewardRate:"12x Hilton, 6x Grocery & Restaurant", annualFee:150, perksValue:300, cashback:"Points", category:"hotel",
    signupBonus:"130,000 Hilton Honors points after spending $3,000 in first 6 months",
    bestFor:["Hilton hotel stays -- highest multiplier of any Hilton card (12x)","US supermarkets (6x)","US restaurants and dining (6x)","US gas stations (3x)"],
    keyBenefits:["Hilton Honors Gold status automatically (worth lounge access at many properties)","Free Weekend Night Reward after spending $15,000 in a calendar year","$250 Hilton resort credit","Priority Pass -- 10 complimentary lounge visits per year","12x at all Hilton properties worldwide","6x at US supermarkets AND US restaurants"],
    bestPlaces:["All Hilton brands: Hilton, DoubleTree, Hampton Inn, Waldorf Astoria, Conrad","Hilton restaurants, bars, and spas (12x)","US grocery stores (6x) -- very competitive","US restaurants (6x) -- rivals Amex Gold","Shell, Exxon, BP, Chevron (3x)"],
    notGoodFor:["Non-Hilton hotel stays","Travel booked through third-party sites"],
  },
  {
    id:"hyatt", name:"World of Hyatt Credit Card", issuer:"Chase", apr:"21.24%-28.74% Variable",
    gradient:"linear-gradient(135deg,#1A1A2E 0%,#3D2645 50%,#1A1A2E 100%)",
    accentColor:"#C77DFF", rewardRate:"4x Hyatt, 2x Dining & Flights", annualFee:95, perksValue:285, cashback:"Points", category:"hotel",
    signupBonus:"Up to 60,000 bonus points: 30,000 after spending $3,000 in first 3 months, plus up to 30,000 more by earning 2 points/$1 on up to $15,000 spent in first 6 months",
    bestFor:["Frequent Hyatt stays (4x at Hyatt hotels)","Restaurants, flights booked direct, local transit, gym memberships (2x)","Travelers who value the single best hotel transfer/redemption program"],
    keyBenefits:["Free night certificate every cardmember anniversary at any Category 1-4 Hyatt property -- alone often covers the $95 fee","Second free night after $15,000 spent in a calendar year","Complimentary Hyatt Discoverist elite status -- late checkout, room upgrades, 10% bonus points","No foreign transaction fees","One of the most generous hotel award charts -- off-peak Category 1 nights from just 3,500 points"],
    bestPlaces:["Hyatt hotels and resorts worldwide, including Park Hyatt, Andaz, Small Luxury Hotels of the World","Restaurants and flights booked directly with the airline","Gym and fitness memberships"],
    notGoodFor:["Non-Hyatt loyalists -- earning rate outside Hyatt/dining/flights is just 1x","Those who want a flexible, transferable-everywhere points currency"],
  },
  {
    id:"hiltonaspire", name:"Hilton Honors Aspire", issuer:"Amex", apr:"19.49%-28.49% Variable",
    gradient:"linear-gradient(135deg,#1C1C1C 0%,#3A2E1F 50%,#1C1C1C 100%)",
    accentColor:"#D4AF37", rewardRate:"14x Hilton, 7x Flights/Dining", annualFee:550, perksValue:1209, cashback:"Points", category:"hotel",
    signupBonus:"175,000 Hilton Honors points after spending $6,000 in first 6 months (current offer ends 7/29/2026; standard offer is 150,000)",
    bestFor:["Hilton loyalists who stay 2+ times per year","Highest Hilton earning rate of any card on the market (14x)","Travelers who'll actually use the airline, resort, and CLEAR credits"],
    keyBenefits:["Complimentary Hilton Honors Diamond status -- the top elite tier, with room upgrades and lounge access","Annual Free Night Reward every year on renewal, plus extra free nights at $30k and $60k spend","Up to $400/year in Hilton resort credits (paid $200 semi-annually)","Up to $200/year in flight credits (paid $50 quarterly)","Up to $209/year CLEAR+ membership credit","No foreign transaction fees"],
    bestPlaces:["Hilton, Waldorf Astoria, Conrad, DoubleTree, and all other Hilton-family hotels","Flights booked direct or via Amex Travel","U.S. restaurants"],
    notGoodFor:["Occasional travelers who won't use the resort/flight/CLEAR credits -- the $550 fee is hard to justify without them","Anyone not loyal to the Hilton ecosystem specifically"],
  },
  {
    id:"delta", name:"Delta SkyMiles Gold", issuer:"Amex", apr:"21.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#0A0028 0%,#1A0050 50%,#0A0028 100%)",
    accentColor:"#A78BFA", rewardRate:"2x Delta, 2x Dining", annualFee:150, perksValue:220, cashback:"Miles", category:"airline",
    signupBonus:"40,000 bonus miles after spending $2,000 in first 6 months",
    bestFor:["Delta Air Lines flights (2x)","Restaurants worldwide (2x)","Grocery stores (2x)","Delta co-branded benefits"],
    keyBenefits:["First checked bag free on Delta flights (saves $70 round trip per person)","Main Cabin 1 priority boarding","20% back on Delta in-flight purchases","$200 Delta flight credit after spending $10,000 in a year","15% discount on Delta award tickets","No foreign transaction fees"],
    bestPlaces:["Delta.com and Delta app for flights (2x)","Any restaurant worldwide (2x)","US grocery stores (2x)","Delta Sky Clubs (access with upgrade or purchase)"],
    notGoodFor:["Non-Delta airlines","Hotels and other travel (only 1x)"],
  },
  {
    id:"united", name:"Explorer", issuer:"Chase", apr:"21.49%-29.24% Variable",
    gradient:"linear-gradient(135deg,#000A1E 0%,#001A50 50%,#000A1E 100%)",
    accentColor:"#3B82F6", rewardRate:"2x United, 2x Dining", annualFee:95, perksValue:200, cashback:"Miles", category:"airline",
    signupBonus:"60,000 miles after spending $3,000 in first 3 months",
    bestFor:["United Airlines flights (2x)","Restaurants (2x)","Hotel stays (2x)","United co-branded benefits"],
    keyBenefits:["First and second checked bags free (saves $140 round trip)","Two United Club one-time passes annually","Priority boarding","25% back on United inflight purchases","Global Entry or TSA PreCheck credit","No foreign transaction fees"],
    bestPlaces:["United.com and United app for flights (2x)","Any restaurant worldwide (2x)","Hotel stays (2x)","United Club lounges (with passes)"],
    notGoodFor:["Non-United airlines","Everyday non-travel spending (use a flat-rate card)"],
  },
  {
    id:"citicc", name:"Custom Cash", issuer:"Citi", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#0F2027 0%,#203A43 50%,#2C5364 100%)",
    accentColor:"#56CCF2", rewardRate:"5% Top category", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 cash back after spending $1,500 in first 6 months",
    bestFor:["Automatically tracks your top spending category each month","Restaurants, gas, groceries, travel, drugstores, home improvement, fitness, live entertainment"],
    keyBenefits:["5% cash back on your top eligible category (up to $500 spent/month)","1% on everything else","No annual fee","No category activation needed -- automatic"],
    bestPlaces:["Whatever you spend most on that month","Gas stations, groceries, restaurants, drugstores"],
    notGoodFor:["Spending above $500/month in top category (drops to 1%)","Multiple high-spend categories at once"],
    discontinued:true, discontinuedNote:"Citi stopped accepting new applications for this card as of May 28, 2026. Shown here for comparison only -- existing cardholders keep their card.",
  },
  {
    id:"citiaa", name:"AAdvantage Platinum Select", issuer:"Citi", apr:"21.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#1A1A2E 0%,#0F3460 50%,#16213E 100%)",
    accentColor:"#5390D9", rewardRate:"2x Dining & Gas", annualFee:99, perksValue:120, cashback:"Miles", category:"travel",
    signupBonus:"50,000 American Airlines miles after spending $2,500 in first 3 months",
    bestFor:["American Airlines flyers","Free checked bags on AA flights","Priority boarding"],
    keyBenefits:["First checked bag free for you + 4 companions","Preferred boarding on American Airlines","25% savings on in-flight purchases","No foreign transaction fees"],
    bestPlaces:["Gas stations","Restaurants","American Airlines flights and partners"],
    notGoodFor:["Non-AA travelers","Grocery and general spending (only 1x)"],
  },
  {
    id:"covsavor", name:"SavorOne", issuer:"Capital One", apr:"19.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#1B1B2F 0%,#162447 50%,#1F4068 100%)",
    accentColor:"#E43F5A", rewardRate:"3x Dining & Entertainment", annualFee:0, perksValue:0, cashback:"Cash Back", category:"dining",
    signupBonus:"$200 cash bonus after spending $500 in first 3 months",
    bestFor:["Dining out and takeout","Movies, concerts, streaming services","Grocery stores (3x)"],
    keyBenefits:["3% on dining, entertainment, popular streaming, and grocery stores","1% on everything else","No annual fee","No foreign transaction fees"],
    bestPlaces:["Restaurants and fast food","Netflix, Spotify, Hulu, Disney+","Grocery stores","Movie theaters and concerts"],
    notGoodFor:["Gas (only 1%)","General retail (only 1%)","Travel bookings outside dining/entertainment"],
  },
  {
    id:"discit_miles", name:"Discover it Miles", issuer:"Discover", apr:"17.24%-28.24% Variable",
    gradient:"linear-gradient(135deg,#231942 0%,#5E548E 50%,#231942 100%)",
    accentColor:"#9F86C0", rewardRate:"1.5x Everything", annualFee:0, perksValue:0, cashback:"Miles", category:"travel",
    signupBonus:"Discover matches all miles earned in your first year",
    bestFor:["Simple flat-rate travel rewards","No foreign transaction fee international travel"],
    keyBenefits:["1.5x miles on every purchase","First-year match doubles your miles","No annual fee","No foreign transaction fees","Free FICO score access"],
    bestPlaces:["Everywhere -- flat rate card","International travel and purchases"],
    notGoodFor:["Anywhere you have a higher-earning category card"],
  },
  {
    id:"wellsauto", name:"Autograph", issuer:"Wells Fargo", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#1A1A2E 0%,#3D348B 50%,#1A1A2E 100%)",
    accentColor:"#7C77B9", rewardRate:"3x Travel, Dining, Gas, Streaming", annualFee:0, perksValue:0, cashback:"Points", category:"travel",
    signupBonus:"20,000 bonus points after spending $1,000 in first 3 months -- worth $200",
    bestFor:["Restaurants and dining","Gas stations and EV charging","Streaming services","Phone plans"],
    keyBenefits:["3x on dining, travel, gas, transit, streaming, and phone plans","1x on everything else","No annual fee","No foreign transaction fees"],
    bestPlaces:["Restaurants, gas stations, streaming subscriptions","Phone bills","Flights, hotels, rideshares"],
    notGoodFor:["Groceries (only 1x)","General retail shopping (only 1x)"],
  },
  {
    id:"usbcash", name:"Cash+", issuer:"US Bank", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#0B132B 0%,#1C2541 50%,#3A506B 100%)",
    accentColor:"#5BC0BE", rewardRate:"5% Choose 2 categories", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 cash bonus after spending $1,000 in first 90 days",
    bestFor:["Pick your own 2 categories quarterly for 5% back","Utilities, gyms, electronics, furniture, and more"],
    keyBenefits:["5% on two categories you choose (up to $2,000/quarter combined)","2% on one everyday category (gas, grocery, or restaurants)","1% on everything else","No annual fee"],
    bestPlaces:["Whatever 2 categories you select each quarter","Utility bills, phone bills, gyms, furniture stores"],
    notGoodFor:["Categories outside your chosen 2 -- only 1% back"],
  },
  {
    id:"boaprem", name:"Premium Rewards", issuer:"Bank of America", apr:"19.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#3C1053 0%,#AD5389 50%,#3C1053 100%)",
    accentColor:"#D291BC", rewardRate:"2x Travel & Dining", annualFee:95, perksValue:170, cashback:"Points", category:"travel",
    signupBonus:"50,000 points after spending $3,000 in first 90 days -- worth $500 toward travel",
    bestFor:["Frequent travelers and diners","Preferred Rewards members (up to 75% point bonus)"],
    keyBenefits:["$100 annual airline incidental credit","TSA PreCheck/Global Entry credit ($100)","2x on travel and dining, 1.5x on everything else","No foreign transaction fees","Preferred Rewards bonus up to 75% more points"],
    bestPlaces:["Flights, hotels, dining","Bank of America Preferred Rewards members get the most value"],
    notGoodFor:["Grocery and gas (only 1.5x)","Non-BoA customers miss the relationship bonus"],
  },
  {
    id:"target", name:"Target RedCard", issuer:"Target", apr:"29.65% Variable (single rate)",
    gradient:"linear-gradient(135deg,#CC0000 0%,#8B0000 50%,#CC0000 100%)",
    accentColor:"#FF6B6B", rewardRate:"5% All Target purchases", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"None -- instant 5% discount applies immediately",
    bestFor:["Frequent Target shoppers","Target.com and in-store purchases"],
    keyBenefits:["5% off every Target purchase, in-store and online","Free shipping on most Target.com orders","Extended return window (30 extra days)","No annual fee"],
    bestPlaces:["Target stores and Target.com only"],
    notGoodFor:["Anywhere other than Target -- this is a store card with no rewards elsewhere"],
  },
  {
    id:"costco", name:"Costco Anywhere Visa", issuer:"Citi", apr:"19.24%-27.24% Variable",
    gradient:"linear-gradient(135deg,#003594 0%,#0050C8 50%,#003594 100%)",
    accentColor:"#4D8DFF", rewardRate:"4% Gas, 3% Dining/Travel", annualFee:0, perksValue:0, cashback:"Cash Back", category:"gas",
    signupBonus:"None -- requires active Costco membership",
    bestFor:["Costco members who drive a lot","Gas station purchases (4% up to $7,000/year)","Costco warehouse and Costco.com purchases (2%)"],
    keyBenefits:["4% on gas and EV charging (up to $7k/year, then 1%)","3% on restaurants and eligible travel","2% on all Costco purchases","1% on everything else","No annual fee (Costco membership required separately)"],
    bestPlaces:["Gas stations","Costco warehouses and Costco.com","Restaurants and travel bookings"],
    notGoodFor:["Non-Costco members can't get this card","General retail outside Costco (only 1%)"],
  },
  {
    id:"penfed", name:"Power Cash Rewards", issuer:"PenFed", apr:"13.99%-23.99% Variable (credit union -- typically lower)",
    gradient:"linear-gradient(135deg,#001F3F 0%,#003366 50%,#001F3F 100%)",
    accentColor:"#7FB3D5", rewardRate:"2% Everything (with Honors)", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$100 statement credit after spending $1,500 in first 90 days",
    bestFor:["PenFed credit union members","Simple flat-rate cash back without category tracking"],
    keyBenefits:["2% cash back on all purchases with PenFed Honors Advantage checking","1.5% without Honors Advantage","No annual fee","5% back on gas at the pump for first year"],
    bestPlaces:["Everywhere -- flat rate card","Gas stations during the introductory period"],
    notGoodFor:["Non-PenFed members face credit union membership requirement"],
  },
  {
    id:"synchamazon", name:"Amazon Prime Visa", issuer:"Chase", apr:"19.24%-27.99% Variable",
    gradient:"linear-gradient(135deg,#232F3E 0%,#37475A 50%,#232F3E 100%)",
    accentColor:"#FF9900", rewardRate:"5% Amazon & Whole Foods", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"$200 Amazon gift card instantly upon approval (requires Prime membership)",
    bestFor:["Amazon Prime members who shop on Amazon frequently","Whole Foods shoppers"],
    keyBenefits:["5% back at Amazon.com and Whole Foods (with Prime)","2% at restaurants, gas stations, and drugstores","1% on everything else","No annual fee (requires Prime membership $139/yr)"],
    bestPlaces:["Amazon.com purchases","Whole Foods Market","Restaurants and gas stations"],
    notGoodFor:["Non-Prime members get reduced rates (3% Amazon instead of 5%)"],
  },
  {
    id:"southwest", name:"Southwest Rapid Rewards Priority", issuer:"Chase", apr:"19.99%-28.74% Variable",
    gradient:"linear-gradient(135deg,#304CB2 0%,#1A2D6D 50%,#304CB2 100%)",
    accentColor:"#FFBF27", rewardRate:"3x Southwest purchases", annualFee:149, perksValue:200, cashback:"Points", category:"travel",
    signupBonus:"50,000 points after spending $1,000 in first 3 months -- worth $650+ toward flights",
    bestFor:["Frequent Southwest flyers","Companion Pass pursuers","Annual travel credit users"],
    keyBenefits:["$75 annual Southwest travel credit","7,500 anniversary points each year","4 upgraded boardings per year (when available)","20% back on inflight purchases","Points count toward Companion Pass"],
    bestPlaces:["Southwest Airlines flights and vacation packages"],
    notGoodFor:["Non-Southwest flyers","General everyday spending (only 1x)"],
  },
  {
    id:"ihg", name:"IHG One Rewards Premier", issuer:"Chase", apr:"21.49%-29.49% Variable",
    gradient:"linear-gradient(135deg,#A6192E 0%,#6E0E1E 50%,#A6192E 100%)",
    accentColor:"#FF6B7A", rewardRate:"10x IHG Hotels", annualFee:99, perksValue:150, cashback:"Points", category:"travel",
    signupBonus:"140,000 bonus points after spending $3,000 in first 3 months",
    bestFor:["IHG hotel loyalists (Holiday Inn, InterContinental, Crowne Plaza)","Free anniversary night each year"],
    keyBenefits:["Free anniversary night every year (up to 40k points)","Automatic Platinum Elite status","4th night free on award stays","10x points at IHG hotels, 5x on travel/dining/gas"],
    bestPlaces:["IHG hotel stays","Gas stations, restaurants, and travel (5x)"],
    notGoodFor:["Non-IHG travelers","General retail purchases (only 1x)"],
  },
  {
    id:"venmo", name:"Venmo Credit Card", issuer:"Synchrony", apr:"20.24%-29.99% Variable",
    gradient:"linear-gradient(135deg,#3D95CE 0%,#008CFF 50%,#3D95CE 100%)",
    accentColor:"#65C9FF", rewardRate:"3% Top category", annualFee:0, perksValue:0, cashback:"Cash Back", category:"cashback",
    signupBonus:"None typically offered",
    bestFor:["Venmo app users who want auto-categorized rewards","Splitting purchases easily with friends"],
    keyBenefits:["3% on your top spend category each billing cycle","2% on second-highest category","1% on everything else","Manage and pay directly in the Venmo app"],
    bestPlaces:["Whatever you spend most on -- auto-detected monthly"],
    notGoodFor:["Users who don't already use Venmo regularly"],
  },
  {
    id:"bilt", name:"Bilt Mastercard", issuer:"Wells Fargo", apr:"19.24%-29.99% Variable",
    gradient:"linear-gradient(135deg,#000000 0%,#2C2C2C 50%,#000000 100%)",
    accentColor:"#FFFFFF", rewardRate:"1x Rent (no fee)", annualFee:0, perksValue:0, cashback:"Points", category:"cashback",
    signupBonus:"None -- value is in ongoing rent points with no transaction fee",
    bestFor:["Renters who want points on rent without a processing fee","Dining (3x) and travel (2x) spenders"],
    keyBenefits:["Earn points on rent payments with zero transaction fee (unique in the market)","3x on dining","2x on travel","1x on rent and other purchases","No annual fee"],
    bestPlaces:["Rent payments","Restaurants","Travel bookings"],
    notGoodFor:["Homeowners get no special benefit from the rent feature"],
  },
  {
    id:"inkbiz", name:"Ink Business Unlimited", issuer:"Chase", apr:"18.49%-26.49% Variable",
    gradient:"linear-gradient(135deg,#1A2A3A 0%,#2C4A6E 50%,#1A2A3A 100%)",
    accentColor:"#6FA8DC", rewardRate:"1.5x Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"business",
    signupBonus:"$750 cash back after spending $6,000 in first 3 months",
    bestFor:["Small business owners","Simple flat-rate business spending"],
    keyBenefits:["1.5% cash back on every business purchase","No annual fee","Free employee cards with spend controls","Purchase protection and extended warranty"],
    bestPlaces:["Any business expense -- office supplies, software, travel"],
    notGoodFor:["Businesses with concentrated spend in one category -- a category card may earn more"],
  },
  {
    id:"spark", name:"Spark Cash Plus", issuer:"Capital One", apr:"19.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#0D1B2A 0%,#1B263B 50%,#0D1B2A 100%)",
    accentColor:"#778DA9", rewardRate:"2% Everything", annualFee:150, perksValue:200, cashback:"Cash Back", category:"business",
    signupBonus:"$1,200 cash bonus after spending $30,000 in first 3 months",
    bestFor:["Higher-spending small businesses","Unlimited 2% back with no caps"],
    keyBenefits:["2% cash back on every purchase, no limit","5% on hotels and rental cars booked via Capital One Travel","Annual fee refunded if you spend $200k+","No preset spending limit"],
    bestPlaces:["Any business expense","Travel booked through Capital One"],
    notGoodFor:["Small businesses with lower annual spend -- the $150 fee may not be worth it"],
  },
  {
    id:"discstudent", name:"Discover it Student Cash Back", issuer:"Discover", apr:"17.24%-26.24% Variable",
    gradient:"linear-gradient(135deg,#4A2545 0%,#7B337A 50%,#4A2545 100%)",
    accentColor:"#C77DFF", rewardRate:"5% Rotating categories", annualFee:0, perksValue:0, cashback:"Cash Back", category:"student",
    signupBonus:"Discover matches all cash back earned in your first year",
    bestFor:["College students building credit","Good grades reward ($20/year for 3.0+ GPA)"],
    keyBenefits:["5% rotating categories (up to $1,500/quarter)","1% on everything else","Cashback Match doubles your first year earnings","$20 statement credit each school year for good grades","No annual fee, no credit history required"],
    bestPlaces:["Quarterly rotating categories: groceries, restaurants, gas, Amazon"],
    notGoodFor:["Students who want a simple flat-rate card instead of rotating categories"],
  },
  {
    id:"capquicksilverstudent", name:"Quicksilver Student", issuer:"Capital One", apr:"26.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#10002B 0%,#3C096C 50%,#10002B 100%)",
    accentColor:"#9D4EDD", rewardRate:"1.5x Everything", annualFee:0, perksValue:0, cashback:"Cash Back", category:"student",
    signupBonus:"None typically for student cards",
    bestFor:["Students with limited credit history","Simple flat-rate rewards while building credit"],
    keyBenefits:["1.5% cash back on every purchase","No annual fee","No foreign transaction fees","Automatic credit line reviews"],
    bestPlaces:["Everywhere -- flat rate, easy to understand for first-time cardholders"],
    notGoodFor:["Students who spend heavily in one category and want bonus rewards there"],
  },
  {
    id:"discsecured", name:"Discover it Secured", issuer:"Discover", apr:"27.24% Fixed",
    gradient:"linear-gradient(135deg,#2B2D42 0%,#8D99AE 50%,#2B2D42 100%)",
    accentColor:"#EDF2F4", rewardRate:"2x Gas & Restaurants", annualFee:0, perksValue:0, cashback:"Cash Back", category:"secured",
    signupBonus:"Discover matches all cash back earned in your first year",
    bestFor:["Building or rebuilding credit","Refundable security deposit required"],
    keyBenefits:["2% at gas stations and restaurants (up to $1,000/quarter)","1% on everything else","Automatic monthly reviews for unsecured upgrade","Free FICO score access","No annual fee"],
    bestPlaces:["Gas stations","Restaurants"],
    notGoodFor:["Anyone with established good credit -- a secured card requires a deposit and offers fewer perks"],
  },
  {
    id:"capventureone", name:"VentureOne Rewards", issuer:"Capital One", apr:"19.99%-29.99% Variable",
    gradient:"linear-gradient(135deg,#03071E 0%,#370617 50%,#03071E 100%)",
    accentColor:"#9D0208", rewardRate:"1.25x Everything, 5x Hotels", annualFee:0, perksValue:0, cashback:"Miles", category:"travel",
    signupBonus:"20,000 miles after spending $500 in first 3 months -- worth $200 toward travel",
    bestFor:["No-annual-fee travel rewards","Hotels and rental cars booked through Capital One Travel"],
    keyBenefits:["1.25x miles on every purchase","5x miles on hotels and rental cars via Capital One Travel","No annual fee","No foreign transaction fees","Miles transfer to 15+ airline/hotel partners"],
    bestPlaces:["Everywhere -- flat rate","Capital One Travel portal bookings"],
    notGoodFor:["Heavy travelers who'd benefit more from Venture or Venture X's higher earn rate"],
  },
  {
    id:"usbaltconnect", name:"Altitude Connect", issuer:"US Bank", apr:"21.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#03045E 0%,#0077B6 50%,#03045E 100%)",
    accentColor:"#00B4D8", rewardRate:"4x Travel, 2x Gas/Dining/Streaming", annualFee:95, perksValue:130, cashback:"Points", category:"travel",
    signupBonus:"50,000 points after spending $2,000 in first 90 days",
    bestFor:["Travelers wanting a mid-tier annual fee card","TSA PreCheck/Global Entry credit"],
    keyBenefits:["4x points on travel (after $12k spend)","2x on gas, EV charging, dining, streaming","$30 annual streaming credit","TSA PreCheck/Global Entry credit ($100)","Trip cancellation insurance"],
    bestPlaces:["Travel bookings","Gas stations and dining","Streaming subscriptions"],
    notGoodFor:["Grocery purchases (only 1x)","General retail (only 1x)"],
  },
  {
    id:"boa", name:"Alaska Airlines Visa", issuer:"Bank of America", apr:"21.24%-29.24% Variable",
    gradient:"linear-gradient(135deg,#000A1E 0%,#001E50 50%,#000A1E 100%)",
    accentColor:"#38BDF8", rewardRate:"3x Alaska, 2x Gas & EV", annualFee:75, perksValue:150, cashback:"Miles", category:"airline",
    signupBonus:"60,000 bonus miles plus Alaska companion fare after spending $3,000 in first 90 days",
    bestFor:["Alaska Airlines flights (3x)","Gas stations and EV charging (2x)","Earning Companion Fare for a travel partner"],
    keyBenefits:["Annual companion fare from $99 (pay only taxes for a second passenger)","Free checked bag for you and up to 6 companions","3x miles on Alaska purchases","2x miles on gas and EV charging stations","10% bonus miles when you redeem if you have the card","No foreign transaction fees"],
    bestPlaces:["AlaskaAir.com for flights (3x)","Shell, Exxon, Chevron (2x)","EV charging stations (2x)","Alaska Lounges"],
    notGoodFor:["Non-Alaska frequent flyers","East Coast travelers where Alaska has limited routes"],
  },
];

/* ============================================================
   SAMPLE DATA
   ============================================================ */
// Example data so the Split screen isn't empty on first use. `emoji` holds an
// icon name for components/ui.tsx (the field name is from an earlier version).
export const SAMPLE_BILLS: Bill[] = [
  { id:1, name:"Nobu Restaurant", emoji:"dining", amount:247, people:["You","Sarah","Mike","Priya"], date:"Today", done:false, card:"Your Card", pts:988 },
  { id:2, name:"Airbnb Miami Beach", emoji:"travel", amount:840, people:["You","James","Leila"], date:"Yesterday", done:false, card:"Your Card", pts:2520 },
  { id:3, name:"Whole Foods Run", emoji:"groceries", amount:120, people:["You","Roommate"], date:"May 10", done:true, card:"Your Card", pts:480 },
];

// One-tap example questions in the Advisor chat.
export const QCHIPS = ["Which card for groceries?","Best card for dining?","How to reach 750 score?","Should I apply for Amex Gold?","Best use of my Chase points?","Which card for Amazon?"];

/**
 * Best card in the user's wallet for a kind of purchase: looks at each
 * card's reward-rate segments (e.g. "4x Dining & Groceries, 5x Hotels")
 * and picks the highest multiplier whose text matches a keyword.
 */
export function bestCardFor(cards: CreditCard[], keywords: string[]): { name: string; rate: string } {
  // Start with "base rewards" on the first card and replace it whenever a card
  // earns a higher multiplier for a matching category.
  let best = { name: cards[0]?.name || "your card", rate: "base rewards", mult: 0 };
  for (const c of cards) {
    // Prefer the catalog's current reward text over the copy saved with the card.
    const db = CARD_DB.find((d) => d.id === c.dbId);
    for (const seg of (db?.rewardRate || c.rewardRate || "").split(",").map((s) => s.trim())) {
      const lower = seg.toLowerCase();
      // Skip rates that don't mention this kind of purchase (e.g. "dining").
      if (!keywords.some((k) => lower.includes(k))) continue;
      // Read the number before "x" or "%": "4x dining" -> 4, "3% groceries" -> 3.
      const mult = parseFloat(lower.match(/(\d+(?:\.\d+)?)\s*(x|%)/)?.[1] || "0");
      if (mult > best.mult) best = { name: c.name, rate: seg, mult };
    }
  }
  return { name: best.name, rate: best.rate };
}
