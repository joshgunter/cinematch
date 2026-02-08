import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Search, Heart, ChevronLeft, ChevronRight, Star, X, RotateCcw,
  Check, Sparkles, ChevronDown, ChevronUp, SlidersHorizontal, Play, ExternalLink
} from "lucide-react";

// ═══════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════

const ALL_GENRES = [
  "Drama","Comedy","Sci-Fi","Thriller","Horror","Fantasy",
  "Animation","Documentary","Crime","Romance","Mystery","Action"
];

const GENRE_EMOJI = {
  Drama:"🎭",Comedy:"😂","Sci-Fi":"🚀",Thriller:"😰",Horror:"👻",
  Fantasy:"🧙",Animation:"✨",Documentary:"📹",Crime:"🔍",
  Romance:"💕",Mystery:"🕵️",Action:"💥"
};

const GENRE_GRAD = {
  Drama:"from-purple-900 to-indigo-800",Comedy:"from-yellow-700 to-orange-600",
  "Sci-Fi":"from-cyan-900 to-blue-800",Thriller:"from-gray-900 to-red-900",
  Horror:"from-gray-900 to-emerald-950",Fantasy:"from-violet-900 to-fuchsia-800",
  Animation:"from-pink-700 to-purple-700",Documentary:"from-teal-900 to-green-800",
  Crime:"from-slate-900 to-amber-900",Romance:"from-rose-800 to-pink-700",
  Mystery:"from-indigo-950 to-slate-800",Action:"from-red-800 to-orange-700"
};

const GENRE_PILL = {
  Drama:"bg-purple-500/20 text-purple-300",Comedy:"bg-yellow-500/20 text-yellow-300",
  "Sci-Fi":"bg-cyan-500/20 text-cyan-300",Thriller:"bg-red-500/20 text-red-300",
  Horror:"bg-emerald-500/20 text-emerald-300",Fantasy:"bg-fuchsia-500/20 text-fuchsia-300",
  Animation:"bg-pink-500/20 text-pink-300",Documentary:"bg-teal-500/20 text-teal-300",
  Crime:"bg-amber-500/20 text-amber-300",Romance:"bg-rose-500/20 text-rose-300",
  Mystery:"bg-indigo-500/20 text-indigo-300",Action:"bg-orange-500/20 text-orange-300"
};

const ERAS = ["Classic (pre-2000)","2000s","2010s","Recent (2020+)","No preference"];
const EP_LENGTHS = ["Quick (<30min)","Standard (30-60min)","Epic (60min+)","No preference"];
const DEALBREAKERS_LIST = ["Excessive violence","Slow burn","Laugh track","Subtitles required","Canceled/unfinished"];
const MOOD_LABELS = ["Light & Fun","Mostly Light","Balanced","Mostly Dark","Dark & Intense"];

function getEra(y){if(y<2000)return"Classic (pre-2000)";if(y<2010)return"2000s";if(y<2020)return"2010s";return"Recent (2020+)";}
function getLenCat(l){if(l<30)return"Quick (<30min)";if(l<=60)return"Standard (30-60min)";return"Epic (60min+)";}

// Generates a YouTube trailer URL for a show. Uses known video IDs where available,
// falls back to a YouTube search URL that reliably lands on the correct trailer.
const KNOWN_TRAILER_IDS = {
  "Breaking Bad":"HhesaQXLnao","The Sopranos":"KMx4iFcozK0","Mad Men":"wyjThETmWmo",
  "The Wire":"9qK-VGjMr8g","Better Call Saul":"HN4oydykJFc","Succession":"OzYxJV_rmE8",
  "The Crown":"JWtnJjn6ng0","Ozark":"5hbC2JTiOHE","This Is Us":"rfUiKg28r_M",
  "Six Feet Under":"Q4VRlt38KLo","The Handmaid's Tale":"PJTonrzXTJs","Yellowjackets":"KSgOKMN4v9U",
  "The Bear":"y-cqqAJIXhs","Shogun":"nSMeDsOmEB0","Downton Abbey":"UDKgyJnUvVU",
  "The Office":"LHOtME2DL4g","Parks and Recreation":"tDOEbJGODHE","Schitt's Creek":"W0uWS6CnC2o",
  "Ted Lasso":"3u7EIiohs6U","Fleabag":"I5Uv6cb9YRs","What We Do in the Shadows":"mfBbSwAUUcg",
  "Abbott Elementary":"FqT2uOa_EAQ","Arrested Development":"qHkVb53jmuE","Barry":"4Fp67NBVUjY",
  "The Good Place":"RfBgT5djaQw","Stranger Things":"b9EkMc79ZSU","Black Mirror":"5ELQ6u_5YYM",
  "Severance":"xEQP4VVuyrY","The Expanse":"kQMvz9FEhbw","Dark":"rrwycJ08PSA",
  "Westworld":"IuS5huqOND4","Foundation":"X4QYV5GTz7c","Fringe":"kaQyMsMGmFg",
  "Mr. Robot":"xIBiJ_SzJTA","Mindhunter":"7gMdJxPByMg","Homeland":"KyFmVEMO3eM",
  "The Americans":"YEhIOBfyrMU","Killing Eve":"pYmEkOFKLdQ","You":"gGbcsCtv4-k",
  "Dexter":"YQeUmSD1c3g","The Haunting of Hill House":"3eqxXqJDmcY","Midnight Mass":"y-XIqRWMga4",
  "American Horror Story":"kHdX8ASYIAQ","Penny Dreadful":"YhIWYKwSEJU","The Walking Dead":"R1v0uFms68U",
  "Game of Thrones":"KPLWWIOCOOQ","House of the Dragon":"fNwwt25mheo","The Witcher":"ndl1W4ltcmg",
  "His Dark Materials":"APduGe1eLbk","Shadow and Bone":"b9LL3KCinsE","The Wheel of Time":"11ZozKfRqvA",
  "Arcane":"fXmAurh012s","BoJack Horseman":"i1eJMig5Ik4","Avatar: The Last Airbender":"d1EnW4kn1kg",
  "Rick and Morty":"WLIo7HelAcg","Invincible":"pE7RnMBVhVA","Attack on Titan":"LHtdKWJdif4",
  "Castlevania":"iS7_aJLFoOg","Planet Earth":"_38JDGnr0vA","Making a Murderer":"qxgbdYaR_KQ",
  "Tiger King":"acTdxsoa428","The Last Dance":"kCeyoLYYKjM","Our Planet":"aETNYyrqNYE",
  "True Detective":"fVQUhGHwMFU","Fargo":"guAOM2vMfBo","Narcos":"xl8zdCY-abw",
  "Peaky Blinders":"oVzVdvGIC7U","Mare of Easttown":"cH5RbVUpvOc","Line of Duty":"VmJsAQO3cH0",
  "Money Heist":"p_PJbmrX9jk","Lupin":"ga0iTWXCGa0","Bridgerton":"gpv7ayf_tyE",
  "Normal People":"Pz4bBLPTnno","Outlander":"mrLbT4tVOh8","Twin Peaks":"JNMigNOmGsI",
  "Only Murders in the Building":"JrmLMDxtjPQ","Sherlock":"xvLMIkJhHjg","Lost":"KTu8iDynwNc",
  "The OA":"DvHJtez2IlY","The Mandalorian":"aOC8E8z_ifw","Reacher":"GSycMV-_Cs8",
  "Squid Game":"oqxAJKy0ii4","Borgen":"B3KpRJgJf2Q","Chernobyl":"s9APLXM9Ei8",
  "The Queen's Gambit":"CDrieqwSdgI"
};

function getTrailerUrl(title) {
  const vid = KNOWN_TRAILER_IDS[title];
  if (vid) return `https://www.youtube.com/watch?v=${vid}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " TV series official trailer")}`;
}

// ═══════════════════════════════════════════════════════════
// SHOW DATABASE (80+ shows)
// ═══════════════════════════════════════════════════════════

const SHOWS = [
  {id:1,title:"Breaking Bad",year:2008,endYear:2013,seasons:5,len:47,genres:["Drama","Crime","Thriller"],mood:8,
    logline:"A chemistry teacher builds a meth empire to provide for his family.",whyWatch:"The greatest character descent in television history.",
    tags:["slow burn","anti-hero","twist ending","completed"],similarTo:["Better Call Saul","Ozark","Narcos","The Wire"],
    rating:9.5,network:"AMC",emoji:"🧪",trending:false,hidden:false},
  {id:2,title:"The Sopranos",year:1999,endYear:2007,seasons:6,len:55,genres:["Drama","Crime"],mood:7,
    logline:"A mob boss navigates family life while running a criminal empire.",whyWatch:"The show that invented prestige television.",
    tags:["slow burn","anti-hero","ensemble cast","completed"],similarTo:["The Wire","Mad Men","Breaking Bad","Boardwalk Empire"],
    rating:9.2,network:"HBO",emoji:"🤵",trending:false,hidden:false},
  {id:3,title:"Mad Men",year:2007,endYear:2015,seasons:7,len:47,genres:["Drama"],mood:5,
    logline:"An ad executive navigates the changing cultural landscape of 1960s America.",whyWatch:"Gorgeous period drama with razor-sharp writing.",
    tags:["slow burn","ensemble cast","period piece","completed"],similarTo:["The Sopranos","Halt and Catch Fire","Downton Abbey"],
    rating:8.6,network:"AMC",emoji:"🍸",trending:false,hidden:true},
  {id:4,title:"The Wire",year:2002,endYear:2008,seasons:5,len:59,genres:["Drama","Crime"],mood:8,
    logline:"A sprawling look at Baltimore through its police, drug trade, schools, and politics.",whyWatch:"Often called the greatest TV show ever made.",
    tags:["slow burn","ensemble cast","social commentary","completed"],similarTo:["The Sopranos","Breaking Bad","Narcos"],
    rating:9.3,network:"HBO",emoji:"🏙️",trending:false,hidden:false},
  {id:5,title:"Better Call Saul",year:2015,endYear:2022,seasons:6,len:50,genres:["Drama","Crime","Thriller"],mood:7,
    logline:"A small-time lawyer transforms into a morally flexible criminal attorney.",whyWatch:"A prequel that stands entirely on its own merits.",
    tags:["slow burn","anti-hero","completed"],similarTo:["Breaking Bad","Ozark","Fargo"],
    rating:9.0,network:"AMC",emoji:"⚖️",trending:false,hidden:false},
  {id:6,title:"Succession",year:2018,endYear:2023,seasons:4,len:60,genres:["Drama"],mood:6,
    logline:"A dysfunctional media dynasty battles for control of their father's empire.",whyWatch:"Shakespearean family warfare at its darkest and funniest.",
    tags:["ensemble cast","dark humor","completed"],similarTo:["Mad Men","The Crown","Billions"],
    rating:8.9,network:"HBO",emoji:"💰",trending:true,hidden:false},
  {id:7,title:"The Crown",year:2016,endYear:2023,seasons:6,len:58,genres:["Drama"],mood:4,
    logline:"The reign of Queen Elizabeth II across decades of political and personal turmoil.",whyWatch:"Lavish production with powerhouse performances every season.",
    tags:["period piece","based on true events","completed"],similarTo:["Downton Abbey","The Queen's Gambit","Mad Men"],
    rating:8.6,network:"Netflix",emoji:"👑",trending:false,hidden:false},
  {id:8,title:"Ozark",year:2017,endYear:2022,seasons:4,len:60,genres:["Drama","Crime","Thriller"],mood:8,
    logline:"A financial planner relocates to the Ozarks to launder money for a drug cartel.",whyWatch:"Gripping family-versus-cartel tension that never lets up.",
    tags:["anti-hero","twist ending","completed"],similarTo:["Breaking Bad","Narcos","Better Call Saul"],
    rating:8.5,network:"Netflix",emoji:"🏔️",trending:false,hidden:false},
  {id:9,title:"This Is Us",year:2016,endYear:2022,seasons:6,len:43,genres:["Drama","Romance"],mood:4,
    logline:"The lives of three siblings unfold across multiple timelines.",whyWatch:"A masterclass in emotional storytelling that earns every tear.",
    tags:["ensemble cast","family drama","completed"],similarTo:["Parenthood","Friday Night Lights","The Crown"],
    rating:8.7,network:"NBC",emoji:"🥲",trending:false,hidden:false},
  {id:10,title:"Six Feet Under",year:2001,endYear:2005,seasons:5,len:55,genres:["Drama"],mood:7,
    logline:"A family-run funeral home becomes the backdrop for exploring life, death, and everything between.",whyWatch:"Features what many consider the greatest series finale ever.",
    tags:["dark humor","ensemble cast","completed"],similarTo:["The Sopranos","Mad Men","Fleabag"],
    rating:8.7,network:"HBO",emoji:"⚰️",trending:false,hidden:true},
  {id:11,title:"The Handmaid's Tale",year:2017,endYear:"present",seasons:5,len:50,genres:["Drama","Sci-Fi","Thriller"],mood:9,
    logline:"A woman fights for survival in a totalitarian society that has stripped women of their rights.",whyWatch:"Terrifyingly relevant dystopian fiction brought to visceral life.",
    tags:["based on book","slow burn","violent"],similarTo:["Severance","Black Mirror","Westworld"],
    rating:8.4,network:"Hulu",emoji:"🔴",trending:false,hidden:false},
  {id:12,title:"Yellowjackets",year:2021,endYear:"present",seasons:2,len:50,genres:["Drama","Thriller","Mystery"],mood:8,
    logline:"A high school soccer team survives a plane crash and descends into primal chaos.",whyWatch:"Lost meets Lord of the Flies with a killer dual-timeline mystery.",
    tags:["ensemble cast","mystery box","violent"],similarTo:["Lost","The Haunting of Hill House","Severance"],
    rating:7.8,network:"Showtime",emoji:"✈️",trending:true,hidden:false},
  {id:13,title:"The Bear",year:2022,endYear:"present",seasons:3,len:30,genres:["Drama","Comedy"],mood:6,
    logline:"A young chef inherits his brother's chaotic Chicago sandwich shop.",whyWatch:"The most stressful and rewarding food show you'll ever watch.",
    tags:["single-camera","ensemble cast"],similarTo:["Fleabag","Barry","Succession"],
    rating:8.6,network:"Hulu",emoji:"🐻",trending:true,hidden:false},
  {id:14,title:"Shogun",year:2024,endYear:2024,seasons:1,len:60,genres:["Drama","Action"],mood:7,
    logline:"An English navigator becomes entangled in the political machinations of feudal Japan.",whyWatch:"Epic historical drama that redefines what limited series can achieve.",
    tags:["limited series","period piece","based on book","international"],similarTo:["Game of Thrones","The Crown","Peaky Blinders"],
    rating:8.7,network:"FX",emoji:"🗾",trending:true,hidden:false},
  {id:15,title:"Downton Abbey",year:2010,endYear:2015,seasons:6,len:48,genres:["Drama","Romance"],mood:3,
    logline:"An aristocratic English family and their servants navigate a changing world.",whyWatch:"Comfort TV at its most elegant and addictive.",
    tags:["period piece","ensemble cast","completed"],similarTo:["The Crown","Bridgerton","Mad Men"],
    rating:8.7,network:"PBS",emoji:"🏰",trending:false,hidden:false},
  {id:16,title:"The Office",year:2005,endYear:2013,seasons:9,len:22,genres:["Comedy"],mood:2,
    logline:"The everyday lives of office employees at a mid-level paper company.",whyWatch:"Endlessly rewatchable comedy that perfected the mockumentary format.",
    tags:["mockumentary","ensemble cast","completed"],similarTo:["Parks and Recreation","Brooklyn Nine-Nine","Schitt's Creek"],
    rating:9.0,network:"NBC",emoji:"📎",trending:false,hidden:false},
  {id:17,title:"Parks and Recreation",year:2009,endYear:2015,seasons:7,len:22,genres:["Comedy"],mood:2,
    logline:"An eternally optimistic bureaucrat tries to make her small town a better place.",whyWatch:"Pure joy distilled into a sitcom — the anti-cynicism show.",
    tags:["mockumentary","ensemble cast","completed","feel-good"],similarTo:["The Office","Brooklyn Nine-Nine","Ted Lasso","Schitt's Creek"],
    rating:8.6,network:"NBC",emoji:"🌳",trending:false,hidden:false},
  {id:18,title:"Schitt's Creek",year:2015,endYear:2020,seasons:6,len:22,genres:["Comedy","Romance"],mood:2,
    logline:"A wealthy family loses everything and rebuilds their lives in a tiny town they once bought as a joke.",whyWatch:"Starts charming, ends transcendent — a perfect comedy arc.",
    tags:["feel-good","ensemble cast","completed"],similarTo:["Ted Lasso","Parks and Recreation","The Good Place","Fleabag"],
    rating:8.5,network:"CBC",emoji:"🌹",trending:false,hidden:false},
  {id:19,title:"Ted Lasso",year:2020,endYear:2023,seasons:3,len:35,genres:["Comedy","Drama"],mood:2,
    logline:"An American football coach takes over a struggling English soccer team.",whyWatch:"Weaponized optimism that will restore your faith in humanity.",
    tags:["feel-good","ensemble cast","completed"],similarTo:["Schitt's Creek","Parks and Recreation","Abbott Elementary"],
    rating:8.8,network:"Apple TV+",emoji:"⚽",trending:false,hidden:false},
  {id:20,title:"Fleabag",year:2016,endYear:2019,seasons:2,len:27,genres:["Comedy","Drama"],mood:5,
    logline:"A sharp and self-destructive woman navigates grief, family, and romance in London.",whyWatch:"Phoebe Waller-Bridge breaks the fourth wall and your heart simultaneously.",
    tags:["limited series","dark humor","completed","fourth wall"],similarTo:["Barry","The Bear","Schitt's Creek","Normal People"],
    rating:8.7,network:"Amazon",emoji:"🦊",trending:false,hidden:false},
  {id:21,title:"What We Do in the Shadows",year:2019,endYear:2024,seasons:6,len:23,genres:["Comedy","Horror","Fantasy"],mood:3,
    logline:"Ancient vampire roommates navigate modern life in Staten Island.",whyWatch:"The funniest horror comedy on television by a supernatural mile.",
    tags:["mockumentary","ensemble cast","completed"],similarTo:["The Good Place","Rick and Morty","Barry"],
    rating:8.6,network:"FX",emoji:"🧛",trending:false,hidden:false},
  {id:22,title:"Abbott Elementary",year:2021,endYear:"present",seasons:3,len:22,genres:["Comedy"],mood:2,
    logline:"Teachers at an under-funded Philadelphia school make the best of a tough situation.",whyWatch:"The spiritual successor to The Office with enormous heart.",
    tags:["mockumentary","ensemble cast","feel-good"],similarTo:["The Office","Parks and Recreation","Ted Lasso"],
    rating:8.2,network:"ABC",emoji:"🍎",trending:true,hidden:false},
  {id:23,title:"Arrested Development",year:2003,endYear:2019,seasons:5,len:22,genres:["Comedy"],mood:3,
    logline:"A sane man tries to hold his wildly dysfunctional wealthy family together.",whyWatch:"Layered joke writing so dense it rewards infinite rewatches.",
    tags:["ensemble cast","cult classic"],similarTo:["The Office","Schitt's Creek","Barry"],
    rating:8.7,network:"Fox",emoji:"🍌",trending:false,hidden:true},
  {id:24,title:"Barry",year:2018,endYear:2023,seasons:4,len:30,genres:["Comedy","Crime","Drama"],mood:7,
    logline:"A hitman discovers a passion for acting while trying to leave his violent life behind.",whyWatch:"Bill Hader delivers the darkest, most surprising comedy of the decade.",
    tags:["dark humor","anti-hero","violent","completed"],similarTo:["Fleabag","Mr. Robot","Breaking Bad","The Bear"],
    rating:8.4,network:"HBO",emoji:"🎯",trending:false,hidden:false},
  {id:25,title:"The Good Place",year:2016,endYear:2020,seasons:4,len:22,genres:["Comedy","Fantasy"],mood:2,
    logline:"A woman who lived a selfish life ends up in the afterlife's 'Good Place' by mistake.",whyWatch:"A philosophy class disguised as the cleverest sitcom ever written.",
    tags:["feel-good","twist ending","completed"],similarTo:["Schitt's Creek","Parks and Recreation","What We Do in the Shadows"],
    rating:8.2,network:"NBC",emoji:"😇",trending:false,hidden:false},
  {id:26,title:"Stranger Things",year:2016,endYear:"present",seasons:4,len:51,genres:["Sci-Fi","Horror","Drama"],mood:6,
    logline:"Kids in a small town uncover supernatural threats linked to a mysterious government lab.",whyWatch:"80s nostalgia meets genuinely thrilling sci-fi horror.",
    tags:["ensemble cast","supernatural","based on nostalgia"],similarTo:["Dark","The Haunting of Hill House","Fringe","Lost"],
    rating:8.7,network:"Netflix",emoji:"🔦",trending:true,hidden:false},
  {id:27,title:"Black Mirror",year:2011,endYear:"present",seasons:6,len:60,genres:["Sci-Fi","Thriller"],mood:8,
    logline:"An anthology exploring the dark side of technology and modern society.",whyWatch:"Each episode is a standalone movie that will haunt your thoughts for days.",
    tags:["anthology","twist ending","social commentary"],similarTo:["Severance","Westworld","The Handmaid's Tale"],
    rating:8.8,network:"Netflix",emoji:"📱",trending:false,hidden:false},
  {id:28,title:"Severance",year:2022,endYear:"present",seasons:2,len:48,genres:["Sci-Fi","Thriller","Mystery"],mood:7,
    logline:"Employees undergo a procedure that splits their work and personal memories.",whyWatch:"The most inventive sci-fi premise in years, executed to perfection.",
    tags:["mystery box","slow burn","cult classic"],similarTo:["Black Mirror","Mr. Robot","Dark","Westworld"],
    rating:8.7,network:"Apple TV+",emoji:"🧠",trending:true,hidden:false},
  {id:29,title:"The Expanse",year:2015,endYear:2022,seasons:6,len:44,genres:["Sci-Fi","Drama"],mood:6,
    logline:"Centuries in the future, a detective and a ship captain uncover a vast conspiracy.",whyWatch:"The most scientifically grounded space opera ever put on screen.",
    tags:["ensemble cast","based on book","completed"],similarTo:["Foundation","Battlestar Galactica","Fringe"],
    rating:8.5,network:"Amazon",emoji:"🪐",trending:false,hidden:true},
  {id:30,title:"Dark",year:2017,endYear:2020,seasons:3,len:52,genres:["Sci-Fi","Mystery","Thriller"],mood:8,
    logline:"Interconnected families unravel a time-travel conspiracy spanning generations.",whyWatch:"The most intricately plotted sci-fi show ever made — German precision storytelling.",
    tags:["slow burn","twist ending","international","completed"],similarTo:["Stranger Things","Severance","Lost","The OA"],
    rating:8.8,network:"Netflix",emoji:"⏳",trending:false,hidden:true},
  {id:31,title:"Westworld",year:2016,endYear:2022,seasons:4,len:62,genres:["Sci-Fi","Drama","Thriller"],mood:7,
    logline:"Artificially intelligent hosts in a Wild West theme park begin to question their reality.",whyWatch:"Mind-bending philosophical sci-fi with breathtaking production values.",
    tags:["twist ending","violent","canceled"],similarTo:["Black Mirror","Severance","The Handmaid's Tale"],
    rating:8.6,network:"HBO",emoji:"🤖",trending:false,hidden:false},
  {id:32,title:"Foundation",year:2021,endYear:"present",seasons:2,len:55,genres:["Sci-Fi","Drama"],mood:6,
    logline:"A mathematician predicts the fall of a galactic empire and creates a plan to shorten the dark age.",whyWatch:"Visually stunning adaptation of Asimov's landmark novels.",
    tags:["based on book","slow burn"],similarTo:["The Expanse","Westworld","Dune"],
    rating:7.4,network:"Apple TV+",emoji:"🌌",trending:false,hidden:true},
  {id:33,title:"Fringe",year:2008,endYear:2013,seasons:5,len:44,genres:["Sci-Fi","Drama","Mystery"],mood:6,
    logline:"An FBI agent and a fringe scientist investigate unexplained phenomena tied to a parallel universe.",whyWatch:"Starts as X-Files vibes, evolves into one of sci-fi's great love stories.",
    tags:["procedural","cult classic","completed"],similarTo:["Stranger Things","Lost","The Expanse","The OA"],
    rating:8.4,network:"Fox",emoji:"🧬",trending:false,hidden:true},
  {id:34,title:"Mr. Robot",year:2015,endYear:2019,seasons:4,len:45,genres:["Thriller","Drama","Crime"],mood:8,
    logline:"A cybersecurity engineer and hacker gets recruited by an anarchist to take down corporate America.",whyWatch:"Rami Malek delivers a tour-de-force in TV's most visually inventive thriller.",
    tags:["anti-hero","twist ending","completed","unreliable narrator"],similarTo:["Breaking Bad","Barry","Severance","Black Mirror"],
    rating:8.5,network:"USA",emoji:"💻",trending:false,hidden:true},
  {id:35,title:"Mindhunter",year:2017,endYear:2019,seasons:2,len:50,genres:["Thriller","Crime","Drama"],mood:8,
    logline:"FBI agents pioneer criminal profiling by interviewing imprisoned serial killers.",whyWatch:"David Fincher's meticulous direction makes every interrogation mesmerizing.",
    tags:["slow burn","based on true events","canceled"],similarTo:["True Detective","Mare of Easttown","Dexter"],
    rating:8.6,network:"Netflix",emoji:"🧩",trending:false,hidden:false},
  {id:36,title:"Homeland",year:2011,endYear:2020,seasons:8,len:55,genres:["Thriller","Drama"],mood:7,
    logline:"A CIA officer suspects a rescued POW has been turned by al-Qaeda.",whyWatch:"Relentless spy thriller anchored by Claire Danes' ferocious performance.",
    tags:["slow burn","twist ending","completed"],similarTo:["The Americans","Jack Ryan","Line of Duty"],
    rating:8.3,network:"Showtime",emoji:"🕵️",trending:false,hidden:false},
  {id:37,title:"The Americans",year:2013,endYear:2018,seasons:6,len:48,genres:["Thriller","Drama","Crime"],mood:7,
    logline:"Soviet spies pose as a typical American family during the Cold War.",whyWatch:"The most underrated show of its era — espionage as marriage drama.",
    tags:["slow burn","period piece","completed"],similarTo:["Homeland","Killing Eve","Breaking Bad"],
    rating:8.4,network:"FX",emoji:"🇺🇸",trending:false,hidden:true},
  {id:38,title:"Killing Eve",year:2018,endYear:2022,seasons:4,len:42,genres:["Thriller","Drama","Action"],mood:6,
    logline:"A bored intelligence officer becomes obsessed with a psychopathic assassin.",whyWatch:"The most stylish cat-and-mouse game on television.",
    tags:["dark humor","completed"],similarTo:["The Americans","Homeland","Barry"],
    rating:8.1,network:"BBC",emoji:"🔪",trending:false,hidden:false},
  {id:39,title:"You",year:2018,endYear:2024,seasons:4,len:45,genres:["Thriller","Crime"],mood:7,
    logline:"A charming bookstore manager becomes a deadly stalker obsessed with the women he dates.",whyWatch:"A guilty-pleasure thriller with a disturbingly likable villain.",
    tags:["anti-hero","unreliable narrator","completed"],similarTo:["Dexter","Killing Eve","Breaking Bad"],
    rating:7.7,network:"Netflix",emoji:"📚",trending:false,hidden:false},
  {id:40,title:"Dexter",year:2006,endYear:2013,seasons:8,len:53,genres:["Thriller","Crime","Drama"],mood:7,
    logline:"A forensic analyst leads a secret life as a vigilante serial killer.",whyWatch:"The original anti-hero thriller with an unforgettable dual identity.",
    tags:["anti-hero","violent","completed"],similarTo:["You","Breaking Bad","Barry","Mindhunter"],
    rating:8.7,network:"Showtime",emoji:"🩸",trending:false,hidden:false},
  {id:41,title:"The Haunting of Hill House",year:2018,endYear:2018,seasons:1,len:55,genres:["Horror","Drama","Mystery"],mood:8,
    logline:"Five siblings confront their childhood trauma and the ghosts of their old home.",whyWatch:"Mike Flanagan turns a haunted house story into a devastating family drama.",
    tags:["limited series","slow burn","twist ending","completed"],similarTo:["Midnight Mass","Stranger Things","Yellowjackets"],
    rating:8.6,network:"Netflix",emoji:"🏚️",trending:false,hidden:false},
  {id:42,title:"Midnight Mass",year:2021,endYear:2021,seasons:1,len:65,genres:["Horror","Drama","Mystery"],mood:8,
    logline:"A mysterious priest arrives on a small island, sparking miraculous and terrifying events.",whyWatch:"Flanagan's masterpiece — a slow-burn horror about faith, death, and redemption.",
    tags:["limited series","slow burn","completed"],similarTo:["The Haunting of Hill House","Penny Dreadful","True Detective"],
    rating:7.7,network:"Netflix",emoji:"⛪",trending:false,hidden:true},
  {id:43,title:"American Horror Story",year:2011,endYear:"present",seasons:12,len:44,genres:["Horror","Drama"],mood:8,
    logline:"An anthology series where each season tackles a different horror sub-genre.",whyWatch:"Wild, campy horror with fearless performances — never boring.",
    tags:["anthology","ensemble cast","violent"],similarTo:["Penny Dreadful","The Haunting of Hill House","Stranger Things"],
    rating:8.0,network:"FX",emoji:"🎃",trending:false,hidden:false},
  {id:44,title:"Penny Dreadful",year:2014,endYear:2016,seasons:3,len:55,genres:["Horror","Drama","Fantasy"],mood:8,
    logline:"Classic literary monsters collide in Victorian London's dark underworld.",whyWatch:"Eva Green delivers one of TV's all-time great performances in gothic splendor.",
    tags:["period piece","ensemble cast","completed"],similarTo:["The Haunting of Hill House","American Horror Story","Midnight Mass"],
    rating:8.2,network:"Showtime",emoji:"🌙",trending:false,hidden:true},
  {id:45,title:"The Walking Dead",year:2010,endYear:2022,seasons:11,len:44,genres:["Horror","Action","Drama"],mood:8,
    logline:"Survivors navigate a post-apocalyptic world overrun by the undead.",whyWatch:"The zombie epic that redefined what horror could do on television.",
    tags:["ensemble cast","violent","completed"],similarTo:["Stranger Things","American Horror Story","Invincible"],
    rating:8.2,network:"AMC",emoji:"🧟",trending:false,hidden:false},
  {id:46,title:"Game of Thrones",year:2011,endYear:2019,seasons:8,len:57,genres:["Fantasy","Drama","Action"],mood:8,
    logline:"Noble families wage war for control of a mythical continent while an ancient threat looms.",whyWatch:"Television's most ambitious fantasy epic — a cultural phenomenon.",
    tags:["ensemble cast","based on book","violent","completed"],similarTo:["House of the Dragon","The Witcher","Shogun","Lord of the Rings"],
    rating:9.2,network:"HBO",emoji:"🐉",trending:false,hidden:false},
  {id:47,title:"House of the Dragon",year:2022,endYear:"present",seasons:2,len:60,genres:["Fantasy","Drama","Action"],mood:8,
    logline:"The Targaryen civil war tears apart the most powerful dragon-riding dynasty.",whyWatch:"All the political intrigue of peak Thrones with even more dragons.",
    tags:["ensemble cast","based on book","violent"],similarTo:["Game of Thrones","The Witcher","Shogun"],
    rating:8.4,network:"HBO",emoji:"🔥",trending:true,hidden:false},
  {id:48,title:"The Witcher",year:2019,endYear:"present",seasons:3,len:60,genres:["Fantasy","Action","Drama"],mood:6,
    logline:"A mutant monster hunter navigates a continent torn by war, magic, and political intrigue.",whyWatch:"Henry Cavill brought Geralt to life with gruff charm and epic fight choreography.",
    tags:["based on book","ensemble cast"],similarTo:["Game of Thrones","House of the Dragon","Shadow and Bone"],
    rating:8.2,network:"Netflix",emoji:"🐺",trending:false,hidden:false},
  {id:49,title:"His Dark Materials",year:2019,endYear:2022,seasons:3,len:50,genres:["Fantasy","Drama"],mood:5,
    logline:"A young girl journeys through parallel worlds to uncover a cosmic conspiracy.",whyWatch:"A faithful adaptation of Pullman's beloved trilogy with stunning world-building.",
    tags:["based on book","completed"],similarTo:["Shadow and Bone","Wheel of Time","Stranger Things"],
    rating:7.8,network:"HBO",emoji:"🧭",trending:false,hidden:true},
  {id:50,title:"Shadow and Bone",year:2021,endYear:2023,seasons:2,len:50,genres:["Fantasy","Action"],mood:5,
    logline:"A young soldier discovers a power that could unite her war-torn world.",whyWatch:"The Grishaverse comes alive with gorgeous production and a compelling heroine.",
    tags:["based on book","canceled"],similarTo:["The Witcher","His Dark Materials","Wheel of Time"],
    rating:7.6,network:"Netflix",emoji:"🌑",trending:false,hidden:false},
  {id:51,title:"The Wheel of Time",year:2021,endYear:"present",seasons:2,len:55,genres:["Fantasy","Action"],mood:5,
    logline:"A group of young people discover one of them is the reincarnation of a powerful figure.",whyWatch:"Epic high-fantasy world-building for those craving the next great saga.",
    tags:["based on book","ensemble cast"],similarTo:["Shadow and Bone","His Dark Materials","Game of Thrones"],
    rating:7.1,network:"Amazon",emoji:"☸️",trending:false,hidden:false},
  {id:52,title:"Arcane",year:2021,endYear:"present",seasons:2,len:40,genres:["Animation","Action","Sci-Fi"],mood:7,
    logline:"Two sisters clash on opposite sides of a war between utopian and underground cities.",whyWatch:"Redefines what animated storytelling can look and feel like.",
    tags:["based on game","violent"],similarTo:["Invincible","Castlevania","Attack on Titan"],
    rating:9.0,network:"Netflix",emoji:"🎮",trending:true,hidden:false},
  {id:53,title:"BoJack Horseman",year:2014,endYear:2020,seasons:6,len:25,genres:["Animation","Comedy","Drama"],mood:7,
    logline:"A washed-up sitcom star who happens to be a horse struggles with fame and depression.",whyWatch:"The most honest portrayal of mental health wrapped in absurdist comedy.",
    tags:["dark humor","anti-hero","completed"],similarTo:["Fleabag","Rick and Morty","Barry"],
    rating:8.8,network:"Netflix",emoji:"🐴",trending:false,hidden:false},
  {id:54,title:"Avatar: The Last Airbender",year:2005,endYear:2008,seasons:3,len:23,genres:["Animation","Action","Fantasy"],mood:4,
    logline:"A young airbender must master all four elements to save the world from a tyrannical empire.",whyWatch:"Perfect storytelling for all ages — a masterpiece of worldbuilding and character growth.",
    tags:["completed","ensemble cast","feel-good"],similarTo:["Arcane","His Dark Materials","Invincible"],
    rating:9.3,network:"Nickelodeon",emoji:"🌊",trending:false,hidden:false},
  {id:55,title:"Rick and Morty",year:2013,endYear:"present",seasons:7,len:23,genres:["Animation","Comedy","Sci-Fi"],mood:5,
    logline:"A genius scientist and his anxious grandson go on interdimensional adventures.",whyWatch:"Combines nihilistic philosophy with some of TV's most inventive sci-fi concepts.",
    tags:["dark humor","cult classic"],similarTo:["BoJack Horseman","What We Do in the Shadows","Futurama"],
    rating:9.1,network:"Adult Swim",emoji:"🛸",trending:false,hidden:false},
  {id:56,title:"Invincible",year:2021,endYear:"present",seasons:2,len:45,genres:["Animation","Action","Drama"],mood:8,
    logline:"A teenager inherits his father's superpowers but discovers a dark secret about his origins.",whyWatch:"The superhero deconstruction that pulls no punches — literally.",
    tags:["based on comic","violent","twist ending"],similarTo:["Arcane","Attack on Titan","The Walking Dead"],
    rating:8.7,network:"Amazon",emoji:"🦸",trending:true,hidden:false},
  {id:57,title:"Attack on Titan",year:2013,endYear:2023,seasons:4,len:24,genres:["Animation","Action","Drama"],mood:9,
    logline:"Humanity fights for survival against giant humanoid creatures behind massive walls.",whyWatch:"A generation-defining anime with the most jaw-dropping plot twists ever animated.",
    tags:["based on manga","violent","twist ending","international","completed"],similarTo:["Invincible","Arcane","Castlevania"],
    rating:9.0,network:"Crunchyroll",emoji:"⚔️",trending:false,hidden:false},
  {id:58,title:"Castlevania",year:2017,endYear:2021,seasons:4,len:24,genres:["Animation","Action","Horror"],mood:7,
    logline:"A vampire hunter teams up with unlikely allies to stop Dracula from exterminating humanity.",whyWatch:"Gorgeous dark fantasy animation with spectacular fight choreography.",
    tags:["based on game","violent","completed"],similarTo:["Arcane","Invincible","Attack on Titan"],
    rating:8.3,network:"Netflix",emoji:"🦇",trending:false,hidden:true},
  {id:59,title:"Planet Earth",year:2006,endYear:2006,seasons:1,len:50,genres:["Documentary"],mood:3,
    logline:"A breathtaking exploration of the natural world's most extraordinary habitats and creatures.",whyWatch:"David Attenborough narrates the most visually stunning documentary ever made.",
    tags:["feel-good","completed"],similarTo:["Our Planet","Planet Earth II","Blue Planet"],
    rating:9.4,network:"BBC",emoji:"🌍",trending:false,hidden:false},
  {id:60,title:"Making a Murderer",year:2015,endYear:2018,seasons:2,len:60,genres:["Documentary","Crime"],mood:7,
    logline:"The story of a man wrongly convicted, freed, then charged with murder again.",whyWatch:"The true crime documentary that launched a global obsession with the genre.",
    tags:["based on true events","slow burn","completed"],similarTo:["Tiger King","True Detective","Mindhunter"],
    rating:8.6,network:"Netflix",emoji:"🔐",trending:false,hidden:false},
  {id:61,title:"Tiger King",year:2020,endYear:2021,seasons:2,len:45,genres:["Documentary","Crime"],mood:5,
    logline:"A feud between exotic animal owners spirals into a bizarre true crime saga.",whyWatch:"Reality stranger than fiction — the pandemic's wildest collective watch.",
    tags:["based on true events"],similarTo:["Making a Murderer","Fargo"],
    rating:7.6,network:"Netflix",emoji:"🐅",trending:false,hidden:false},
  {id:62,title:"The Last Dance",year:2020,endYear:2020,seasons:1,len:50,genres:["Documentary"],mood:4,
    logline:"The untold story of Michael Jordan and the 1990s Chicago Bulls dynasty.",whyWatch:"Even non-sports fans are captivated by this portrait of greatness and obsession.",
    tags:["limited series","based on true events","completed"],similarTo:["Planet Earth","Making a Murderer"],
    rating:9.1,network:"ESPN",emoji:"🏀",trending:false,hidden:false},
  {id:63,title:"Our Planet",year:2019,endYear:2023,seasons:2,len:50,genres:["Documentary"],mood:3,
    logline:"A documentary series focused on the planet's remaining wilderness and its inhabitants.",whyWatch:"Planet Earth's spiritual successor with an urgent climate message.",
    tags:["feel-good"],similarTo:["Planet Earth","Blue Planet"],
    rating:9.3,network:"Netflix",emoji:"🦋",trending:false,hidden:false},
  {id:64,title:"True Detective",year:2014,endYear:"present",seasons:4,len:58,genres:["Crime","Drama","Mystery"],mood:9,
    logline:"Anthology crime series following detectives through haunting investigations.",whyWatch:"Season one is a masterclass in atmosphere, writing, and dual-lead acting.",
    tags:["anthology","slow burn","dark","violent"],similarTo:["Mindhunter","Fargo","Mare of Easttown","Midnight Mass"],
    rating:9.0,network:"HBO",emoji:"🕯️",trending:false,hidden:false},
  {id:65,title:"Fargo",year:2014,endYear:"present",seasons:5,len:53,genres:["Crime","Drama","Thriller"],mood:7,
    logline:"Anthology series inspired by the Coen Brothers film, exploring Midwestern crime.",whyWatch:"Each season is a perfectly self-contained crime masterpiece.",
    tags:["anthology","dark humor","ensemble cast","violent"],similarTo:["True Detective","Breaking Bad","Better Call Saul","Barry"],
    rating:8.9,network:"FX",emoji:"❄️",trending:false,hidden:false},
  {id:66,title:"Narcos",year:2015,endYear:2017,seasons:3,len:49,genres:["Crime","Drama","Thriller"],mood:7,
    logline:"The rise and fall of Colombian drug lord Pablo Escobar.",whyWatch:"A gripping true crime epic that turns history into edge-of-your-seat drama.",
    tags:["based on true events","violent","international","completed"],similarTo:["Breaking Bad","Ozark","Peaky Blinders"],
    rating:8.8,network:"Netflix",emoji:"💊",trending:false,hidden:false},
  {id:67,title:"Peaky Blinders",year:2013,endYear:2022,seasons:6,len:58,genres:["Crime","Drama"],mood:7,
    logline:"An ambitious gang leader builds an empire in post-WWI Birmingham.",whyWatch:"Cillian Murphy commands every frame of this stylish period crime saga.",
    tags:["period piece","anti-hero","violent","completed"],similarTo:["Narcos","Boardwalk Empire","Shogun"],
    rating:8.8,network:"BBC",emoji:"🎩",trending:false,hidden:false},
  {id:68,title:"Mare of Easttown",year:2021,endYear:2021,seasons:1,len:60,genres:["Crime","Drama","Mystery"],mood:7,
    logline:"A detective in a small Pennsylvania town investigates a murder while battling personal demons.",whyWatch:"Kate Winslet disappears into one of TV's most authentic characters.",
    tags:["limited series","slow burn","completed"],similarTo:["True Detective","Mindhunter","Broadchurch"],
    rating:8.5,network:"HBO",emoji:"🏘️",trending:false,hidden:false},
  {id:69,title:"Line of Duty",year:2012,endYear:2021,seasons:6,len:60,genres:["Crime","Drama","Thriller"],mood:6,
    logline:"An anti-corruption unit investigates dirty cops within the police force.",whyWatch:"The UK's most addictive police thriller with jaw-dropping interrogation scenes.",
    tags:["ensemble cast","twist ending","international","completed"],similarTo:["Homeland","The Americans","Broadchurch"],
    rating:8.7,network:"BBC",emoji:"🚔",trending:false,hidden:false},
  {id:70,title:"Money Heist",year:2017,endYear:2021,seasons:5,len:50,genres:["Crime","Action","Thriller"],mood:6,
    logline:"A criminal mastermind recruits eight thieves to pull off the biggest heist in history.",whyWatch:"Spain's global phenomenon — a heist saga that rewrites all the rules.",
    tags:["ensemble cast","international","completed"],similarTo:["Lupin","Narcos","Squid Game"],
    rating:8.2,network:"Netflix",emoji:"🎭",trending:false,hidden:false},
  {id:71,title:"Lupin",year:2021,endYear:"present",seasons:3,len:45,genres:["Crime","Mystery","Drama"],mood:4,
    logline:"A gentleman thief inspired by Arsène Lupin seeks revenge for his father's injustice.",whyWatch:"Effortlessly cool French heist drama with Omar Sy's magnetic charm.",
    tags:["international"],similarTo:["Money Heist","Sherlock","Only Murders in the Building"],
    rating:7.5,network:"Netflix",emoji:"🃏",trending:false,hidden:false},
  {id:72,title:"Bridgerton",year:2020,endYear:"present",seasons:3,len:60,genres:["Romance","Drama"],mood:3,
    logline:"Regency-era families navigate love, scandal, and society in London's high society.",whyWatch:"Shonda Rhimes reinvents the period romance with modern energy and inclusive casting.",
    tags:["based on book","ensemble cast"],similarTo:["Downton Abbey","Outlander","Normal People"],
    rating:7.3,network:"Netflix",emoji:"💐",trending:true,hidden:false},
  {id:73,title:"Normal People",year:2020,endYear:2020,seasons:1,len:30,genres:["Romance","Drama"],mood:5,
    logline:"Two Irish teenagers navigate an intense on-and-off relationship through university.",whyWatch:"Devastatingly intimate — the most authentic love story in recent TV.",
    tags:["limited series","based on book","international","completed"],similarTo:["Fleabag","Bridgerton","This Is Us"],
    rating:8.3,network:"Hulu",emoji:"💔",trending:false,hidden:true},
  {id:74,title:"Outlander",year:2014,endYear:"present",seasons:7,len:63,genres:["Romance","Drama","Fantasy"],mood:6,
    logline:"A WWII nurse is transported back in time to 18th-century Scotland.",whyWatch:"Epic time-travel romance with stunning Scottish landscapes and real chemistry.",
    tags:["based on book","period piece","violent"],similarTo:["Bridgerton","Downton Abbey","Game of Thrones"],
    rating:8.4,network:"Starz",emoji:"🏴",trending:false,hidden:false},
  {id:75,title:"Twin Peaks",year:1990,endYear:2017,seasons:3,len:47,genres:["Mystery","Drama","Horror"],mood:8,
    logline:"An FBI agent investigates the murder of a homecoming queen in a quirky small town.",whyWatch:"David Lynch created the template for every prestige mystery show that followed.",
    tags:["cult classic","surreal","slow burn"],similarTo:["The OA","Dark","Lost","Stranger Things"],
    rating:8.8,network:"ABC",emoji:"🌲",trending:false,hidden:true},
  {id:76,title:"Only Murders in the Building",year:2021,endYear:"present",seasons:3,len:30,genres:["Mystery","Comedy","Crime"],mood:3,
    logline:"Three strangers bonded by true crime obsession investigate a murder in their apartment building.",whyWatch:"Steve Martin, Martin Short, and Selena Gomez have the best chemistry on TV.",
    tags:["ensemble cast","feel-good"],similarTo:["Sherlock","Lupin","Knives Out"],
    rating:8.1,network:"Hulu",emoji:"🏢",trending:true,hidden:false},
  {id:77,title:"Sherlock",year:2010,endYear:2017,seasons:4,len:88,genres:["Mystery","Crime","Drama"],mood:5,
    logline:"A modern retelling of Sherlock Holmes solving crimes in contemporary London.",whyWatch:"Benedict Cumberbatch and Martin Freeman bring new life to literature's greatest detective.",
    tags:["based on book","completed"],similarTo:["Only Murders in the Building","Lupin","Luther"],
    rating:9.1,network:"BBC",emoji:"🔎",trending:false,hidden:false},
  {id:78,title:"Lost",year:2004,endYear:2010,seasons:6,len:43,genres:["Mystery","Drama","Sci-Fi"],mood:6,
    logline:"Survivors of a plane crash discover their island harbors deep and dangerous mysteries.",whyWatch:"The show that launched a thousand theories and changed TV forever.",
    tags:["ensemble cast","mystery box","twist ending","completed"],similarTo:["Dark","Yellowjackets","The OA","Fringe"],
    rating:8.3,network:"ABC",emoji:"🏝️",trending:false,hidden:false},
  {id:79,title:"The OA",year:2016,endYear:2019,seasons:2,len:55,genres:["Mystery","Sci-Fi","Fantasy"],mood:6,
    logline:"A blind woman returns after years missing with her sight restored and a mysterious mission.",whyWatch:"One of the most original and polarizing shows ever made — a true hidden gem.",
    tags:["cult classic","canceled","surreal"],similarTo:["Dark","Twin Peaks","Stranger Things"],
    rating:7.9,network:"Netflix",emoji:"🌀",trending:false,hidden:true},
  {id:80,title:"The Mandalorian",year:2019,endYear:"present",seasons:3,len:38,genres:["Action","Sci-Fi","Fantasy"],mood:4,
    logline:"A lone bounty hunter protects a mysterious alien child across the galaxy.",whyWatch:"Star Wars at its most fun — a space western with incredible practical effects.",
    tags:["feel-good"],similarTo:["Reacher","Shogun","Avatar: The Last Airbender"],
    rating:8.7,network:"Disney+",emoji:"🪖",trending:false,hidden:false},
  {id:81,title:"Reacher",year:2022,endYear:"present",seasons:2,len:48,genres:["Action","Crime","Thriller"],mood:5,
    logline:"A former military investigator drifts into small towns and uncovers criminal conspiracies.",whyWatch:"Pure action-thriller comfort food with a satisfyingly unstoppable hero.",
    tags:["based on book"],similarTo:["The Mandalorian","Jack Ryan","Line of Duty"],
    rating:8.1,network:"Amazon",emoji:"💪",trending:true,hidden:false},
  {id:82,title:"Squid Game",year:2021,endYear:"present",seasons:2,len:55,genres:["Action","Thriller","Drama"],mood:9,
    logline:"Desperate debtors compete in deadly children's games for a massive cash prize.",whyWatch:"South Korea's global sensation — a savage critique of capitalism disguised as survival horror.",
    tags:["international","violent","twist ending"],similarTo:["Money Heist","Black Mirror","Attack on Titan"],
    rating:8.0,network:"Netflix",emoji:"🦑",trending:true,hidden:false},
  {id:83,title:"Borgen",year:2010,endYear:2022,seasons:4,len:58,genres:["Drama"],mood:4,
    logline:"Denmark's first female Prime Minister navigates the brutal world of politics.",whyWatch:"The gold standard of political drama — smart, gripping, and deeply human.",
    tags:["international","slow burn"],similarTo:["The Crown","Succession","Homeland"],
    rating:8.6,network:"DR1",emoji:"🏛️",trending:false,hidden:true},
  {id:84,title:"Chernobyl",year:2019,endYear:2019,seasons:1,len:65,genres:["Drama"],mood:9,
    logline:"The true story of the 1986 nuclear disaster and the heroes who fought to contain it.",whyWatch:"Five episodes of the most harrowing and important television ever produced.",
    tags:["limited series","based on true events","completed"],similarTo:["Band of Brothers","The Crown","Shogun"],
    rating:9.4,network:"HBO",emoji:"☢️",trending:false,hidden:false},
  {id:85,title:"The Queen's Gambit",year:2020,endYear:2020,seasons:1,len:55,genres:["Drama"],mood:5,
    logline:"An orphaned chess prodigy rises to stardom while battling addiction.",whyWatch:"Anya Taylor-Joy makes chess the most thrilling sport on television.",
    tags:["limited series","based on book","period piece","completed","feel-good"],similarTo:["The Crown","Mad Men","Fleabag"],
    rating:8.6,network:"Netflix",emoji:"♟️",trending:false,hidden:true},
];

// ═══════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════

function fuzzyMatch(query, text) {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (t.includes(q)) return 1;
  const words = q.split(/\s+/);
  const allMatch = words.every(w => t.includes(w));
  if (allMatch) return 0.8;
  let matches = 0;
  for (const w of words) { if (t.includes(w)) matches++; }
  return words.length > 0 ? (matches / words.length) * 0.6 : 0;
}

function computeMatchScore(show, profile, favorites) {
  if (!profile) return 50;
  let score = 0;
  let max = 0;

  // Genre overlap (heaviest weight: 40 points max)
  const genreOverlap = show.genres.filter(g => profile.genres.includes(g)).length;
  score += genreOverlap * 15;
  max += Math.min(show.genres.length, 3) * 15;
  if (max === 0) max = 45;

  // Mood alignment (25 points max)
  const profileMood = (profile.mood / 4) * 10; // convert 0-4 to 0-10
  const moodDiff = Math.abs(show.mood - profileMood);
  score += Math.max(0, 25 - moodDiff * 3);
  max += 25;

  // Era preference (15 points)
  if (profile.era === "No preference" || getEra(show.year) === profile.era) {
    score += 15;
  }
  max += 15;

  // Episode length (10 points)
  const showLen = getLenCat(show.len);
  if (profile.episodeLength === "No preference" || showLen === profile.episodeLength) {
    score += 10;
  }
  max += 10;

  // Similarity boost from favorites (up to 15 bonus points)
  const favTitles = favorites.map(id => SHOWS.find(s => s.id === id)?.title).filter(Boolean);
  const simBoost = show.similarTo.filter(t => favTitles.includes(t)).length;
  score += Math.min(simBoost * 8, 15);
  max += 15;

  // Dealbreaker filtering
  const dealbreakers = profile.dealbreakers || [];
  if (dealbreakers.includes("Excessive violence") && (show.tags.includes("violent") || show.mood >= 9)) return -1;
  if (dealbreakers.includes("Slow burn") && show.tags.includes("slow burn")) return -1;
  if (dealbreakers.includes("Laugh track") && show.tags.includes("laugh track")) return -1;
  if (dealbreakers.includes("Subtitles required") && show.tags.includes("international")) return -1;
  if (dealbreakers.includes("Canceled/unfinished") && show.tags.includes("canceled")) return -1;

  return Math.round((score / max) * 100);
}

function getMatchReasons(source, target) {
  const reasons = [];
  const sharedGenres = source.genres.filter(g => target.genres.includes(g));
  if (sharedGenres.length >= 2) reasons.push("Same genre");
  if (Math.abs(source.mood - target.mood) <= 2) reasons.push("Similar tone");
  if (getEra(source.year) === getEra(target.year)) reasons.push("Same era");
  if (source.similarTo.includes(target.title) || target.similarTo.includes(source.title)) reasons.push("Fans also loved");
  if (source.network === target.network) reasons.push("Same platform");
  return reasons.slice(0, 2);
}

// ═══════════════════════════════════════════════════════════
// QUIZ COMPONENT
// ═══════════════════════════════════════════════════════════

function TasteQuiz({ onComplete }) {
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState([]);
  const [mood, setMood] = useState(2);
  const [era, setEra] = useState("No preference");
  const [episodeLength, setEpisodeLength] = useState("No preference");
  const [dealbreakers, setDealbreakers] = useState([]);
  const [animDir, setAnimDir] = useState("right");

  const toggle = (arr, setArr, val) => {
    setArr(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const next = () => { if (step < 4) { setAnimDir("right"); setStep(s => s + 1); } };
  const prev = () => { if (step > 0) { setAnimDir("left"); setStep(s => s - 1); } };
  const finish = () => { onComplete({ genres, mood, era, episodeLength, dealbreakers }); };

  const canNext = step === 0 ? genres.length > 0 : true;

  const steps = [
    // Step 0: Genres
    <div key="genres" className="space-y-4">
      <h2 className="text-2xl font-bold text-white text-center">Pick your favorite genres</h2>
      <p className="text-gray-400 text-center text-sm">Select at least one</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {ALL_GENRES.map(g => (
          <button key={g} onClick={() => toggle(genres, setGenres, g)}
            className={`p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1 ${
              genres.includes(g)
                ? "border-indigo-500 bg-indigo-500/20 scale-105 shadow-lg shadow-indigo-500/20"
                : "border-gray-700 bg-gray-800/50 hover:border-gray-500"
            }`}>
            <span className="text-2xl">{GENRE_EMOJI[g]}</span>
            <span className="text-xs font-medium text-gray-200">{g}</span>
          </button>
        ))}
      </div>
    </div>,
    // Step 1: Mood
    <div key="mood" className="space-y-6">
      <h2 className="text-2xl font-bold text-white text-center">What mood are you in?</h2>
      <div className="flex gap-2 flex-wrap justify-center">
        {MOOD_LABELS.map((label, i) => (
          <button key={label} onClick={() => setMood(i)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              mood === i
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 scale-105"
                : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-500"
            }`}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-500 px-4">
        <span>☀️ Lighthearted</span><span>🌑 Intense</span>
      </div>
    </div>,
    // Step 2: Era
    <div key="era" className="space-y-6">
      <h2 className="text-2xl font-bold text-white text-center">Preferred era?</h2>
      <div className="flex gap-2 flex-wrap justify-center">
        {ERAS.map(e => (
          <button key={e} onClick={() => setEra(e)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              era === e
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 scale-105"
                : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-500"
            }`}>
            {e}
          </button>
        ))}
      </div>
    </div>,
    // Step 3: Episode length
    <div key="length" className="space-y-6">
      <h2 className="text-2xl font-bold text-white text-center">Episode length preference?</h2>
      <div className="flex gap-2 flex-wrap justify-center">
        {EP_LENGTHS.map(l => (
          <button key={l} onClick={() => setEpisodeLength(l)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              episodeLength === l
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 scale-105"
                : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-500"
            }`}>
            {l}
          </button>
        ))}
      </div>
    </div>,
    // Step 4: Dealbreakers
    <div key="deal" className="space-y-6">
      <h2 className="text-2xl font-bold text-white text-center">Any dealbreakers?</h2>
      <p className="text-gray-400 text-center text-sm">Optional — skip if nothing bothers you</p>
      <div className="flex gap-2 flex-wrap justify-center">
        {DEALBREAKERS_LIST.map(d => (
          <button key={d} onClick={() => toggle(dealbreakers, setDealbreakers, d)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              dealbreakers.includes(d)
                ? "bg-red-500/20 text-red-300 border border-red-500/50"
                : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-500"
            }`}>
            {dealbreakers.includes(d) && <span className="mr-1">✕</span>}{d}
          </button>
        ))}
      </div>
    </div>
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CineMatch
          </h1>
          <p className="text-gray-400 mt-1">Find your next obsession</p>
        </div>
        {/* Progress bar */}
        <div className="flex gap-1 mb-8">
          {[0,1,2,3,4].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${
              i <= step ? "bg-indigo-500" : "bg-gray-800"
            }`} />
          ))}
        </div>
        {/* Step content */}
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-800 p-6 shadow-2xl min-h-[280px]">
          <div className={`transition-all duration-300 ${animDir === "right" ? "animate-in" : "animate-in"}`}>
            {steps[step]}
          </div>
        </div>
        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button onClick={prev} disabled={step === 0}
            className={`px-5 py-2 rounded-lg font-medium transition-all ${
              step === 0 ? "opacity-0 pointer-events-none" : "text-gray-400 hover:text-white"
            }`}>
            Back
          </button>
          {step < 4 ? (
            <button onClick={next} disabled={!canNext}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                canNext
                  ? "bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/25"
                  : "bg-gray-800 text-gray-600 cursor-not-allowed"
              }`}>
              Next
            </button>
          ) : (
            <button onClick={finish}
              className="px-6 py-2 rounded-lg font-medium bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-400 hover:to-purple-400 shadow-lg shadow-indigo-500/25 flex items-center gap-2">
              <Sparkles size={16} /> Discover Shows
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SHOW CARD
// ═══════════════════════════════════════════════════════════

function ShowCard({ show, score, onClick, onHeart, hearted }) {
  const grad = GENRE_GRAD[show.genres[0]] || "from-gray-800 to-gray-700";
  return (
    <div onClick={onClick}
      className="flex-shrink-0 w-44 sm:w-52 cursor-pointer group transition-all duration-300 hover:scale-105">
      <div className={`bg-gradient-to-br ${grad} rounded-xl p-4 h-64 flex flex-col justify-between relative overflow-hidden shadow-lg group-hover:shadow-2xl transition-shadow`}>
        {/* Match badge */}
        {score > 0 && (
          <div className="absolute top-2 right-2 bg-indigo-500/90 backdrop-blur text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-lg shadow-indigo-500/30">
            {score}%
          </div>
        )}
        {/* Heart */}
        <button onClick={e => { e.stopPropagation(); onHeart(show.id); }}
          className="absolute top-2 left-2 p-1 rounded-full hover:bg-white/10 transition-colors z-10">
          <Heart size={16} className={hearted ? "fill-red-500 text-red-500" : "text-white/60"} />
        </button>
        {/* Trailer shortcut */}
        <a href={getTrailerUrl(show.title)} target="_blank" rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="absolute top-2 right-10 p-1 rounded-full hover:bg-white/20 transition-colors z-10 opacity-0 group-hover:opacity-100"
          title="Watch Trailer">
          <Play size={14} className="text-white fill-white" />
        </a>
        {/* Emoji */}
        <div className="flex-1 flex items-center justify-center">
          <span className="text-5xl group-hover:scale-110 transition-transform duration-300">{show.emoji}</span>
        </div>
        {/* Info */}
        <div>
          <h3 className="text-white font-semibold text-sm truncate">{show.title}</h3>
          <div className="flex items-center gap-1 text-gray-300 text-xs mt-0.5">
            <span>{show.year}{show.endYear !== show.year ? `–${show.endYear === "present" ? "" : show.endYear}` : ""}</span>
            <span className="text-gray-500">·</span>
            <Star size={10} className="text-yellow-400 fill-yellow-400" />
            <span>{show.rating}</span>
          </div>
          <div className="flex gap-1 mt-1.5 flex-wrap">
            {show.genres.slice(0, 2).map(g => (
              <span key={g} className={`text-[10px] px-1.5 py-0.5 rounded-full ${GENRE_PILL[g] || "bg-gray-700 text-gray-300"}`}>
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SHOW MODAL
// ═══════════════════════════════════════════════════════════

function ShowModal({ show, score, onClose, onHeart, hearted, matchReasons }) {
  if (!show) return null;
  const grad = GENRE_GRAD[show.genres[0]] || "from-gray-800 to-gray-700";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div onClick={e => e.stopPropagation()}
        className="relative bg-gray-900 rounded-2xl border border-gray-700 shadow-2xl max-w-md w-full max-h-[85vh] overflow-y-auto">
        {/* Header gradient */}
        <div className={`bg-gradient-to-br ${grad} p-6 rounded-t-2xl relative`}>
          <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-full bg-black/30 hover:bg-black/50 transition-colors">
            <X size={18} className="text-white" />
          </button>
          <div className="text-center">
            <span className="text-6xl block mb-3">{show.emoji}</span>
            <h2 className="text-2xl font-bold text-white">{show.title}</h2>
            <div className="text-gray-200 text-sm mt-1">
              {show.year}–{show.endYear === "present" ? "Present" : show.endYear} · {show.seasons} season{show.seasons !== 1 ? "s" : ""} · {show.network}
            </div>
            {score > 0 && (
              <div className="inline-block mt-2 bg-indigo-500/90 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg shadow-indigo-500/30">
                {score}% Match
              </div>
            )}
          </div>
        </div>
        {/* Body */}
        <div className="p-5 space-y-4">
          <div>
            <p className="text-gray-300 text-sm leading-relaxed">{show.logline}</p>
            <p className="text-indigo-300 text-sm mt-2 font-medium italic">"{show.whyWatch}"</p>
          </div>
          {/* Genres */}
          <div className="flex gap-1.5 flex-wrap">
            {show.genres.map(g => (
              <span key={g} className={`text-xs px-2 py-1 rounded-full ${GENRE_PILL[g]}`}>{g}</span>
            ))}
          </div>
          {/* Tags */}
          <div className="flex gap-1.5 flex-wrap">
            {show.tags.map(t => (
              <span key={t} className="text-xs px-2 py-1 rounded-full bg-gray-800 text-gray-400 border border-gray-700">{t}</span>
            ))}
          </div>
          {/* Match reasons */}
          {matchReasons && matchReasons.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              {matchReasons.map(r => (
                <span key={r} className="text-xs px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">{r}</span>
              ))}
            </div>
          )}
          {/* Details */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">Rating</div>
              <div className="text-white font-semibold flex items-center gap-1">
                <Star size={14} className="text-yellow-400 fill-yellow-400" />{show.rating}/10
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">Episode Length</div>
              <div className="text-white font-semibold">~{show.len} min</div>
            </div>
          </div>
          {/* Action buttons */}
          <div className="flex gap-2">
            <a href={getTrailerUrl(show.title)} target="_blank" rel="noopener noreferrer"
              className="flex-1 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20">
              <Play size={16} className="fill-white" /> Watch Trailer
            </a>
            <button onClick={() => onHeart(show.id)}
              className={`flex-1 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                hearted
                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                  : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-indigo-500"
              }`}>
              <Heart size={16} className={hearted ? "fill-red-500 text-red-500" : ""} />
              {hearted ? "In Watchlist" : "Add to Watchlist"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SCROLL ROW
// ═══════════════════════════════════════════════════════════

function ScrollRow({ title, subtitle, shows, scores, onSelect, favorites, onHeart }) {
  const ref = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 10);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => { checkScroll(); }, [shows, checkScroll]);

  const scroll = (dir) => {
    ref.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
    setTimeout(checkScroll, 350);
  };

  if (!shows.length) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3 px-1">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} disabled={!canLeft}
            className={`p-1.5 rounded-lg transition-colors ${canLeft ? "bg-gray-800 hover:bg-gray-700 text-white" : "text-gray-700"}`}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => scroll(1)} disabled={!canRight}
            className={`p-1.5 rounded-lg transition-colors ${canRight ? "bg-gray-800 hover:bg-gray-700 text-white" : "text-gray-700"}`}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div ref={ref} onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {shows.map(s => (
          <ShowCard key={s.id} show={s} score={scores[s.id] || 0}
            onClick={() => onSelect(s)} onHeart={onHeart} hearted={favorites.includes(s.id)} />
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FILTER TOOLBAR
// ═══════════════════════════════════════════════════════════

function FilterToolbar({ filters, setFilters, onReset }) {
  const [open, setOpen] = useState(false);
  const hasFilters = filters.genres.length > 0 || filters.minRating > 0 || filters.era !== "All" || filters.sort !== "match";

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2">
        <button onClick={() => setOpen(!open)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            open || hasFilters ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" : "bg-gray-800 text-gray-400 border border-gray-700"
          }`}>
          <SlidersHorizontal size={14} /> Filters
          {hasFilters && <span className="bg-indigo-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">!</span>}
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {hasFilters && (
          <button onClick={onReset} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            Reset
          </button>
        )}
      </div>
      {open && (
        <div className="mt-3 bg-gray-900/80 backdrop-blur-xl rounded-xl border border-gray-800 p-4 space-y-4">
          {/* Genre filter */}
          <div>
            <label className="text-xs text-gray-400 font-medium block mb-1.5">Genres</label>
            <div className="flex gap-1.5 flex-wrap">
              {ALL_GENRES.map(g => (
                <button key={g} onClick={() => setFilters(f => ({
                  ...f, genres: f.genres.includes(g) ? f.genres.filter(x => x !== g) : [...f.genres, g]
                }))}
                  className={`text-xs px-2 py-1 rounded-full transition-all ${
                    filters.genres.includes(g) ? GENRE_PILL[g] + " border border-current" : "bg-gray-800 text-gray-500 hover:text-gray-300"
                  }`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
          {/* Min rating */}
          <div>
            <label className="text-xs text-gray-400 font-medium block mb-1.5">
              Minimum Rating: {filters.minRating > 0 ? filters.minRating.toFixed(1) : "Any"}
            </label>
            <input type="range" min="0" max="9.5" step="0.5" value={filters.minRating}
              onChange={e => setFilters(f => ({ ...f, minRating: parseFloat(e.target.value) }))}
              className="w-full accent-indigo-500" />
          </div>
          {/* Era filter */}
          <div>
            <label className="text-xs text-gray-400 font-medium block mb-1.5">Era</label>
            <div className="flex gap-1.5 flex-wrap">
              {["All", ...ERAS.filter(e => e !== "No preference")].map(e => (
                <button key={e} onClick={() => setFilters(f => ({ ...f, era: e }))}
                  className={`text-xs px-2.5 py-1 rounded-full transition-all ${
                    filters.era === e ? "bg-indigo-500 text-white" : "bg-gray-800 text-gray-500 hover:text-gray-300"
                  }`}>
                  {e}
                </button>
              ))}
            </div>
          </div>
          {/* Sort */}
          <div>
            <label className="text-xs text-gray-400 font-medium block mb-1.5">Sort By</label>
            <div className="flex gap-1.5 flex-wrap">
              {[["match","Best Match"],["rating","Rating"],["newest","Newest"],["alpha","A–Z"]].map(([val, label]) => (
                <button key={val} onClick={() => setFilters(f => ({ ...f, sort: val }))}
                  className={`text-xs px-2.5 py-1 rounded-full transition-all ${
                    filters.sort === val ? "bg-indigo-500 text-white" : "bg-gray-800 text-gray-500 hover:text-gray-300"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════

export default function TVRecommendationEngine() {
  const [profile, setProfile] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [selectedShow, setSelectedShow] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSource, setSearchSource] = useState(null);
  const [showFavSection, setShowFavSection] = useState(true);
  const [filters, setFilters] = useState({ genres: [], minRating: 0, era: "All", sort: "match" });

  const toggleFav = useCallback((id) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }, []);

  const retakeQuiz = () => setProfile(null);

  // Scores
  const scores = useMemo(() => {
    const map = {};
    SHOWS.forEach(s => { map[s.id] = computeMatchScore(s, profile, favorites); });
    return map;
  }, [profile, favorites]);

  // Apply filters & sort
  const filterAndSort = useCallback((shows) => {
    let list = shows.filter(s => scores[s.id] !== -1);
    if (filters.genres.length > 0) {
      list = list.filter(s => s.genres.some(g => filters.genres.includes(g)));
    }
    if (filters.minRating > 0) {
      list = list.filter(s => s.rating >= filters.minRating);
    }
    if (filters.era !== "All") {
      list = list.filter(s => getEra(s.year) === filters.era);
    }
    if (filters.sort === "match") list.sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
    else if (filters.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (filters.sort === "newest") list.sort((a, b) => b.year - a.year);
    else if (filters.sort === "alpha") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [scores, filters]);

  // Recommendation rows
  const topPicks = useMemo(() => filterAndSort([...SHOWS]).slice(0, 10), [filterAndSort]);
  const genreRows = useMemo(() => {
    if (!profile) return [];
    return profile.genres.slice(0, 3).map(g => ({
      genre: g,
      shows: filterAndSort(SHOWS.filter(s => s.genres.includes(g))).slice(0, 10)
    }));
  }, [profile, filterAndSort]);
  const hiddenGems = useMemo(() => filterAndSort(SHOWS.filter(s => s.hidden)).slice(0, 10), [filterAndSort]);
  const trending = useMemo(() => filterAndSort(SHOWS.filter(s => s.trending)).slice(0, 10), [filterAndSort]);
  const favShows = useMemo(() => SHOWS.filter(s => favorites.includes(s.id)), [favorites]);

  // Search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim();
    const matched = SHOWS.map(s => ({ show: s, score: fuzzyMatch(q, s.title) }))
      .filter(x => x.score > 0.3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
    return matched.map(m => m.show);
  }, [searchQuery]);

  const similarShows = useMemo(() => {
    if (!searchSource) return [];
    const sims = SHOWS.filter(s => s.id !== searchSource.id && (
      searchSource.similarTo.includes(s.title) || s.similarTo.includes(searchSource.title) ||
      s.genres.filter(g => searchSource.genres.includes(g)).length >= 2
    )).slice(0, 8);
    return sims.map(s => ({ ...s, reasons: getMatchReasons(searchSource, s) }));
  }, [searchSource]);

  // Quiz screen
  if (!profile) {
    return <TasteQuiz onComplete={(p) => setProfile(p)} />;
  }

  const resetFilters = () => setFilters({ genres: [], minRating: 0, era: "All", sort: "match" });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CineMatch
          </h1>
          <button onClick={retakeQuiz}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800">
            <RotateCcw size={14} /> Retake Quiz
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Search bar */}
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" placeholder="Find shows similar to..." value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setSearchSource(null); }}
            className="w-full bg-gray-800/80 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors" />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(""); setSearchSource(null); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Search results dropdown */}
        {searchResults.length > 0 && !searchSource && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl mb-4 overflow-hidden shadow-2xl">
            {searchResults.map(s => (
              <button key={s.id} onClick={() => { setSearchSource(s); setSearchQuery(s.title); }}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-800 transition-colors text-left border-b border-gray-800 last:border-0">
                <span className="text-2xl">{s.emoji}</span>
                <div>
                  <div className="text-white text-sm font-medium">{s.title}</div>
                  <div className="text-gray-500 text-xs">{s.year} · {s.genres.join(", ")}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Similar shows panel */}
        {searchSource && similarShows.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{searchSource.emoji}</span>
              <h2 className="text-lg font-bold text-white">Shows like {searchSource.title}</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {similarShows.map(s => (
                <div key={s.id} onClick={() => setSelectedShow(s)} className="cursor-pointer group">
                  <div className={`bg-gradient-to-br ${GENRE_GRAD[s.genres[0]]} rounded-xl p-4 h-48 flex flex-col justify-between relative overflow-hidden transition-all group-hover:scale-105 group-hover:shadow-xl`}>
                    <div className="flex justify-between items-start">
                      <button onClick={e => { e.stopPropagation(); toggleFav(s.id); }}
                        className="p-1 rounded-full hover:bg-white/10">
                        <Heart size={14} className={favorites.includes(s.id) ? "fill-red-500 text-red-500" : "text-white/60"} />
                      </button>
                      {scores[s.id] > 0 && (
                        <span className="bg-indigo-500/90 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{scores[s.id]}%</span>
                      )}
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <span className="text-4xl">{s.emoji}</span>
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-sm truncate">{s.title}</h3>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {(s.reasons || []).map(r => (
                          <span key={r} className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">{r}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <FilterToolbar filters={filters} setFilters={setFilters} onReset={resetFilters} />

        {/* My List */}
        {favShows.length > 0 && (
          <div className="mb-8">
            <button onClick={() => setShowFavSection(!showFavSection)}
              className="flex items-center gap-2 mb-3">
              <Heart size={18} className="text-red-500 fill-red-500" />
              <h2 className="text-lg font-bold text-white">My List</h2>
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{favShows.length}</span>
              {showFavSection ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
            </button>
            {showFavSection && (
              <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
                {favShows.map(s => (
                  <ShowCard key={s.id} show={s} score={scores[s.id] || 0}
                    onClick={() => setSelectedShow(s)} onHeart={toggleFav} hearted={true} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Top Picks */}
        <ScrollRow title="Your Top Picks" subtitle="Based on your taste profile"
          shows={topPicks} scores={scores}
          onSelect={setSelectedShow} favorites={favorites} onHeart={toggleFav} />

        {/* Genre rows */}
        {genreRows.map(row => (
          <ScrollRow key={row.genre}
            title={`Because you like ${row.genre}`} subtitle={`${GENRE_EMOJI[row.genre]} Top picks in ${row.genre}`}
            shows={row.shows} scores={scores}
            onSelect={setSelectedShow} favorites={favorites} onHeart={toggleFav} />
        ))}

        {/* Hidden Gems */}
        <ScrollRow title="Hidden Gems" subtitle="Critically acclaimed shows you might have missed"
          shows={hiddenGems} scores={scores}
          onSelect={setSelectedShow} favorites={favorites} onHeart={toggleFav} />

        {/* Trending */}
        <ScrollRow title="Trending Now" subtitle="What everyone's watching"
          shows={trending} scores={scores}
          onSelect={setSelectedShow} favorites={favorites} onHeart={toggleFav} />
      </main>

      {/* Modal */}
      {selectedShow && (
        <ShowModal show={selectedShow} score={scores[selectedShow.id] || 0}
          onClose={() => setSelectedShow(null)} onHeart={toggleFav}
          hearted={favorites.includes(selectedShow.id)}
          matchReasons={searchSource ? getMatchReasons(searchSource, selectedShow) : null} />
      )}

      {/* Hide scrollbar globally */}
      <style>{`.scrollbar-hide::-webkit-scrollbar{display:none}`}</style>
    </div>
  );
}
