// Demo portfolio used only in Demo mode (index.html?demo).
// Sample profile built from public information about Elon Musk, for illustration only.
// It is not affiliated with, written by, or endorsed by Elon Musk or his companies.
// The contact details are placeholders (reserved example.com domain, fictional 555-01xx number).
// The cover letter and saved jobs are fictional templates (made-up companies), not his.
// Demo mode keeps everything in memory; new portfolios always start blank.
const careerSeed = {
  profile: {
    name: "Elon Musk",
    contact: "elon.musk@example.com · (555) 010-0142 · Starbase, Texas",  // placeholder contact: reserved example domain and fictional 555-01xx number
    education: "B.A., Physics and B.S., Economics (Wharton) — University of Pennsylvania, 1997\nAttended Queen's University, Kingston, Ontario, 1990–1992; began graduate studies in physics at Stanford University in 1995 and left after two days to start a company",
    summary: "Engineer and entrepreneur who founded SpaceX and has led Tesla as CEO since 2008. Co-founded Zip2, X.com (later PayPal), Neuralink and The Boring Company. Led SpaceX through the first landing of an orbital rocket booster, the return of crewed launches to U.S. soil, Starlink's growth past 13 million subscribers and the largest IPO in history."
  },
  roles: [
    {id:"spacex", title:"Founder, CEO & Chief Engineer", company:"SpaceX", dates:"2002 – Present", location:"Starbase, TX", current:true},
    {id:"tesla", title:"Chief Executive Officer (Chairman 2004–2018)", company:"Tesla", dates:"2004 – Present", location:"Austin, TX"},
    {id:"neuralink", title:"Co-founder", company:"Neuralink", dates:"2016 – Present", location:"Fremont, CA"},
    {id:"boring", title:"Founder", company:"The Boring Company", dates:"2016 – Present", location:"Bastrop, TX"},
    {id:"paypal", title:"Co-founder & CEO", company:"X.com (later PayPal)", dates:"1999 – 2002", location:"Palo Alto, CA"},
    {id:"zip2", title:"Co-founder", company:"Zip2", dates:"1995 – 1999", location:"Palo Alto, CA"}
  ],
  achievements: [
    {id:"booster-landing",role:"spacex",title:"Landed an orbital rocket booster",category:"Engineering",metric:"First ever",detail:"SpaceX landed the first stage of a Falcon 9 upright at Cape Canaveral after an orbital launch, a first in spaceflight history.",source:"Space.com, Dec 2015",
      date:"2015-12-21",outcome:"Made orbital-class rocket boosters recoverable",measurement:"first-ever landing of an orbital booster, followed by the first reflight of a used booster in March 2017",approach:"leading SpaceX's Falcon 9 controlled-descent and landing program"},
    {id:"dragon",role:"spacex",title:"Flew a commercial spacecraft to orbit and back",category:"Engineering",metric:"First commercial",detail:"Dragon became the first commercial spacecraft from a privately owned company to orbit Earth and return.",source:"CNN Fast Facts",
      date:"2010-12-08",outcome:"Proved a private company could return a spacecraft from orbit",measurement:"first commercial spacecraft by a private company to orbit and return",approach:"developing the Dragon capsule and Falcon 9 launch system at SpaceX"},
    {id:"crew",role:"spacex",title:"Returned crewed launches to U.S. soil",category:"Engineering",metric:"First since 2011",detail:"SpaceX and NASA launched astronauts on Falcon 9, the first crewed spaceflight from U.S. soil since 2011.",source:"CNN Fast Facts",
      date:"2020-05-30",outcome:"Restored U.S. crew launch capability",measurement:"first crewed spaceflight from U.S. soil since 2011",approach:"developing Crew Dragon with NASA's Commercial Crew Program"},
    {id:"starlink",role:"spacex",title:"Scaled Starlink satellite internet",category:"Business",metric:"13.6M subscribers",detail:"Starlink ended Q3 2026 with 13.6 million consumer subscribers globally.",source:"Broadband Breakfast, Oct 2026",
      date:"2026-09-30",outcome:"Built the largest satellite internet service",measurement:"13.6 million subscribers worldwide by Q3 2026",approach:"pairing reusable rockets with in-house satellite manufacturing"},
    {id:"ipo",role:"spacex",title:"Led the largest IPO in history",category:"Business",metric:"$75B raised",detail:"SpaceX listed on Nasdaq (SPCX) in June 2026, raising $75 billion, more than double the previous record.",source:"NPR, Jun 2026",
      date:"2026-06-12",outcome:"Took SpaceX public",measurement:"$75 billion raised, the largest IPO ever",approach:"leading the company through its merger with xAI and Nasdaq listing"},
    {id:"starship",role:"spacex",title:"Flew Starship to orbit",category:"Engineering",metric:"Flight 14",detail:"Starship reached orbit for the first time on its 14th test flight, carrying next-generation Starlink V3 satellites.",source:"Stocktwits, Sep 2026",
      date:"2026-09-28",outcome:"Reached orbit with a fully reusable launch system design",measurement:"first orbital Starship flight, carrying 26 Starlink V3 satellites",approach:"iterative flight testing of Starship and Super Heavy at Starbase"},
    {id:"tesla-scale",role:"tesla",title:"Scaled electric vehicle production",category:"Business",metric:"1.79M deliveries",detail:"Tesla delivered 1.79 million vehicles in 2024.",source:"AP, Jan 2026",
      date:"2024-12-31",outcome:"Grew Tesla into a high-volume automaker",measurement:"1.79 million vehicles delivered in 2024",approach:"leading Tesla as CEO and product architect"},
    {id:"tesla-ceo",role:"tesla",title:"Led Tesla as CEO since 2008",category:"Leadership",metric:"",detail:"Joined Tesla as chairman in 2004 and became CEO and product architect in October 2008.",source:"CNN Fast Facts"},
    {id:"neuralink-implant",role:"neuralink",title:"First human brain-computer implant",category:"Science",metric:"21 patients",detail:"Neuralink implanted its first device in a human patient in January 2024 and had implanted 21 patients by January 2026.",source:"AP, Jan 2024; Built In, Apr 2026",
      date:"2024-01-28",outcome:"Moved Neuralink's brain-computer interface into human trials",measurement:"first human implant in January 2024; 21 patients by January 2026",approach:"co-founding Neuralink and backing its FDA-cleared clinical trial"},
    {id:"boring-tunnels",role:"boring",title:"Founded The Boring Company",category:"Engineering",metric:"",detail:"Founded a tunneling company focused on underground transit for cars and people.",source:"Built In"},
    {id:"paypal-sale",role:"paypal",title:"Sold PayPal to eBay",category:"Business",metric:"$1.5B",detail:"X.com merged with Confinity in 2000 and became PayPal, which eBay acquired in 2002 for $1.5 billion.",source:"Britannica",
      date:"2002-10-03",outcome:"Built one of the first large online payment networks",measurement:"acquired by eBay for $1.5 billion",approach:"co-founding X.com and merging it with Confinity to form PayPal"},
    {id:"zip2-sale",role:"zip2",title:"Sold Zip2 to Compaq",category:"Business",metric:"$307M",detail:"Zip2 provided online city guides, maps and business directories to newspapers; Compaq bought it in 1999 for $307 million.",source:"Britannica; CNN Fast Facts",
      date:"1999-02-16",outcome:"Built an early online city-guide business",measurement:"sold to Compaq for $307 million",approach:"co-founding Zip2 and selling its software to newspapers"}
  ],
  skills: [
    {id:"reusable",name:"Reusable launch systems",category:"Engineering"},
    {id:"rocket",name:"Rocket and spacecraft design",category:"Engineering"},
    {id:"ev",name:"Electric vehicles",category:"Engineering"},
    {id:"manufacturing",name:"Manufacturing scale-up",category:"Engineering"},
    {id:"satellite",name:"Satellite networks",category:"Engineering"},
    {id:"product",name:"Product architecture",category:"Leadership"},
    {id:"founding",name:"Company building",category:"Leadership"},
    {id:"capital",name:"Capital raising",category:"Business"},
    {id:"physics",name:"Physics",category:"Science"},
    {id:"economics",name:"Economics",category:"Business"},
    {id:"bci",name:"Brain-computer interfaces",category:"Science"},
    {id:"software",name:"Internet software",category:"Engineering"}
  ],
  resumes: [
    {id:"demo-cover-letter",kind:"cover-letter",jobId:"demo-job-1",resumeId:"",name:"Cover letter template — Head of Launch Operations",target:"Head of Launch Operations",company:"Northwind Aerospace",
      content:"Dear Hiring Team,\n\nI'm applying for the Head of Launch Operations role at Northwind Aerospace. [Open with why this role and company interest you.]\n\n[Pick one or two achievements from your portfolio that match the posting. Lead with the outcome, then the measurement, then how you did it.]\n\n[Close with what you would focus on in your first months and a thank-you.]\n\nSincerely,\n[Your name]",
      added:"2026-11-02T17:00:00.000Z",updated:"2026-11-02T17:00:00.000Z",description:"Fictional template for the demo.",summary:"",roles:[],skills:[],achievements:[]}
  ],
  interestedRoles: [
    {id:"demo-job-1",title:"Head of Launch Operations",company:"Northwind Aerospace",location:"Remote (US)",url:"",description:"Fictional example posting. Lead launch operations, range safety and mission readiness for a growing launch provider.",notes:"Example saved job for the demo (fictional company).",status:"Applied",added_at:"2026-10-28T17:00:00.000Z",updated_at:"2026-11-02T17:00:00.000Z"},
    {id:"demo-job-2",title:"VP, Vehicle Manufacturing",company:"Contoso Mobility",location:"Austin, TX",url:"",description:"Fictional example posting. Own vehicle production ramp, factory automation and quality.",notes:"Example saved job for the demo (fictional company).",status:"Interested",added_at:"2026-11-10T17:00:00.000Z",updated_at:"2026-11-10T17:00:00.000Z"},
    {id:"demo-job-3",title:"Director, Satellite Networks",company:"Fabrikam Space",location:"Seattle, WA · Hybrid",url:"",description:"Fictional example posting. Lead constellation planning and ground network operations.",notes:"",status:"To review",added_at:"2026-11-18T17:00:00.000Z",updated_at:"2026-11-18T17:00:00.000Z"}
  ]
};
