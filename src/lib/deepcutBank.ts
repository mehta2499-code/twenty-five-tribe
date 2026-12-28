/**
 * Deep Cut prompts: five a day, walked through in order (see promptsFor).
 * Each tier is "Answer/alias/alias; Next answer/alias; …". The first name is
 * what's shown; every alias matches the same answer. Common = the first
 * answers most people think of, Rare = known but not first, Epic = deep cuts.
 * Add more by appending whole days (five prompts at a time).
 */
export type Prompt = { q: string; common: string; rare: string; epic: string };

export const BANK: Prompt[] = [
  // ---------- Day 1 ----------
  {
    q: "Name a Shah Rukh Khan movie",
    common:
      "Dilwale Dulhania Le Jayenge/DDLJ; Kuch Kuch Hota Hai/KKHH; Kabhi Khushi Kabhie Gham/K3G/Kabhi Khushi Kabhi Gham; Jawan; Pathaan/Pathan; Chak De! India/Chak De India/Chak De; Om Shanti Om/OSO; My Name Is Khan/MNIK; Dilwale; Kal Ho Naa Ho/KHNH/Kal Ho Na Ho; Devdas; Main Hoon Na; Dunki; Chennai Express",
    rare: "Rab Ne Bana Di Jodi/RNBDJ; Veer-Zaara/Veer Zaara; Don; Don 2; Swades; Mohabbatein; Baazigar/Bazigar; Darr; Dil To Pagal Hai/DTPH; Raees; Fan; Happy New Year; Jab Harry Met Sejal; Dear Zindagi; Zero; Ra.One/Ra One; Kabhi Alvida Naa Kehna/KANK; Jab Tak Hai Jaan/JTHJ; Paheli",
    epic: "Dil Se; Yes Boss; Pardes; Karan Arjun; Koyla; Duplicate; Phir Bhi Dil Hai Hindustani; Josh; One 2 Ka 4; Asoka; Chalte Chalte; Billu/Billu Barber; Deewana; Raju Ban Gaya Gentleman; Kabhi Haan Kabhi Naa; Anjaam; Trimurti; Ram Jaane; Badshah; Chamatkar; Dil Aashna Hai; Guddu; English Babu Desi Mem; Oh Darling Yeh Hai India",
  },
  {
    q: "Name an IPL team (past or present)",
    common:
      "Mumbai Indians/MI; Chennai Super Kings/CSK; Royal Challengers Bengaluru/RCB/Royal Challengers Bangalore; Kolkata Knight Riders/KKR",
    rare: "Sunrisers Hyderabad/SRH; Rajasthan Royals/RR; Delhi Capitals/DC/Delhi Daredevils; Punjab Kings/PBKS/Kings XI Punjab/KXIP; Gujarat Titans/GT; Lucknow Super Giants/LSG",
    epic: "Deccan Chargers; Pune Warriors India/Pune Warriors; Kochi Tuskers Kerala/Kochi Tuskers; Rising Pune Supergiant/Rising Pune Supergiants; Gujarat Lions",
  },
  {
    q: "Name an Indian street food",
    common:
      "Pani Puri/Golgappa/Gol Gappa/Puchka/Phuchka/Gupchup/Golgappe/Pani Patashe; Vada Pav/Wada Pav; Samosa; Pav Bhaji; Momos/Momo; Chaat; Bhel Puri/Bhel; Chole Bhature/Chhole Bhature; Dosa; Kachori",
    rare: "Sev Puri; Dahi Puri; Aloo Tikki/Tikki; Dabeli; Kathi Roll/Kati Roll; Jalebi; Pakora/Pakoda/Bhajiya/Bhaji; Misal Pav/Misal; Idli; Dhokla; Papdi Chaat; Ragda Pattice/Ragda Patties; Frankie; Chowmein/Chow Mein; Kulfi; Bread Pakora; Poha; Shawarma; Maggi; Medu Vada/Vada; Raj Kachori; Chole Kulche; Aloo Chaat; Fruit Chaat; Bhutta/Corn/Roasted Corn; Bombay Sandwich/Sandwich; Seekh Kebab/Kebab; Egg Roll; Chicken Roll; Tandoori Momos; Fried Momos; Tawa Pulao; Chilla/Besan Chilla; Moong Dal Chilla; Kulhad Pizza; Chana Jor Garam; Sprouts Chaat; Burger; Vada Sambar",
    epic: "Litti Chokha/Litti; Dahi Bhalla/Dahi Vada; Ram Laddoo/Ram Ladoo; Daulat Ki Chaat; Mirchi Bajji/Mirchi Vada; Khaman; Sabudana Vada; Pyaaz Kachori; Jhalmuri; Ghugni; Bun Maska; Keema Pav; Egg Bhurji; Kanda Bhaji; Aloo Bonda/Bonda; Kothu Parotta; Akki Roti; Shakarkandi Chaat; Kanji Vada; Golgappa Shots; Momos Chutney; Kebab Paratha; Baida Roti; Bheja Fry; Nihari; Haleem; Sutta Kebab; Galouti Kebab; Tunday Kebab; Kakori Kebab; Paya; Ghugni Chaat; Muri; Telebhaja; Mughlai Paratha; Egg Devil; Chop; Rasam Vada; Punugulu; Mirchi Pakoda; Dal Vada; Gobi Manchurian; Egg Puff; Veg Puff; Thukpa; Sel Roti",
  },
  {
    q: "Name an Indian state",
    common:
      "Maharashtra; Uttar Pradesh/UP; Rajasthan; Gujarat; Punjab; Kerala; Tamil Nadu/TN; Karnataka; Goa; Bihar",
    rare: "West Bengal/Bengal/WB; Madhya Pradesh/MP; Andhra Pradesh/AP; Telangana; Haryana; Himachal Pradesh/Himachal/HP; Uttarakhand/Uttaranchal; Odisha/Orissa; Jharkhand; Chhattisgarh; Assam",
    epic: "Arunachal Pradesh/Arunachal; Manipur; Meghalaya; Mizoram; Nagaland; Sikkim; Tripura",
  },
  {
    q: "Name an Arijit Singh song",
    common:
      "Tum Hi Ho; Channa Mereya; Kesariya; Agar Tum Saath Ho; Ae Dil Hai Mushkil; Apna Bana Le; Shayad; Raabta; Phir Bhi Tumko Chaahunga/Phir Bhi Tumko Chahunga; Hawayein; Gerua; Satranga",
    rare: "Muskurane; Zaalima; Phir Le Aya Dil; Laal Ishq; Soch Na Sake; Janam Janam; Tujhe Kitna Chahne Lage; Heeriye; O Bedardeya; Tere Hawaale; Chaleya; Jhoome Jo Pathaan; Lutt Putt Gaya; Deva Deva; Khairiyat; Tum Kya Mile; Ve Kamleya; Hamari Adhuri Kahani; Pal; Kalank; Ae Watan; Samjhawan; Pachtaoge; Tera Yaar Hoon Main; Sooraj Dooba Hai; Enna Sona; Bolna; Duaa; Lambiyaan Si Judaiyaan; Main Tera Boyfriend; Tera Fitoor; Jaan Nisaar; Kabira; Chahun Main Ya Naa; Milne Hai Mujhse Aayi; Meri Aashiqui; Naina; Galti Se Mistake; Yeh Fitoor Mera; O Maahi; Sajni; Tere Pyaar Mein; Phir Aur Kya Chahiye; Soulmate; Thodi Jagah; Main Dhoondne Ko Zamaane Mein; Ve Maahi; Dilliwaali Girlfriend; Aaj Se Teri; Hamdard; Bekhayali; Raat Bhar; Ik Vaari Aa; Aayat; Dhokha; Rangdaari",
    epic: "Mast Magan; Ilahi; Kabhi Jo Badal Barse; Nashe Si Chadh Gayi; Binte Dil; Ghungroo; Sanam Re; Main Rang Sharbaton Ka",
  },
  // ---------- Day 2 ----------
  {
    q: "Name a Ranbir Kapoor movie",
    common:
      "Yeh Jawaani Hai Deewani/YJHD; Rockstar; Barfi/Barfi!; Animal; Sanju; Ae Dil Hai Mushkil/ADHM; Brahmastra; Wake Up Sid; Tamasha",
    rare: "Rajneeti/Raajneeti; Ajab Prem Ki Ghazab Kahani/APKGK; Bachna Ae Haseeno; Anjaana Anjaani; Jagga Jasoos; Tu Jhoothi Main Makkaar/TJMM; Shamshera; Bombay Velvet; Saawariya; Besharam; Roy",
    epic: "Rocket Singh: Salesman of the Year/Rocket Singh; Ramayana; Love & War/Love and War",
  },
  {
    q: "Name someone who has captained India in men's cricket",
    common:
      "MS Dhoni/Dhoni/Mahi/Mahendra Singh Dhoni; Virat Kohli/Kohli; Rohit Sharma/Rohit; Sourav Ganguly/Ganguly/Dada; Sachin Tendulkar/Sachin/Tendulkar; Kapil Dev; Rahul Dravid/Dravid",
    rare: "Mohammad Azharuddin/Azharuddin/Azhar; Sunil Gavaskar/Gavaskar; Anil Kumble/Kumble; Hardik Pandya/Hardik; KL Rahul; Shubman Gill/Gill; Suryakumar Yadav/Suryakumar/SKY; Jasprit Bumrah/Bumrah; Virender Sehwag/Sehwag; Ajinkya Rahane/Rahane; Shikhar Dhawan/Dhawan; Rishabh Pant/Pant",
    epic: "Kris Srikkanth/Srikkanth/Krishnamachari Srikkanth; Dilip Vengsarkar/Vengsarkar; Ravi Shastri/Shastri; Mansoor Ali Khan Pataudi/Tiger Pataudi/Pataudi; Bishan Singh Bedi/Bedi; Ajit Wadekar/Wadekar; Suresh Raina/Raina; Gautam Gambhir/Gambhir; Ajay Jadeja; Ruturaj Gaikwad/Gaikwad; S Venkataraghavan/Venkataraghavan; Gundappa Viswanath/Viswanath; Lala Amarnath; CK Nayudu; Vijay Hazare; Polly Umrigar; Nari Contractor; Chandu Borde; Vinoo Mankad; Ghulam Ahmed; Pankaj Roy; Hemu Adhikari; Datta Gaekwad; Maharajkumar of Vizianagram/Vizzy; Iftikhar Ali Khan Pataudi",
  },
  {
    q: "Name a dish made with paneer",
    common:
      "Paneer Tikka; Palak Paneer; Shahi Paneer; Kadai Paneer/Kadhai Paneer; Paneer Butter Masala/Butter Paneer; Matar Paneer/Mutter Paneer; Paneer Bhurji; Chilli Paneer",
    rare: "Paneer Pakora/Paneer Pakoda; Paneer Tikka Masala; Paneer Do Pyaza; Paneer Lababdar; Paneer Paratha; Paneer Roll/Paneer Kathi Roll; Paneer Makhani; Paneer Kofta; Paneer Chilli; Paneer Manchurian; Paneer Fried Rice; Paneer Pizza; Paneer Sandwich; Paneer Tikka Roll; Malai Paneer; Paneer Handi; Paneer Kolhapuri; Paneer Masala; Paneer Curry; Paneer Cheela; Paneer Pulao; Paneer Burger; Paneer Wrap; Paneer Bhurji Pav",
    epic: "Paneer Jalfrezi; Achari Paneer; Paneer Pasanda; Methi Malai Paneer; Paneer Kulcha; Paneer 65; Paneer Momos; Paneer Biryani; Paneer Korma; Rasmalai; Rasgulla; Sandesh; Cham Cham; Kalakand; Paneer Jalebi; Chhena Poda; Paneer Kheer; Paneer Salad; Paneer Tacos; Paneer Pasta; Paneer Noodles; Paneer Samosa; Paneer Dosa; Paneer Uttapam; Paneer Kebab; Hariyali Paneer Tikka; Afghani Paneer; Paneer Changezi; Paneer Khurchan; Paneer Taka Tak",
  },
  {
    q: "Name a country in Europe",
    common:
      "France; Germany; Italy; Spain; United Kingdom/UK/England/Britain/Great Britain; Switzerland; Netherlands/Holland",
    rare: "Portugal; Greece; Russia; Ireland; Sweden; Norway; Belgium; Austria; Poland; Denmark; Finland; Ukraine; Turkey/Turkiye; Scotland",
    epic: "Iceland; Czech Republic/Czechia; Hungary; Croatia; Romania; Bulgaria; Serbia; Slovakia; Slovenia; Estonia; Latvia; Lithuania; Luxembourg; Malta; Monaco; Liechtenstein; Andorra; San Marino; Vatican City/Vatican/Holy See; Albania; Bosnia and Herzegovina/Bosnia; Montenegro; North Macedonia/Macedonia; Moldova; Belarus; Cyprus; Wales; Kosovo",
  },
  {
    q: "Name a Taylor Swift song",
    common:
      "Love Story; Shake It Off; Blank Space; Anti-Hero; Cruel Summer; Style; You Belong With Me; Bad Blood; Lover; Cardigan; Wildest Dreams; We Are Never Ever Getting Back Together",
    rare: "Delicate; All Too Well; Enchanted; Willow; Look What You Made Me Do; Fortnight; Karma; Lavender Haze; August; Betty; Exile; 22; Red; Mine; Fearless; Paper Rings; ME!; Gorgeous; I Knew You Were Trouble; Getaway Car; Champagne Problems; Mastermind; Bejeweled",
    epic: "Tim McGraw; Teardrops on My Guitar; Our Song; Fifteen; Back to December; Mean; Sparks Fly; Dear John; Long Live; The 1; Invisible String; Dress; Clean; Out of the Woods; New Romantics; Death by a Thousand Cuts; Cornelia Street; Afterglow; The Archer; Tolerate It; Marjorie; Right Where You Left Me; Snow on the Beach; Maroon; Florida!!!; So Long, London; Down Bad; Is It Over Now?; Begin Again; State of Grace; Holy Ground; Treacherous; The Last Great American Dynasty; ...Ready For It?/Ready For It; End Game; Don't Blame Me; Midnight Rain; Question...?; Vigilante Shit; You're On Your Own, Kid; Would've, Could've, Should've; The Great War; Hits Different; The Tortured Poets Department; I Can Do It With a Broken Heart; But Daddy I Love Him; Guilty as Sin?; loml; Who's Afraid of Little Old Me?; The Smallest Man Who Ever Lived; My Tears Ricochet; Seven; Mirrorball; This Is Me Trying; Peace; Hoax; Epiphany; Mad Woman; Illicit Affairs; Gold Rush; 'Tis the Damn Season; Evermore; No Body, No Crime/No Body No Crime; Long Story Short; Coney Island; Happiness; Cowboy Like Me; Ivy; Mr. Perfectly Fine; Message in a Bottle; Nothing New; I Bet You Think About Me; The Man; London Boy; You Need to Calm Down; Miss Americana & the Heartbreak Prince; Daylight; I Forgot That You Existed; False God; Soon You'll Get Better; Call It What You Want; King of My Heart; Dancing With Our Hands Tied; So It Goes; New Year's Day; This Is Why We Can't Have Nice Things; I Did Something Bad; Welcome to New York; How You Get the Girl; Wonderland; I Wish You Would; All You Had to Do Was Stay; I Know Places; This Love; You Are in Love; Starlight; Everything Has Changed; Stay Stay Stay; The Lucky One; Sad Beautiful Tragic; I Almost Do; Haunted; Speak Now; Ours; Innocent; Last Kiss; The Story of Us; Better Than Revenge; White Horse; Hey Stephen; Breathe; You're Not Sorry; Change; Picture to Burn; Should've Said No; A Place in This World; Cold as You; Mary's Song; Labyrinth; Sweet Nothing; The Alchemy; Clara Bow; So High School; Fresh Out the Slammer; The Black Dog; The Fate of Ophelia; Opalite; Elizabeth Taylor; Father Figure; Actually Romantic; Wi$h Li$t/Wish List; Eldest Daughter; Ruin the Friendship; Cancelled!; Honey; Wood; The Life of a Showgirl",
  },
  // ---------- Day 3 ----------
  {
    q: "Name an Alia Bhatt movie",
    common:
      "Student of the Year/SOTY; Gangubai Kathiawadi/Gangubai; Raazi; Gully Boy; Rocky Aur Rani Kii Prem Kahaani/Rocky Aur Rani/Rocky Aur Rani Ki Prem Kahani; Brahmastra; Dear Zindagi; Highway; 2 States/Two States; Humpty Sharma Ki Dulhania; Badrinath Ki Dulhania",
    rare: "Udta Punjab; Kapoor & Sons; Shaandaar; Kalank; Darlings; RRR; Sadak 2; Jigra; Heart of Stone",
    epic: "Sangharsh; Love & War/Love and War; Alpha",
  },
  {
    q: "Name a sport (or event) at the Olympics",
    common:
      "Football/Soccer; Hockey/Field Hockey; Badminton; Tennis; Athletics/Track and Field/Running; Swimming; Boxing; Wrestling; Shooting; Archery; Basketball; Weightlifting; Table Tennis/Ping Pong; Gymnastics; Javelin/Javelin Throw",
    rare: "Volleyball; Cycling; Rowing; Fencing; Judo; Taekwondo; Golf; Sailing; Diving; Equestrian/Horse Riding; Handball; Rugby/Rugby Sevens; Canoeing/Kayaking/Canoe; Triathlon; Water Polo; Surfing; Skateboarding; Breaking/Breakdancing; Karate; Baseball; Softball; Sport Climbing/Climbing; Relay; Squash; Lacrosse; Flag Football; Mountain Biking; Rhythmic Gymnastics; Marathon Swimming; Speed Skating; Short Track; Ski Jumping; Skeleton; Race Walk/Race Walking; Heptathlon; Triple Jump; Polo; Tug of War",
    epic: "Modern Pentathlon/Pentathlon; Artistic Swimming/Synchronised Swimming; Trampoline; BMX; Beach Volleyball; Marathon; Decathlon; Pole Vault; Hammer Throw; Shot Put; Long Jump; High Jump; Discus/Discus Throw; Hurdles; Steeplechase; Curling; Ice Hockey; Skiing; Snowboarding; Figure Skating/Ice Skating; Bobsleigh/Bobsled; Luge; Biathlon; Cricket",
  },
  {
    q: "Name an Indian sweet",
    common:
      "Gulab Jamun; Rasgulla/Rasagola/Roshogolla; Jalebi; Kaju Katli/Kaju Barfi; Ladoo/Laddu/Laddoo; Barfi; Rasmalai; Halwa; Kheer; Peda/Pedha",
    rare: "Soan Papdi/Son Papdi; Motichoor Ladoo/Motichoor; Besan Ladoo; Kalakand; Mysore Pak; Sandesh; Ghevar; Imarti; Malpua; Rabri/Rabdi; Kulfi; Shrikhand; Modak; Gajar Ka Halwa/Gajar Halwa; Phirni; Petha; Balushahi; Cham Cham; Mishti Doi; Boondi Ladoo/Boondi; Gujiya; Milk Cake; Coconut Barfi/Nariyal Barfi; Moong Dal Halwa; Sooji Halwa/Suji Halwa; Rava Kesari/Kesari; Shahi Tukda/Shahi Tukra; Rajbhog; Kesar Peda; Mathura Peda; Agra Petha; Mawa Barfi; Kaju Roll; Dry Fruit Ladoo; Coconut Ladoo; Rava Ladoo; Atta Ladoo; Churma; Rabri Jalebi; Doodh Peda; Malai Sandwich; Chocolate Barfi; Pista Barfi; Badam Halwa; Lauki Halwa/Dudhi Halwa; Seviyan/Sewaiyan/Vermicelli Kheer; Payesh; Malai Chop",
    epic: "Chhena Poda; Mohanthal; Adhirasam; Payasam; Puran Poli; Basundi; Kozhukattai; Dharwad Peda; Lavang Latika; Pootharekulu; Bal Mithai; Khaja; Anarsa; Gond Ladoo; Sheer Khurma; Double Ka Meetha; Qubani Ka Meetha; Pinni; Til Ladoo; Chikki; Langcha; Pantua; Kheer Kadam; Chhena Murki; Patishapta; Pithe/Pitha; Rasabali; Unniyappam; Ada Pradhaman; Ariselu; Kajjikayalu; Chandrakala; Bebinca; Dodha Barfi; Sohan Halwa; Lapsi; Ghari; Dal Badam Halwa; Gajak; Rewari; Patisa; Kaju Pista Roll; Narkel Naru; Sitabhog; Mihidana; Singori; Thekua; Tilkut; Malai Ghewar; Akki Payasa; Obbattu; Holige; Kesari Bath",
  },
  {
    q: "Name a country in Asia",
    common:
      "India; China; Japan; Pakistan; Nepal; Sri Lanka; Bangladesh; Bhutan; Thailand; Singapore; Indonesia; Malaysia; United Arab Emirates/UAE; Saudi Arabia; South Korea/Korea",
    rare: "Afghanistan; Myanmar/Burma; Vietnam; Philippines; Maldives; Iran; Iraq; Israel; Qatar; Oman; Kuwait; North Korea; Mongolia; Kazakhstan; Turkey/Turkiye; Cambodia; Laos; Taiwan; Bahrain; Jordan; Lebanon; Syria; Yemen",
    epic: "Uzbekistan; Turkmenistan; Kyrgyzstan; Tajikistan; Brunei; Timor-Leste/East Timor; Georgia; Armenia; Azerbaijan; Cyprus; Palestine",
  },
  {
    q: "Name a Sidhu Moose Wala song",
    common:
      "So High; 295; Levels; The Last Ride; Legend; Dollar; Bambiha Bole; Same Beef; Jatt Da Muqabala",
    rare: "47; Just Listen; Old Skool; Tochan; Issa Jatt; Selfmade; Famous; Devil; G Wagon; Sanju; Vaar; Mera Na; Watch Out; Celebrity Killer; Drippy; Attach",
    epic: "Bitch I'm Back",
  },
  // ---------- Day 4 ----------
  {
    q: "Name a Salman Khan movie",
    common:
      "Bajrangi Bhaijaan; Sultan; Tiger Zinda Hai; Ek Tha Tiger; Dabangg; Hum Aapke Hain Koun/HAHK/Hum Aapke Hain Kaun; Maine Pyar Kiya; Kick; Bodyguard; Tiger 3; Wanted; Ready",
    rare: "Prem Ratan Dhan Payo/PRDP; Hum Dil De Chuke Sanam/HDDCS; Tere Naam; Karan Arjun; Partner; Dabangg 2; Dabangg 3; Bharat; Race 3; Radhe; Kisi Ka Bhai Kisi Ki Jaan; Jai Ho; Judwaa; Biwi No. 1; Andaz Apna Apna; Mujhse Shaadi Karogi; No Entry; Hello Brother; Antim; Tubelight; Kuch Kuch Hota Hai/KKHH; Sikandar",
    epic: "Saajan; Baaghi; Patthar Ke Phool; Hum Saath-Saath Hain/Hum Saath Saath Hain; Chal Mere Bhai; Jaanam Samjha Karo; Kahin Pyaar Na Ho Jaaye; Tumko Na Bhool Paayenge; Garv; Phir Milenge; Khamoshi; Sanam Bewafa; Lucky; Veer; Marigold; Yuvvraaj; Main Aurr Mrs Khanna",
  },
  {
    q: "Name a cricket stadium in India",
    common:
      "Wankhede Stadium/Wankhede; Eden Gardens; M. Chinnaswamy Stadium/Chinnaswamy; Narendra Modi Stadium/Motera; MA Chidambaram Stadium/Chepauk/Chidambaram; Arun Jaitley Stadium/Feroz Shah Kotla/Kotla",
    rare: "Rajiv Gandhi International Stadium/Uppal; Brabourne Stadium/Brabourne; DY Patil Stadium/DY Patil; Sawai Mansingh Stadium/SMS Stadium/Sawai Mansingh; PCA Stadium Mohali/Mohali/IS Bindra Stadium/Punjab Cricket Association Stadium; Holkar Stadium/Holkar; HPCA Stadium/Dharamsala; Green Park Stadium/Green Park; Ekana Stadium/Ekana",
    epic: "Barabati Stadium/Barabati; JSCA Stadium/Ranchi; Greenfield International Stadium/Greenfield; VCA Stadium/Jamtha/Vidarbha Cricket Association Stadium; Saurashtra Cricket Association Stadium/Niranjan Shah Stadium/Rajkot; ACA-VDCA Stadium/Visakhapatnam; MCA Stadium Pune/Gahunje/Maharashtra Cricket Association Stadium; Barsapara Stadium/Barsapara/ACA Stadium Guwahati; Shaheed Veer Narayan Singh Stadium/Raipur; Keenan Stadium; Maharaja Yadavindra Singh Stadium/Mullanpur",
  },
  {
    q: "Name a fruit",
    common:
      "Mango; Apple; Banana; Orange; Grapes/Grape; Watermelon; Papaya; Pineapple; Guava; Pomegranate/Anar",
    rare: "Strawberry; Kiwi; Litchi/Lychee/Lychee; Chikoo/Chiku/Sapota/Sapota/Chiku; Jamun; Muskmelon/Melon/Kharbuja/Cantaloupe; Pear; Plum; Peach; Cherry; Coconut; Custard Apple/Sitaphal/Sharifa/Sitaphal; Jackfruit/Kathal; Fig/Anjeer; Blueberry; Dragon Fruit; Avocado; Mosambi/Sweet Lime/Sweet Lime; Lemon; Green Apple; Raisin; Prune; Kinnow; Black Grapes; Green Grapes; Ice Apple/Tadgola/Nungu; Water Chestnut/Singhara",
    epic: "Star Fruit/Carambola/Kamrakh; Mangosteen; Rambutan; Passion Fruit; Durian; Persimmon; Kokum; Karonda; Bael/Wood Apple; Ber/Jujube; Phalsa; Amla/Indian Gooseberry; Raspberry; Blackberry; Cranberry; Gooseberry; Apricot/Khubani; Tamarind/Imli; Mulberry/Shahtoot; Quince; Lime; Grapefruit; Tangerine; Clementine; Nectarine; Date/Khajoor; Olive; Tomato",
  },
  {
    q: "Name a wild animal found in India",
    common:
      "Tiger/Bengal Tiger/Bengal Tiger; Lion/Asiatic Lion/Asiatic Lion; Elephant/Asian Elephant/Indian Elephant; Leopard; Peacock/Peafowl/Peafowl/Peahen; Monkey; Deer; Rhinoceros/Rhino/One-horned Rhinoceros/One-horned Rhino/Rhino; Sloth Bear/Bear; Cobra; King Cobra; Crocodile; Wolf/Indian Wolf",
    rare: "Snow Leopard; Red Panda; Gaur/Indian Bison/Bison/Indian Bison/Bison; Nilgai; Blackbuck; Sambar; Chital/Spotted Deer/Spotted Deer; Langur; Mongoose; Python; Jackal; Hyena/Striped Hyena/Striped Hyena; Wild Boar; Fox/Indian Fox; Gharial; Otter; Hornbill; Flamingo; Ganges River Dolphin/Dolphin; Pangolin; Cheetah; Snake; Eagle; Vulture; Owl; Parrot; Kingfisher; Porcupine; Squirrel; Bat; Hare/Rabbit; Monitor Lizard; Turtle; Whale; Dugong; Wild Buffalo/Wild Water Buffalo; Civet; Jungle Cat; Rhesus Macaque; Bonnet Macaque; Barking Deer; Mouse Deer; Sarus Crane; Crane; Pheasant; Stork; Pelican; Heron; Honey Badger/Ratel; Lizard; Scorpion; Frog; Viper/Russell's Viper; Krait; Rat Snake",
    epic: "Dhole/Wild Dog/Indian Wild Dog/Wild Dog/Indian Wild Dog; Clouded Leopard; Lion-tailed Macaque; Nilgiri Tahr; Great Indian Bustard; Hoolock Gibbon/Gibbon; Caracal; Fishing Cat; Binturong; Himalayan Brown Bear; Musk Deer; Barasingha/Swamp Deer; Chinkara; Markhor; Kiang; Takin; Mugger; Indian Star Tortoise; Slender Loris/Loris; Malabar Giant Squirrel; Indian Wild Ass/Wild Ass; Yak; Ibex; Bharal/Blue Sheep; Red Fox; Golden Langur",
  },
  {
    q: "Name an A.R. Rahman song",
    common:
      "Jai Ho; Chaiyya Chaiyya; Kun Faya Kun; Maa Tujhe Salaam/Vande Mataram; Dil Se Re; Tum Tak; Masakali; Rang De Basanti; Agar Tum Saath Ho; Humma Humma; Urvasi Urvasi/Urvashi Urvashi",
    rare: "Mukkala Mukabla/Muqabla; Khwaja Mere Khwaja; Taal Se Taal Mila; Tere Bina; Kehna Hi Kya; Nadaan Parindey; Phir Se Ud Chala; Tum Ho; Matargashti; Patakha Guddi; Saans; Ishq Bina; Yeh Jo Des Hai Tera; Luka Chuppi; Roobaroo; Jiya Jale; Satrangi Re; Chinna Chinna Aasai; Mustafa Mustafa; Telephone Dhun; Kay Sera Sera; Tu Bole Main Boloon; Barso Re; Jashn-e-Bahaaraa/Jashn-e-Bahara; Behene De; Hosanna; Arziyan; Sadda Haq; Hawa Hawa; Ae Ajnabi; Chale Chalo; Mitwa; O Paalanhaare; Ghanan Ghanan; Dil Hai Chhota Sa; In Lamhon Ke Daaman Mein; Azeem-O-Shaan Shahenshah; Raanjhanaa; Banarasiya; Piya Milenge; Jo Bhi Main; Katiya Karun; Genda Phool; Dil Gira Dafatan; Rehna Tu; Maahi Ve; Sooha Saaha; Heer Toh Badi Sad; Safarnama; Tu Koi Aur Hai; Khalbali; Chhalka Chhalka; Mann Mohanna; Roja Jaaneman/Roja; Pudhu Vellai Mazhai; Kannalane; Snehithane; Tere Bina Besuadi; Jaage Hain; Rangeela Re; Yaai Re",
    epic: "Tu Hi Re; Kahin To; Pappu Can't Dance; Kabhi Kabhi Aditi; Nazrein Milana; O Re Chhori; Radha Kaise Na Jale; Yeh Haseen Vadiyan; Tanha Tanha; Hai Rama",
  },
  // ---------- Day 5 ----------
  {
    q: "Name an Akshay Kumar movie",
    common:
      "Hera Pheri; Phir Hera Pheri; Welcome; Bhool Bhulaiyaa/Bhool Bhulaiya; Housefull; Khiladi; Singh Is Kinng/Singh Is King; Airlift; Rustom; Toilet: Ek Prem Katha/Toilet Ek Prem Katha/Toilet; Pad Man/Padman; Kesari; Mission Mangal; Sooryavanshi; Good Newwz/Good News; Holiday; Namastey London/Namaste London",
    rare: "Garam Masala; Bhagam Bhag; Mujhse Shaadi Karogi; Special 26; Baby; Jolly LLB 2; OMG 2/Oh My God 2; OMG/Oh My God; Housefull 2; Housefull 3; Housefull 4; Housefull 5; Rowdy Rathore; Gabbar Is Back; Laxmii/Laxmi; Bachchhan Paandey; Ram Setu; Samrat Prithviraj; Selfiee; Bade Miyan Chote Miyan; Khel Khel Mein; Sarfira; Mohra; Andaaz; Dhadkan; Waqt; Ajnabee; Jaan-E-Mann; Heyy Babyy; Tees Maar Khan; Khiladi 786; Mission Raniganj; Chandni Chowk to China; De Dana Dan; Kambakkht Ishq; Thank You; Joker; Boss; Sky Force; Kesari Chapter 2",
    epic: "Saugandh; Khiladiyon Ka Khiladi; Main Khiladi Tu Anari; Sabse Bada Khiladi; Mr. and Mrs. Khiladi; International Khiladi; Khiladi 420; Sangharsh; Jaanwar; Yeh Dillagi; Elaan; Patiala House; Aitraaz; Mujhse Dosti Karoge; Deewane Huye Paagal; Bewafaa; Blue; 8 x 10 Tasveer; Desi Boyz; Brothers; Gold; Cuttputlli",
  },
  {
    q: "Name a country that has won the FIFA World Cup",
    common: "Brazil; Argentina; France; Germany/West Germany",
    rare: "Italy; Spain; England",
    epic: "Uruguay",
  },
  {
    q: "Name a kind of Indian bread",
    common: "Roti/Chapati/Phulka; Naan; Paratha; Puri/Poori; Kulcha; Bhatura/Bhatoora; Pav/Pao",
    rare: "Thepla; Missi Roti; Rumali Roti; Tandoori Roti; Lachha Paratha; Appam; Bhakri; Makki Ki Roti; Bajra Roti; Jowar Roti; Sheermal; Bakarkhani/Baqarkhani; Luchi; Parotta/Kerala Parotta/Malabar Parotta; Akki Roti; Puran Poli; Khakhra; Litti; Baati/Bati; Garlic Naan; Butter Naan; Aloo Paratha; Gobi Paratha; Paneer Paratha; Methi Thepla; Amritsari Kulcha; Bedmi Puri; Ragi Roti/Ragi Mudde; Kuttu Ki Roti; Thalipeeth; Bun; Tawa Roti; Stuffed Paratha; Dal Puri; Radhaballavi",
    epic: "Taftan; Pathiri; Girda; Tchot/Kashmiri Roti; Koki; Jolada Rotti; Sannas; Pola; Dhebra; Rotla",
  },
  {
    q: "Name a hill station in India",
    common:
      "Shimla; Manali; Mussoorie; Darjeeling; Ooty/Udhagamandalam; Nainital; Munnar; Gangtok; Kasauli; Lonavala",
    rare: "Mount Abu; Mahabaleshwar; Kodaikanal; Coorg/Kodagu; Dalhousie; Dharamshala/Dharamsala; McLeod Ganj/McLeodganj; Shillong; Auli; Lansdowne; Kasol; Matheran; Panchgani; Yercaud; Ranikhet; Almora; Mukteshwar; Chail; Kufri; Gulmarg; Pahalgam; Sonmarg; Tawang; Wayanad; Chikmagalur/Chikkamagaluru; Khandala; Pachmarhi; Srinagar; Ladakh; Nandi Hills; Lavasa; Igatpuri; Bhimtal; Dhanaulti; Kanatal; Landour; Munsiyari; Palampur; Jibhi; Shoja; Chitkul; Sangla; Kheerganga; Tosh; Malana; Dirang; Bomdila; Aizawl; Kohima; Dzukou Valley; Mawlynnong; Sakleshpur; Agumbe; Kemmanagundi; Idukki; Thekkady; Valparai; Kolli Hills; Bhandardara; Amboli; Malshej Ghat; Toranmal; Chikhaldara; Mandu; Netarhat; Mainpat; Daringbadi",
    epic: "Coonoor; Kotagiri; Horsley Hills; Araku Valley/Araku; Saputara; Kalimpong; Kurseong; Mirik; Pelling; Lachung; Haflong; Chakrata; Binsar; Kausani; Chopta; Bir Billing/Bir; Khajjiar; Kalpa; Narkanda; Patnitop; Yelagiri; Ponmudi; Vagamon; Ziro; Cherrapunji/Sohra; Tirthan Valley/Tirthan; Spiti/Kaza; Leh",
  },
  {
    q: "Name a K-pop group",
    common: "BTS; Blackpink; EXO; Twice; Stray Kids; NewJeans; Seventeen",
    rare: "Big Bang/BIGBANG; Red Velvet; ATEEZ; ITZY; aespa; TXT/Tomorrow X Together; Enhypen; NCT; Le Sserafim; IVE; (G)I-DLE/GIDLE/I-DLE; Mamamoo; Monsta X; Got7; Super Junior; SHINee; Girls' Generation/SNSD; 2NE1; Babymonster; ILLIT; Zerobaseone/ZB1; Treasure; iKON; Riize; BoyNextDoor; NMIXX; Day6",
    epic: "TVXQ; Wonder Girls; Kara; Apink; Oh My Girl; Kep1er; fromis_9; WINNER; Astro; SF9; The Boyz; Kiss of Life; Highlight; Infinite; Teen Top; B.A.P; Block B; f(x); Sistar; 4Minute; T-ara; After School; Dreamcatcher; Loona; Everglow; Weki Meki; Cravity; P1Harmony; Xdinary Heroes; Meovv; KATSEYE",
  },
  // ---------- Day 6 ----------
  {
    q: "Name a Hrithik Roshan movie",
    common:
      "Kaho Naa... Pyaar Hai/Kaho Naa Pyaar Hai/KNPH; Krrish/Krish; Koi... Mil Gaya/Koi Mil Gaya; Dhoom 2; War; Zindagi Na Milegi Dobara/ZNMD; Super 30; Bang Bang; Fighter; Jodhaa Akbar/Jodha Akbar; Agneepath; Kabhi Khushi Kabhie Gham/K3G",
    rare: "Krrish 3; Guzaarish; Kites; Mohenjo Daro; Kaabil; Vikram Vedha; Lakshya; Main Prem Ki Diwani Hoon; Mujhse Dosti Karoge; Fiza; Mission Kashmir; Yaadein; Na Tum Jaano Na Hum; Aap Mujhe Achche Lagne Lage; War 2",
    epic: "Bhagwan Dada; Aap Ke Deewane",
  },
  {
    q: "Name an Indian Olympic medallist",
    common:
      "Neeraj Chopra/Neeraj; PV Sindhu/Sindhu; Mary Kom; Saina Nehwal/Saina; Abhinav Bindra/Bindra; Sakshi Malik; Mirabai Chanu; Manu Bhaker",
    rare: "Bajrang Punia/Bajrang; Ravi Dahiya/Ravi Kumar Dahiya; Lovlina Borgohain/Lovlina; Sushil Kumar; Yogeshwar Dutt; Vijender Singh/Vijender; Rajyavardhan Singh Rathore/Rajyavardhan Rathore; Gagan Narang; Vijay Kumar; Leander Paes; Karnam Malleswari; Aman Sehrawat; Swapnil Kusale; Sarabjot Singh; PR Sreejesh/Sreejesh; Harmanpreet Singh",
    epic: "KD Jadhav/Khashaba Dadasaheb Jadhav; Norman Pritchard; Dhyan Chand; Balbir Singh Sr/Balbir Singh; Leslie Claudius; Manpreet Singh; Vasudevan Baskaran; Udham Singh; Ajit Pal Singh; Zafar Iqbal; Mohammed Shahid; Bir Bahadur Chettri; Gurbux Singh; Prithipal Singh; Shankar Laxman; Hardik Singh; Mandeep Singh; Lalit Upadhyay; Simranjeet Singh; Rupinder Pal Singh; Amit Rohidas; Varun Kumar; Gurjant Singh; Dilpreet Singh; Vivek Sagar Prasad; Jarmanpreet Singh; Sukhjeet Singh; Krishan Pathak; Sumit Walmiki; Shamsher Singh; Raj Kumar Pal; Nilakanta Sharma; Surender Kumar; Birendra Lakra; Kishan Lal; KD Singh Babu; Roop Singh; Jaipal Singh",
  },
  {
    q: "Name something you'd put in chai",
    common:
      "Ginger/Adrak; Cardamom/Elaichi/Ilaichi; Sugar/Cheeni/Shakkar; Milk/Doodh; Tea Leaves/Chai Patti/Tea/Patti; Tulsi/Holy Basil",
    rare: "Chai Masala/Masala; Cinnamon/Dalchini; Clove/Laung/Cloves; Black Pepper/Kali Mirch/Pepper; Saffron/Kesar; Jaggery/Gud/Gur; Honey; Lemongrass; Mint/Pudina; Fennel/Saunf; Nutmeg/Jaiphal; Star Anise; Biscuit/Biscuits; Rusk; Tea Bag; Water; Lemon; Ice; Cream; Brown Sugar; Stevia/Sugar Free; Oat Milk; Almond Milk; Soy Milk; Turmeric/Haldi; Hari Patti",
    epic: "Salt; Butter; Rose; Ajwain; Mulethi/Licorice; Almonds/Badam; Pistachio; Condensed Milk; Bay Leaf/Tej Patta; Black Salt; Chocolate",
  },
  {
    q: "Name a river in India",
    common:
      "Ganga/Ganges; Yamuna/Jamuna; Brahmaputra; Godavari; Narmada; Krishna; Kaveri/Cauvery; Indus/Sindhu",
    rare: "Sutlej/Satluj; Beas; Ravi; Chenab; Jhelum; Tapi/Tapti; Mahanadi; Saraswati; Son; Chambal; Gomti; Ghaghara/Ghaghra; Kosi; Gandak; Teesta; Hooghly/Hugli; Mahi; Sabarmati; Tungabhadra; Periyar; Betwa; Alaknanda; Bhagirathi; Mandovi; Zuari; Damodar; Kshipra/Shipra; Hindon; Kali; Sarayu; Falgu/Phalgu; Sharda; Kabini; Bhavani; Thamirabarani/Tamirabarani; Musi; Mithi; Ulhas; Tawa; Sindh; Pench; Penganga; Wardha; Hemavati; Kali Sindh; Burhi Gandak; Rapti; Dhauliganga; Kangsabati; Ajay; Mayurakshi; Baitarani; Brahmani; Rushikulya; Vamsadhara; Nagavali; Manjira; Malaprabha; Ghataprabha; Kalinadi; Mahadayi/Mhadei; Chaliyar; Noyyal; Amaravathi; Palar; Ponnaiyar; Cooum; Adyar",
    epic: "Subarnarekha; Pennar/Penna; Vaigai; Bharathapuzha; Pamba; Netravati; Sharavati; Barak; Manas; Subansiri; Lohit; Dibang; Siang; Zanskar; Shyok; Nubra; Pindar; Mandakini; Ken; Tons; Ramganga; Rupnarayan; Mahananda; Luni; Ghaggar; Banas; Wainganga; Pranhita; Indravati; Bhima",
  },
  {
    q: "Name an Indian YouTuber",
    common:
      "CarryMinati/Carry Minati/Ajey Nagar; Bhuvan Bam/BB Ki Vines/Bhuvan; Ashish Chanchlani; Technical Guruji/Gaurav Chaudhary; Dhruv Rathee; Triggered Insaan/Nischay Malhan; Elvish Yadav; Samay Raina; Tanmay Bhat",
    rare: "Harsh Beniwal; Amit Bhadana; Round2Hell/R2H; Total Gaming/Ajjubhai; Techno Gamerz/Ujjwal; BeerBiceps/Ranveer Allahbadia; Sandeep Maheshwari; Zakir Khan; Prajakta Koli/MostlySane; Kusha Kapila; Flying Beast/Gaurav Taneja; Sourav Joshi/Sourav Joshi Vlogs; Fukra Insaan/Abhishek Malhan; Mumbiker Nikhil; Slayy Point; Khan Sir; Physics Wallah/Alakh Pandey; Mythpat; Live Insaan; Thugesh; Lakshay Chaudhary; Ankur Warikoo; Raj Shamani; Kunal Kamra; Ranveer Brar; Puneet Superstar; Uk07 Rider/Anurag Dobhal; Abhi and Niyu; Fit Tuber; Shwetabh Gangwar; Nitish Rajput; Akash Banerjee/The Deshbhakt; Aman Dhattarwal; Harsh Gujral; Anubhav Singh Bassi/Bassi; Rajat Dalal; Maxtern; Manoj Dey; Mortal/Naman Mathur; Scout/Tanmay Singh; Payal Gaming; Sahil Khanna; Shivam Malik; Jay Kishore; Crazy XYZ/Amit Sharma; MR Indian Hacker/Dilraj Singh; Manoj Saru; Gaurav Kapoor; Rohan Joshi; Rahul Subramanian; Aakash Gupta; Abhishek Upmanyu/Upmanyu",
    epic: "Kabita's Kitchen; Nisha Madhulika; Shirley Setia; Jordindian; The Viral Fever/TVF; FilterCopy; Dice Media; Be YouNick/Nikunj Lotia; Sejal Kumar; Komal Pandey; Dolly Singh; Kenny Sebastian; Biswa Kalyan Rath/Biswa; Kanan Gill; Abish Mathew; Mallika Dua; Jaby Koay; Chetna Pande; Arun Maini/Mrwhosetheboss; Desi Gamers; Gyan Gaming; Two Side Gamers; Saiman Says; Rebel Kid/Apoorva Makhija; Ankush Bahuguna; Ayushi Jain; Diipa Khosla; Masoom Minawala",
  },
  // ---------- Day 7 ----------
  {
    q: "Name a Deepika Padukone movie",
    common:
      "Om Shanti Om/OSO; Chennai Express; Padmaavat/Padmavat; Bajirao Mastani; Yeh Jawaani Hai Deewani/YJHD; Pathaan/Pathan; Jawan; Piku; Cocktail; Fighter; Goliyon Ki Raasleela Ram-Leela/Ram-Leela/Ram Leela",
    rare: "Love Aaj Kal; Happy New Year; Tamasha; Chhapaak; 83; Gehraiyaan; Bachna Ae Haseeno; Housefull; Race 2; Kalki 2898 AD/Kalki; Singham Again; xXx: Return of Xander Cage/xXx; Break Ke Baad; Lafangey Parindey; Desi Boyz; Finding Fanny",
    epic: "Aishwarya; Karthik Calling Karthik; Chandni Chowk to China; Khelein Hum Jee Jaan Sey; Aarakshan",
  },
  {
    q: "Name a tennis Grand Slam champion (singles or doubles)",
    common:
      "Roger Federer/Federer; Rafael Nadal/Nadal/Rafa; Novak Djokovic/Djokovic; Serena Williams/Serena; Sania Mirza/Sania; Carlos Alcaraz/Alcaraz; Andy Murray/Murray; Maria Sharapova/Sharapova",
    rare: "Jannik Sinner/Sinner; Venus Williams/Venus; Leander Paes/Paes; Mahesh Bhupathi/Bhupathi; Rohan Bopanna/Bopanna; Pete Sampras/Sampras; Andre Agassi/Agassi; Iga Swiatek/Swiatek; Naomi Osaka/Osaka; Steffi Graf/Graf; Martina Navratilova/Navratilova; Martina Hingis/Hingis; Aryna Sabalenka/Sabalenka; Coco Gauff/Gauff; Daniil Medvedev/Medvedev; Stan Wawrinka/Wawrinka; Juan Martin del Potro/Del Potro; Dominic Thiem/Thiem; Marin Cilic/Cilic; Kim Clijsters/Clijsters; Justine Henin/Henin; Ashleigh Barty/Ash Barty/Barty; Simona Halep/Halep; Petra Kvitova/Kvitova; Caroline Wozniacki/Wozniacki; Elena Rybakina/Rybakina; Emma Raducanu/Raducanu; Bjorn Borg/Borg; John McEnroe/McEnroe; Boris Becker/Becker; Lleyton Hewitt/Hewitt; Andy Roddick/Roddick; Marat Safin/Safin",
    epic: "Rod Laver/Laver; Ivan Lendl/Lendl; Mats Wilander/Wilander; Stefan Edberg/Edberg; Jimmy Connors/Connors; Chris Evert/Evert; Billie Jean King; Monica Seles/Seles; Arantxa Sanchez Vicario; Gustavo Kuerten/Kuerten; Carlos Moya/Moya; Yevgeny Kafelnikov/Kafelnikov; Goran Ivanisevic/Ivanisevic; Patrick Rafter/Rafter; Jennifer Capriati/Capriati; Amelie Mauresmo/Mauresmo; Li Na; Francesca Schiavone/Schiavone; Victoria Azarenka/Azarenka; Garbine Muguruza/Muguruza; Angelique Kerber/Kerber; Sloane Stephens; Bianca Andreescu/Andreescu; Barbora Krejcikova/Krejcikova; Marketa Vondrousova/Vondrousova; Jelena Ostapenko/Ostapenko; Madison Keys; Gaston Gaudio/Gaudio; Juan Carlos Ferrero/Ferrero; Ken Rosewall/Rosewall; Roy Emerson/Emerson",
  },
  {
    q: "Name a vegetable",
    common:
      "Potato/Aloo/Alu; Tomato/Tamatar; Onion/Pyaaz/Pyaz/Kanda; Spinach/Palak; Cauliflower/Gobi/Phool Gobi; Cabbage/Patta Gobi/Band Gobi/Bandh Gobi; Carrot/Gajar; Peas/Matar/Green Peas; Brinjal/Baingan/Eggplant/Aubergine; Okra/Bhindi/Lady Finger/Ladyfinger; Cucumber/Kheera/Kakdi",
    rare: "Capsicum/Bell Pepper/Shimla Mirch; Radish/Mooli; Beetroot/Beet/Chukandar; Pumpkin/Kaddu; Bottle Gourd/Lauki/Doodhi/Ghiya/Dudhi; Bitter Gourd/Karela; Broccoli; Mushroom/Mushrooms; Corn/Sweet Corn/Bhutta/Makka; Garlic/Lahsun; Ginger/Adrak; Beans/French Beans; Sweet Potato/Shakarkandi; Turnip/Shalgam; Lettuce; Zucchini/Courgette; Green Chilli/Chilli/Mirchi/Hari Mirch; Methi/Fenugreek; Ridge Gourd/Turai/Tori; Drumstick/Moringa/Sahjan; Raw Banana/Plantain/Kachha Kela; Spring Onion/Hara Pyaz; Coriander/Dhaniya/Dhania/Cilantro; Celery; Asparagus; Kale; Jackfruit/Kathal; Soybean; Green Beans; Broad Beans/Sem; Sprouts; Bamboo Shoot; Raw Mango; Curry Leaves; Red Cabbage; Cherry Tomato; Baby Corn; Arugula; Shallot; Gongura/Sorrel; Cowpea/Lobia; Moringa Leaves; Mint/Pudina; Lemon; Coriander Leaves; Avocado; Edamame; Olive",
    epic: "Colocasia/Arbi/Taro; Yam/Suran/Jimikand; Lotus Stem/Kamal Kakdi/Nadru/Bhein; Tinda/Round Gourd/Apple Gourd; Parwal/Pointed Gourd/Parval; Kundru/Tindora/Ivy Gourd/Tondli; Kantola/Spiny Gourd/Kakrol; Cluster Beans/Gawar/Guar; Snake Gourd/Chichinda; Ash Gourd; Artichoke; Brussels Sprouts; Leek; Fennel; Bok Choy/Pak Choi; Kohlrabi/Ganth Gobi/Knol Khol; Mustard Greens/Sarson/Sarson Ka Saag; Bathua; Amaranth/Chaulai; Water Chestnut/Singhara; Raw Papaya; Banana Flower",
  },
  {
    q: "Name a monument in India",
    common:
      "Taj Mahal; Qutub Minar/Qutb Minar; Red Fort/Lal Qila; India Gate; Gateway of India; Hawa Mahal; Charminar; Golden Temple/Harmandir Sahib; Lotus Temple",
    rare: "Victoria Memorial; Humayun's Tomb; Statue of Unity; Konark Sun Temple/Konark; Ajanta Caves/Ajanta; Ellora Caves/Ellora; Fatehpur Sikri; Amber Fort/Amer Fort/Amer; Mysore Palace; Sanchi Stupa/Sanchi; Khajuraho; Meenakshi Temple/Meenakshi Amman Temple; Jantar Mantar; Agra Fort; Mehrangarh Fort/Mehrangarh; Jaisalmer Fort/Sonar Qila; City Palace; Gol Gumbaz; Hampi; Akshardham; Rashtrapati Bhavan; Howrah Bridge; Chittorgarh Fort/Chittorgarh; Brihadeeswarar Temple/Brihadeshwara Temple; Elephanta Caves/Elephanta; Ram Mandir; Kashi Vishwanath Temple/Kashi Vishwanath; Somnath Temple/Somnath; Tirupati/Tirumala/Tirupati Balaji; Vaishno Devi; Jagannath Temple/Puri Jagannath; Padmanabhaswamy Temple; Ajmer Sharif/Ajmer Sharif Dargah; Haji Ali/Haji Ali Dargah; Siddhivinayak Temple/Siddhivinayak; Bandra-Worli Sea Link/Sea Link; Chhatrapati Shivaji Terminus/CST/VT/Victoria Terminus; Taj Hotel/Taj Mahal Palace Hotel; Vivekananda Rock Memorial; Thiruvalluvar Statue; Shaniwar Wada; Raigad Fort; Daulatabad Fort; Vidhana Soudha; Parliament/Sansad Bhavan; Raj Ghat; Sabarmati Ashram; Jallianwala Bagh; Wagah Border; Nalanda; Sarnath/Dhamekh Stupa; Kailasa Temple; Badami Caves; Pattadakal; Belur; Halebidu; Virupaksha Temple; Ramappa Temple; Thousand Pillar Temple; Statue of Equality; Kedarnath Temple/Kedarnath; Badrinath Temple/Badrinath; Amarnath; Rameswaram Temple/Ramanathaswamy Temple; Sri Harmandir Sahib; Dakshineswar Kali Temple/Dakshineswar; Kalighat; Belur Math; Prem Mandir; Banke Bihari Temple; Iskcon Temple; Bahai Temple; Dal Lake; Marine Drive; Juhu Beach; Chowmahalla Palace; Falaknuma Palace; Lalbagh; Tipu Sultan's Palace; Srirangapatna; Kanyakumari; Mattancherry Palace; Fort Kochi; Basilica of Bom Jesus/Bom Jesus; Se Cathedral; Aguada Fort; Chapora Fort; Hill Palace; Nahargarh Fort; Jaigarh Fort; Albert Hall; Lake Palace; Junagarh Fort; Bhangarh Fort; Rani Mahal; Jhansi Fort; Lucknow Residency; Allahabad Fort; Kumbh; Bhimbetka; Mandu",
    epic: "Rani ki Vav; Bibi Ka Maqbara; Itmad-ud-Daulah/Baby Taj; Buland Darwaza; Safdarjung's Tomb/Safdarjung Tomb; Jama Masjid; Sher Shah Suri's Tomb; Mahabodhi Temple; Shore Temple; Mahabalipuram/Mamallapuram; Kumbhalgarh Fort/Kumbhalgarh; Golconda Fort/Golconda; Bara Imambara; Rumi Darwaza; Birla Mandir/Lakshmi Narayan Temple; Modhera Sun Temple/Modhera; Chand Baori; Gwalior Fort; Orchha; Rock Garden; Dilwara Temples; Jal Mahal; Umaid Bhawan Palace; Laxmi Vilas Palace; Bekal Fort; Cellular Jail; Kangla Fort; Tawang Monastery; Hemis Monastery; Thiksey Monastery",
  },
  {
    q: "Name a Bollywood singer",
    common:
      "Arijit Singh/Arijit; Shreya Ghoshal; Lata Mangeshkar; Kishore Kumar; Sonu Nigam; Neha Kakkar; Atif Aslam; KK; Kumar Sanu; Udit Narayan; Badshah; Yo Yo Honey Singh/Honey Singh; Jubin Nautiyal; Darshan Raval; Asha Bhosle; Mohammed Rafi/Rafi",
    rare: "Sunidhi Chauhan; Shaan; Alka Yagnik; Armaan Malik; Vishal Mishra; Mohit Chauhan; Sukhwinder Singh; Shankar Mahadevan; Kailash Kher; Shilpa Rao; Neeti Mohan; Palak Muchhal; Javed Ali; Rahat Fateh Ali Khan; Mika Singh; Benny Dayal; Sachet Tandon; Tulsi Kumar; Dhvani Bhanushali; Amit Trivedi; Vishal Dadlani; Papon; Ankit Tiwari; B Praak; Guru Randhawa; Diljit Dosanjh; Jonita Gandhi; Lucky Ali; Mukesh; Manna Dey; Hariharan; Kavita Krishnamurthy; Anuradha Paudwal; Sadhana Sargam; Abhijeet Bhattacharya/Abhijeet; Asees Kaur; Raghav Chaitanya; Nikhita Gandhi; Monali Thakur; AP Dhillon; King; Prateek Kuhad; Anuv Jain; Divine; Raftaar; Emiway Bantai; MC Stan; Karan Aujla; Shubh; Darshan; Harrdy Sandhu; Jasleen Royal; Aastha Gill; Kanika Kapoor; Sunanda Sharma; Payal Dev; Stebin Ben; Akhil Sachdeva; Yasser Desai; Arko; Mithoon; Neha Bhasin; Amaal Mallik; Salim Merchant; Shekhar Ravjiani; Vishal Bhardwaj; Pritam; Himesh Reshammiya/Himesh; Anu Malik; Adnan Sami; Falguni Pathak; Daler Mehndi; Gurdas Maan; Hans Raj Hans; Euphoria; Indian Ocean; Lisa Mishra",
    epic: "Suresh Wadkar; Hemant Kumar; Talat Mahmood; Geeta Dutt; Shamshad Begum; Pankaj Udhas; Jagjit Singh; Usha Uthup; Bappi Lahiri; Kunal Ganjawala; Sonu Kakkar; Tony Kakkar; Akriti Kakar; Harshdeep Kaur; Rekha Bhardwaj; Kavita Seth; Shalmali Kholgade; Antara Mitra; Sona Mohapatra; Usha Mangeshkar; Mahendra Kapoor; KJ Yesudas/Yesudas; SP Balasubrahmanyam/SPB; Altaf Raja; Babul Supriyo; Vinod Rathod; Roop Kumar Rathod; Sukhwinder; KS Chithra/Chithra; Vani Jairam; Bhupen Hazarika; Pankaj Mullick; Kundan Lal Saigal/KL Saigal; Noor Jehan; Suraiya; Kamal Khan; Shabab Sabri; Nakash Aziz; Dev Negi; Mame Khan; Javed Bashir; Lagnajita Chakraborty; Zaeden; Faheem Abdullah; Talwiinder; Hanumankind",
  },
  // ---------- Day 8 ----------
  {
    q: "Name a Ranveer Singh movie",
    common:
      "Band Baaja Baaraat; Goliyon Ki Raasleela Ram-Leela/Ram-Leela/Ram Leela; Bajirao Mastani; Padmaavat/Padmavat; Gully Boy; Simmba; 83; Rocky Aur Rani Kii Prem Kahaani/Rocky Aur Rani; Dil Dhadakne Do; Lootera",
    rare: "Gunday; Ladies vs Ricky Bahl; Befikre; Kill Dil; Jayeshbhai Jordaar; Cirkus; Singham Again; Dhurandhar",
    epic: "Finding Fanny; Sooryavanshi",
  },
  {
    q: "Name a Formula 1 driver (past or present)",
    common:
      "Lewis Hamilton/Hamilton; Max Verstappen/Verstappen; Michael Schumacher/Schumacher; Charles Leclerc/Leclerc; Fernando Alonso/Alonso; Sebastian Vettel/Vettel; Ayrton Senna/Senna; Lando Norris/Norris",
    rare: "Carlos Sainz/Sainz; Sergio Perez/Checo/Perez; George Russell/Russell; Oscar Piastri/Piastri; Kimi Raikkonen/Raikkonen; Daniel Ricciardo/Ricciardo; Valtteri Bottas/Bottas; Nico Rosberg/Rosberg; Jenson Button/Button; Narain Karthikeyan; Karun Chandhok; Pierre Gasly/Gasly; Esteban Ocon/Ocon; Lance Stroll/Stroll; Alex Albon/Albon; Yuki Tsunoda/Tsunoda; Kevin Magnussen/Magnussen; Nico Hulkenberg/Hulkenberg; Kimi Antonelli/Antonelli; Oliver Bearman/Bearman; Alain Prost/Prost; Niki Lauda/Lauda; Mika Hakkinen/Hakkinen; Felipe Massa/Massa; Mark Webber/Webber; Liam Lawson/Lawson; Isack Hadjar/Hadjar; Gabriel Bortoleto/Bortoleto; Franco Colapinto/Colapinto; Zhou Guanyu",
    epic: "Jim Clark; Jackie Stewart; Juan Manuel Fangio/Fangio; Nigel Mansell/Mansell; Nelson Piquet/Piquet; Damon Hill; Jacques Villeneuve; Gilles Villeneuve; Graham Hill; Stirling Moss; Jochen Rindt; Emerson Fittipaldi/Fittipaldi; Rubens Barrichello/Barrichello; David Coulthard/Coulthard; Ralf Schumacher; Mick Schumacher; Juan Pablo Montoya/Montoya; Giancarlo Fisichella/Fisichella; Jarno Trulli/Trulli; Robert Kubica/Kubica; Romain Grosjean/Grosjean; Kamui Kobayashi; Daniil Kvyat/Kvyat; Pastor Maldonado; Logan Sargeant; Nyck de Vries; Jack Doohan",
  },
  {
    q: "Name a rice dish",
    common:
      "Biryani; Pulao/Pulav/Pilaf; Khichdi/Khichri; Jeera Rice; Fried Rice; Curd Rice/Dahi Chawal/Thayir Sadam; Lemon Rice",
    rare: "Hyderabadi Biryani; Lucknowi Biryani/Awadhi Biryani; Kolkata Biryani; Chicken Biryani; Mutton Biryani; Veg Biryani; Dum Biryani; Tamarind Rice/Puliyogare/Pulihora; Bisi Bele Bath; Pongal/Ven Pongal; Tehri/Tahiri; Kheer; Rajma Chawal; Chole Chawal; Dal Chawal; Kadhi Chawal; Coconut Rice; Tomato Rice; Schezwan Fried Rice; Masala Bhat; Ghee Rice; Paella; Risotto; Sushi; Egg Fried Rice; Chicken Fried Rice; Egg Biryani; Prawn Biryani; Fish Biryani; Moradabadi Biryani; Donne Biryani; Zarda/Meethe Chawal/Sweet Rice; Shahi Pulao; Mutton Pulao; Chicken Pulao; Dal Khichdi; Masala Khichdi; Phirni; Payasam; Mishti Pulao; Tawa Pulao; Onigiri; Congee; Burrito Bowl; Rice Bowl; Poha; Sambar Rice; Rasam Rice; Pakhala; Jadoh; Bamboo Rice; Keema Pulao; Hyderabadi Dum Biryani; Biryani Rice; Steamed Rice/Plain Rice/White Rice; Brown Rice; Pineapple Fried Rice; Mexican Rice; Spanish Rice; Kimchi Fried Rice; Thai Fried Rice; Nasi Lemak; Hainanese Chicken Rice; Gimbap",
    epic: "Thalassery Biryani; Ambur Biryani; Dindigul Biryani; Malabar Biryani; Sindhi Biryani; Bohri Biryani; Kacchi Biryani; Yakhni Pulao; Kashmiri Pulao; Navratan Pulao; Matar Pulao; Bagara Rice; Vangi Bath; Chitranna; Panta Bhat; Jambalaya; Bibimbap; Nasi Goreng; Arancini; Rice Pudding; Mandi; Kabsa; Sakkarai Pongal",
  },
  {
    q: "Name a US state",
    common:
      "California; Texas; New York; Florida; Washington; Hawaii; Nevada; Illinois; New Jersey",
    rare: "Arizona; Massachusetts; Georgia; Colorado; Ohio; Michigan; Pennsylvania; Virginia; North Carolina; Oregon; Alaska; Utah; Tennessee; Louisiana; Minnesota; Wisconsin; Indiana; Missouri; Maryland; Connecticut",
    epic: "Alabama; Arkansas; Delaware; Idaho; Iowa; Kansas; Kentucky; Maine; Mississippi; Montana; Nebraska; New Hampshire; New Mexico; North Dakota; Oklahoma; Rhode Island; South Carolina; South Dakota; Vermont; West Virginia; Wyoming",
  },
  {
    q: "Name a cartoon character",
    common:
      "Doraemon; Shinchan/Shin Chan/Shin-chan; Tom; Jerry; Mickey Mouse/Mickey; Chhota Bheem/Chota Bheem/Bheem; Pikachu; SpongeBob/SpongeBob SquarePants; Motu; Patlu",
    rare: "Nobita; Donald Duck/Donald; Goofy; Bugs Bunny; Popeye; Scooby-Doo/Scooby; Ben 10/Ben Tennyson; Oggy; Ash Ketchum/Ash; Naruto; Goku; Peppa Pig/Peppa; Dora/Dora the Explorer; Noddy; Tweety; Winnie the Pooh/Pooh; Shizuka; Gian; Suneo; Ninja Hattori/Hattori; Johnny Bravo; Dexter; Pink Panther; Mowgli; Baloo; Simba; Bart Simpson/Bart; Homer Simpson/Homer; Garfield; Snoopy; Richie Rich; Courage/Courage the Cowardly Dog; Phineas; Ferb; Perry the Platypus/Perry; Daffy Duck; Road Runner; Wile E. Coyote; Taz/Tasmanian Devil; Kick Buttowski; Little Krishna; Motu Patlu; Pokemon; Patrick Star/Patrick; Little Singham; Gattu Battu; Shiva; Pakdam Pakdai; Sylvester; Charlie Brown; Fred Flintstone; Casper; Shrek; Minions/Minion; Elsa; Olaf; Nemo; Bob the Builder; Thomas the Tank Engine/Thomas; Bagheera; Sher Khan/Shere Khan; Tenali Raman; Akbar Birbal; Chacha Chaudhary; Sabu; Billoo; Pinky; Suppandi; Tantri the Mantri; Bahadur; Nagraj; Doga; Super Commando Dhruva/Dhruva; Hanuman; Bal Ganesh; Krishna; Arjun; Kung Fu Panda/Po; Rick; Morty; Gumball; Finn; Jake; Mojo Jojo; Doremon",
    epic: "Hagemaru; Perman; Kiteretsu; Mighty Raju; Roll No 21/Kris; Pinky and the Brain; Swat Kats; Captain Planet; He-Man; Scrooge McDuck/Scrooge; Darkwing Duck; Chip and Dale; Woody Woodpecker; Ed Edd n Eddy; Cow and Chicken; Samurai Jack; Aang/Avatar Aang; Powerpuff Girls; Mr. Bean",
  },
  // ---------- Day 9 ----------
  {
    q: "Name an Aamir Khan movie",
    common:
      "3 Idiots/Three Idiots; Dangal; PK; Lagaan; Taare Zameen Par/TZP; Dil Chahta Hai/DCH; Ghajini; Rang De Basanti/RDB; Dhoom 3; Secret Superstar; Laal Singh Chaddha",
    rare: "Andaz Apna Apna; Sarfarosh; Raja Hindustani; Ghulam; Qayamat Se Qayamat Tak/QSQT; Jo Jeeta Wohi Sikandar/JJWS; Fanaa; Talaash; Rangeela; Dil; Hum Hain Rahi Pyar Ke; Mela; Thugs of Hindostan; Mangal Pandey/Mangal Pandey: The Rising; Sitaare Zameen Par",
    epic: "Ishq; Mann; Earth/1947 Earth; Akele Hum Akele Tum; Baazi; Dil Hai Ki Manta Nahin; Holi; Raakh; Love Love Love; Tum Mere Ho; Afsana Pyar Ka; Deewana Mujhsa Nahin; Jawani Zindabad; Parampara; Isi Ka Naam Zindagi; Daulat Ki Jung; Aatank Hi Aatank",
  },
  {
    q: "Name an Indian brand",
    common:
      "Tata; Reliance/Jio; Amul; Infosys; Mahindra; Parle/Parle-G; Haldiram's/Haldirams; Britannia; Maruti Suzuki/Maruti; Airtel; Zomato; Swiggy; Paytm; Flipkart; Bajaj; Hero; Patanjali; Dabur",
    rare: "Wipro; HCL; Godrej; Asian Paints; Titan; Tanishq; Fabindia; boAt/Boat; Nykaa; Ola; Zerodha; PhonePe; Royal Enfield; TVS; Bisleri; Lakme; Himalaya; ITC; Raymond; Biba; Lenskart; MRF; Havells; Mother Dairy; Thums Up; Frooti; Paper Boat; MDH; Everest; Tata Tea; Taj Hotels/Taj; IndiGo/Indigo; Air India; Byju's/Byjus; Unacademy; Meesho; Myntra; CRED; Zepto; Blinkit; Urban Company; MakeMyTrip; OYO; Naukri; Maggi; Bata; Aashirvaad; Nandini; Limca; Bournvita; Horlicks; Catch; Red Label; Taj Mahal Tea; Kurkure; Bingo; Hide & Seek; Monaco; Good Day; Bourbon; Mysore Sandal; Cinthol; Medimix; Mamaearth; Sugar Cosmetics; Allen Solly; Peter England; Van Heusen; Westside; Zudio; Campus; Sparx; Wildcraft; Ching's Secret; MTR; Kissan; Haldiram; Ather; Ola Electric; Tata Motors; Godrej Interio; Pigeon; Bajaj Electricals; Usha; Voltas; Blue Star; Micromax; Lava; Ujala; Rin; Wheel",
    epic: "Campa Cola/Campa; Rasna; Rooh Afza/Hamdard; Fevicol/Pidilite; Boroline; Parachute; Marico; Emami; Hawkins; Prestige; Atlas; Liberty; Relaxo; Woodland; Mysore Sandal Soap; Amrutanjan; Nirma; Ghadi; Wagh Bakri; Society Tea; Lijjat/Lijjat Papad; Bikaji; Balaji; Forest Essentials; Sabyasachi; Manyavar; Bombay Dyeing; Vicco",
  },
  {
    q: "Name a South Indian dish",
    common:
      "Dosa; Masala Dosa; Idli; Medu Vada/Vada; Sambar; Uttapam/Uthappam; Upma; Rasam; Pongal; Appam",
    rare: "Rava Dosa; Mysore Masala Dosa; Pesarattu; Puttu; Idiyappam/String Hoppers; Bisi Bele Bath; Curd Rice; Lemon Rice; Avial/Aviyal; Kootu; Poriyal; Thoran; Chettinad Chicken; Kerala Parotta/Parotta/Malabar Parotta; Neer Dosa; Set Dosa; Paniyaram/Kuzhi Paniyaram/Appe; Payasam; Mysore Pak; Rava Kesari/Kesari; Gongura Pachadi/Gongura; Hyderabadi Biryani; Chicken 65; Fish Moilee/Moilee; Kothu Parotta; Ragi Mudde; Akki Roti; Adai; Pulihora/Puliyogare/Tamarind Rice; Bonda; Mirchi Bajji; Filter Coffee; Coconut Chutney/Chutney; Masala Vada; Chicken Ghee Roast; Appam and Stew/Stew; Kerala Fish Curry/Meen Curry; Prawn Gassi; Sakkarai Pongal; Ven Pongal; Coconut Rice; Tomato Rice; Sambar Rice; Puri Masala; Idli Sambar; Podi Idli; Mini Idli; Gunpowder/Podi; Khara Bath/Kara Bath; Kesari Bath; Chow Chow Bath; Mutton Sukka; Chicken Chettinad; Banana Chips; Murukku; Dal Vada; Onion Uttapam; Paper Dosa; Cheese Dosa; Paneer Dosa; Egg Dosa; Kal Dosa; Mangalore Buns; Goli Baje; Neer Dosa and Chicken; Biryani; Chicken Biryani; Dindigul Biryani; Ambur Biryani; Malabar Biryani; Parotta and Salna/Salna; Beef Fry; Kappa/Tapioca; Kappa and Meen Curry; Puttu and Kadala; Pazham Pori/Banana Fritters; Sundal; Vadai; Thayir Sadam; Mysore Bonda; Gobi 65; Chilli Parotta; Andhra Meals; Gongura Mutton; Pesarattu Upma; Ragi Malt; Kozhi Curry; Mutton Chukka",
    epic: "Kadala Curry; Erissery; Olan; Kalan; Pachadi; Mor Kuzhambu; Vatha Kuzhambu; Pulissery; Unniyappam; Ela Ada; Kozhukattai; Pathiri; Pootharekulu; Ragi Dosa; Benne Dosa; Ghee Roast Dosa/Ghee Roast; Mangalorean Fish Curry; Kori Rotti; Pandi Curry; Karimeen Pollichathu/Karimeen; Semiya/Sevai; Thalassery Biryani",
  },
  {
    q: "Name an ocean or a sea",
    common:
      "Pacific Ocean/Pacific; Atlantic Ocean/Atlantic; Indian Ocean; Arctic Ocean/Arctic; Arabian Sea; Bay of Bengal; Mediterranean Sea/Mediterranean; Dead Sea; Red Sea",
    rare: "Southern Ocean/Antarctic Ocean; Black Sea; Caspian Sea; Caribbean Sea/Caribbean; South China Sea; North Sea; Baltic Sea; Andaman Sea; Persian Gulf/Arabian Gulf; Gulf of Mexico; Aral Sea; Laccadive Sea/Lakshadweep Sea; Yellow Sea; Sea of Japan; Bering Sea; Adriatic Sea; Aegean Sea",
    epic: "Tasman Sea; Coral Sea; Arafura Sea; Timor Sea; Java Sea; Celebes Sea; Sulu Sea; Philippine Sea; East China Sea; Sargasso Sea; Labrador Sea; Barents Sea; Kara Sea; Laptev Sea; Weddell Sea; Ross Sea; Ionian Sea; Tyrrhenian Sea; Ligurian Sea; Sea of Marmara; Sea of Azov; Irish Sea; Norwegian Sea; Beaufort Sea; Sea of Okhotsk; Gulf of Aden; Gulf of Oman; Gulf of Mannar; Gulf of Khambhat; Gulf of Kutch",
  },
  {
    q: "Name an Indian actress",
    common:
      "Deepika Padukone/Deepika; Alia Bhatt/Alia; Priyanka Chopra/Priyanka; Katrina Kaif/Katrina; Kareena Kapoor/Kareena; Shraddha Kapoor/Shraddha; Anushka Sharma/Anushka; Madhuri Dixit/Madhuri; Aishwarya Rai/Aishwarya; Kiara Advani/Kiara; Kriti Sanon/Kriti; Janhvi Kapoor/Janhvi; Sara Ali Khan; Kajol; Rani Mukerji/Rani Mukherjee/Rani",
    rare: "Vidya Balan; Taapsee Pannu/Taapsee; Kangana Ranaut/Kangana; Sonam Kapoor/Sonam; Jacqueline Fernandez/Jacqueline; Disha Patani/Disha; Ananya Panday/Ananya; Bhumi Pednekar/Bhumi; Tabu; Sridevi; Rekha; Hema Malini; Juhi Chawla; Karisma Kapoor/Karishma Kapoor; Preity Zinta/Preity; Sushmita Sen; Raveena Tandon; Shilpa Shetty; Parineeti Chopra/Parineeti; Yami Gautam; Rakul Preet Singh/Rakul; Rashmika Mandanna/Rashmika; Triptii Dimri/Tripti Dimri; Sonakshi Sinha/Sonakshi; Nora Fatehi/Nora; Shehnaaz Gill; Mrunal Thakur/Mrunal; Sanya Malhotra; Fatima Sana Shaikh; Radhika Apte; Kalki Koechlin; Bipasha Basu; Lara Dutta; Genelia D'Souza/Genelia; Ileana D'Cruz/Ileana; Urmila Matondkar; Manisha Koirala; Mahima Chaudhry; Ameesha Patel; Esha Deol; Rakhi Sawant/Rakhi; Malaika Arora/Malaika; Sunny Leone; Urvashi Rautela/Urvashi; Samantha Ruth Prabhu/Samantha; Nayanthara; Keerthy Suresh; Pooja Hegde; Tamannaah Bhatia/Tamannaah/Tamanna; Anushka Shetty; Sai Pallavi; Kajal Aggarwal; Shruti Haasan; Trisha Krishnan/Trisha; Hansika Motwani; Mouni Roy; Hina Khan; Divyanka Tripathi; Jennifer Winget; Sriti Jha; Jasmin Bhasin; Tejasswi Prakash/Tejasswi/Tejaswi Prakash; Rubina Dilaik; Shweta Tiwari; Smriti Irani; Ankita Lokhande; Nia Sharma; Erica Fernandes; Surbhi Chandna; Avneet Kaur; Jannat Zubair; Ashnoor Kaur; Neena Gupta; Konkona Sen Sharma/Konkona; Richa Chadha; Huma Qureshi; Swara Bhasker; Aditi Rao Hydari; Sobhita Dhulipala; Wamiqa Gabbi; Medha Shankr; Shalini Pandey; Sharvari/Sharvari Wagh; Khushi Kapoor; Suhana Khan; Rasha Thadani; Pashmina Roshan; Nushrratt Bharuccha/Nushrat Bharucha; Kirti Kulhari; Amrita Rao; Celina Jaitly; Rimi Sen; Ayesha Takia; Tanushree Dutta; Neha Dhupia; Dia Mirza; Twinkle Khanna; Mallika Sherawat; Udita Goswami; Isha Koppikar; Shamita Shetty; Zarine Khan; Daisy Shah; Elli AvrRam; Kriti Kharbanda; Athiya Shetty; Sonali Bendre; Shilpa Shirodkar; Namrata Shirodkar; Divya Bharti; Pooja Bhatt; Neelam Kothari/Neelam; Meenakshi Seshadri; Padmini Kolhapure; Poonam Dhillon; Rati Agnihotri; Mandakini; Bhagyashree; Ayesha Jhulka; Mamta Kulkarni; Sonali Kulkarni; Gul Panag; Shefali Shah; Ratna Pathak Shah/Ratna Pathak; Supriya Pathak; Farida Jalal; Aruna Irani; Bindu; Helen; Kamini Kaushal; Moushumi Chatterjee; Rakhee/Rakhee Gulzar; Tanuja; Reena Roy; Poonam Sinha; Amrita Singh; Archana Puran Singh; Avika Gor; Shivangi Joshi; Munmun Dutta; Disha Vakani; Sumona Chakravarti; Bharti Singh; Kavita Kaushik",
    epic: "Neetu Singh; Shabana Azmi; Smita Patil; Waheeda Rehman; Nargis; Madhubala; Meena Kumari; Nutan; Mumtaz; Zeenat Aman; Parveen Babi; Dimple Kapadia; Jaya Bachchan; Sharmila Tagore; Asha Parekh; Saira Banu; Vyjayanthimala; Suchitra Sen; Savitri; Sri Divya; Soundarya; Revathi; Shobana; Ramya Krishnan; Simran; Jyothika; Asin; Bhavana; Manju Warrier; Parvathy Thiruvothu/Parvathy; Nazriya Nazim/Nazriya; Nithya Menen; Rashi Khanna; Anupama Parameswaran; Krithi Shetty; Sreeleela; Meenakshi Chaudhary; Rukmini Vasanth; Aparna Balamurali; Malavika Mohanan; Priyamani; Lakshmi Menon; Andrea Jeremiah; Kalyani Priyadarshan; Ritabhari Chakraborty; Mimi Chakraborty; Nusrat Jahan; Koel Mallick; Srabanti Chatterjee; Rituparna Sengupta; Moon Moon Sen; Raima Sen; Riya Sen; Neha Sharma; Sayani Gupta; Shriya Pilgaonkar; Rasika Dugal; Mithila Palkar; Ahsaas Channa; Anjali Arora; Manushi Chhillar; Harnaaz Sandhu; Saiee Manjrekar; Pranutan Bahl; Zaira Wasim; Kubbra Sait; Patralekhaa; Rhea Chakraborty; Sana Khan; Sophie Choudry; Rashami Desai; Devoleena Bhattacharjee; Gauahar Khan; Shilpa Shinde; Dipika Kakar; Sara Khan; Kamya Panjabi; Sana Makbul; Mona Singh; Sakshi Tanwar; Smita Bansal; Shweta Tripathi; Sanjeeda Shaikh; Aamna Sharif; Shraddha Arya; Krystle D'Souza; Helly Shah; Niti Taylor; Kanika Mann",
  },
  // ---------- Day 10 ----------
  {
    q: "Name an Amitabh Bachchan movie",
    common:
      "Sholay; Deewaar/Deewar; Zanjeer; Don; Agneepath; Kabhi Khushi Kabhie Gham/K3G; Mohabbatein; Baghban; Black; Piku; Paa; Pink; Shahenshah; Amar Akbar Anthony; Kabhi Kabhie; Silsila",
    rare: "Coolie; Namak Halaal; Muqaddar Ka Sikandar; Trishul; Kaalia; Satte Pe Satta; Chupke Chupke; Abhimaan; Anand; Mili; Laawaris; Sharaabi; Hum; Khuda Gawah; Sooryavansham; Bade Miyan Chote Miyan; Major Saab; Aankhen; Khakee; Bunty Aur Babli; Sarkar; Cheeni Kum; Nishabd; Shamitabh; Wazir; Badla; Gulabo Sitabo; Jhund; Brahmastra; Uunchai; Kalki 2898 AD/Kalki; Goodbye",
    epic: "Saat Hindustani; Bombay to Goa; Namak Haraam; Mard; Ganga Jamuna Saraswati; Toofan; Jaadugar; Ajooba; Indrajeet; Lal Baadshah; Mrityudaata; Kohram; Aks; Lakshya; Dev; Viruddh; Aag; The Last Lear; Aarakshan; Bhoothnath; Do Aur Do Paanch; Manzil; Kasme Vaade; Parvarish; Suhaag; Mr. Natwarlal/Natwarlal; Dostana; Shaan; Yaarana; Desh Premee; Andha Kanoon",
  },
  {
    q: "Name an Indian chess player",
    common:
      "Viswanathan Anand/Vishy Anand/Anand; D Gukesh/Gukesh; R Praggnanandhaa/Praggnanandhaa/Pragg/Praggnanandha; Koneru Humpy/Humpy",
    rare: "Arjun Erigaisi/Arjun; Divya Deshmukh/Divya; Vidit Gujrathi/Vidit; Harika Dronavalli/Harika; R Vaishali/Vaishali; Nihal Sarin; Pentala Harikrishna/Harikrishna; Aravindh Chithambaram; Raunak Sadhwani; Tania Sachdev; Krishnan Sasikiran/Sasikiran",
    epic: "Manuel Aaron; Dibyendu Barua; Pravin Thipsay; Parimarjan Negi; SP Sethuraman/Sethuraman; Abhijeet Gupta; Surya Shekhar Ganguly; Baskaran Adhiban/Adhiban; Murali Karthikeyan; Vantika Agrawal; Leon Mendonca; Iniyan",
  },
  {
    q: "Name a drink (no alcohol)",
    common:
      "Chai/Tea; Coffee; Lassi; Nimbu Pani/Lemonade/Shikanji; Coconut Water/Nariyal Pani; Cold Coffee; Buttermilk/Chaas/Chhachh/Mattha; Milk; Juice; Coca-Cola/Coke; Pepsi; Mango Shake",
    rare: "Thandai; Jaljeera; Aam Panna; Rooh Afza; Sugarcane Juice/Ganne Ka Ras; Badam Milk; Filter Coffee; Masala Chai; Green Tea; Hot Chocolate; Smoothie; Milkshake; Iced Tea; Sprite; Thums Up; Limca; Frooti; Maaza; Red Bull; Bournvita; Horlicks; Haldi Doodh/Turmeric Milk/Golden Milk; Kahwa; Falooda; Bubble Tea/Boba; Mojito/Virgin Mojito; Fanta; Mountain Dew; 7Up; Slice; Appy Fizz; Monster; Gatorade; Glucon-D; Tang; Rasna; Complan; Water; Soda; Orange Juice; Banana Shake; Cappuccino; Latte; Espresso; Americano; Mocha; Frappe",
    epic: "Sattu Sharbat/Sattu; Bael Sharbat/Bel Sharbat; Panakam; Neer Mor; Sol Kadhi; Kanji; Noon Chai/Kashmiri Chai/Pink Chai; Irani Chai; Sulaimani; Kombucha; Matcha; Kefir; Horchata; Ayran; Yerba Mate/Mate; Kokum Sharbat",
  },
  {
    q: "Name a country in Africa",
    common: "South Africa; Egypt; Kenya; Nigeria; Morocco; Ethiopia; Ghana; Zimbabwe",
    rare: "Tanzania; Uganda; Algeria; Tunisia; Libya; Sudan; Somalia; Rwanda; Zambia; Namibia; Botswana; Senegal; Cameroon; Ivory Coast/Cote d'Ivoire; Madagascar; Mauritius; Seychelles; Angola; Mozambique; Republic of the Congo/Congo; DR Congo/Democratic Republic of the Congo/DRC; Mali; Niger; Malawi",
    epic: "Benin; Burkina Faso; Burundi; Cape Verde/Cabo Verde; Central African Republic; Chad; Comoros; Djibouti; Equatorial Guinea; Eritrea; Eswatini/Swaziland; Gabon; Gambia/The Gambia; Guinea; Guinea-Bissau; Lesotho; Liberia; Mauritania; Sao Tome and Principe; Sierra Leone; South Sudan; Togo",
  },
  {
    q: "Name a superhero",
    common:
      "Spider-Man/Spiderman; Iron Man/Ironman; Batman; Superman; Captain America; Thor; Hulk; Black Panther; Wonder Woman; Black Widow; Doctor Strange/Dr Strange",
    rare: "Ant-Man/Antman; Wolverine; Deadpool; Aquaman; The Flash/Flash; Green Lantern; Captain Marvel; Hawkeye; Scarlet Witch/Wanda; Vision; Groot; Star-Lord/Starlord; Rocket/Rocket Raccoon; Shang-Chi; Falcon; Winter Soldier/Bucky; Cyborg; Shazam; Storm; Cyclops; Jean Grey; Professor X; Daredevil; Punisher; Venom; Hellboy; Silver Surfer; Mr. Fantastic; Human Torch; Invisible Woman; The Thing; Ms. Marvel; Moon Knight; She-Hulk; Gamora; Drax; Batgirl; Robin; Supergirl; Krrish/Krish; Shaktimaan; Mr. India/Mr India; Hanu-Man/HanuMan; Flying Jatt/A Flying Jatt; Bhavesh Joshi; Captain Vyom; Aryamaan; Shaka Laka Boom Boom; Brahmastra/Shiva; Miles Morales; Spider-Woman; Spider-Gwen/Ghost-Spider; Batwoman; Superboy; Black Canary; Zatanna; Constantine; Invincible; Omni-Man; Hancock; Mr. Incredible; Elastigirl; Frozone; Dash; Violet; Static Shock/Static; Captain Britain; Sentry; Yelena Belova/Yelena; America Chavez; Squirrel Girl; Hercules; Ben 10; Power Rangers; Kamala Khan; Peter Parker; Tony Stark; Bruce Wayne; Clark Kent; Steve Rogers; Bruce Banner; Natasha Romanoff; Diana Prince; Captain Atom; The Atom; Firestorm; Plastic Man; Booster Gold; Doctor Fate; Elektra; Phoenix; Emma Frost; Psylocke; X-23; Bishop; Havok; Polaris; Dazzler; Silk; Echo; White Tiger; Hulkling; Wiccan; Ironheart; Kate Bishop; US Agent; Red Guardian; Bucky Barnes",
    epic: "Blue Beetle; Green Arrow; Hawkman; Black Adam; Catwoman; Nightwing; Raven; Starfire; Beast Boy; Martian Manhunter; Mantis; Wasp; Iron Fist; Luke Cage; Jessica Jones; Blade; Ghost Rider; Nova; Quicksilver; Nightcrawler; Rogue; Gambit; Colossus; Beast; Iceman; Cable; War Machine; Minnal Murali; G.One/Ra.One; Nagraj; Super Commando Dhruva/Dhruva; Doga",
  },
  // ---------- Day 11 ----------
  {
    q: "Name a Rajkumar Hirani movie (directed, written, edited or produced)",
    common: "3 Idiots/Three Idiots; PK; Munna Bhai M.B.B.S./Munna Bhai MBBS/Munnabhai MBBS",
    rare: "Lage Raho Munna Bhai; Sanju; Dunki",
    epic: "",
  },
  {
    q: "Name a country that has played a men's cricket World Cup (ODI or T20)",
    common:
      "India; Australia; England; Pakistan; South Africa; New Zealand; Sri Lanka; West Indies",
    rare: "Bangladesh; Afghanistan; Zimbabwe; Ireland",
    epic: "Netherlands/Holland; Scotland; Nepal; United Arab Emirates/UAE; Oman; United States/USA; Namibia; Kenya; Canada; Papua New Guinea/PNG; Hong Kong; Uganda; Bermuda; East Africa; Italy",
  },
  {
    q: "Name an ice cream flavour",
    common:
      "Vanilla; Chocolate; Strawberry; Butterscotch; Mango; Kesar Pista/Pista/Pistachio; Tutti Frutti; Black Currant/Blackcurrant",
    rare: "Cookies and Cream/Cookies n Cream; Mint Chocolate Chip/Mint Choc Chip; Rum and Raisin/Rum Raisin; Coffee; Caramel/Salted Caramel; Cotton Candy; Bubblegum; Rocky Road; Kulfi/Matka Kulfi; Malai; Paan; Sitaphal/Custard Apple; Tender Coconut/Coconut; Chikoo; Anjeer/Fig; Cheesecake; Blueberry; Hazelnut; Neapolitan; Cassata; Gulkand; Belgian Chocolate; Double Chocolate; Malai Kulfi; Rajbhog; Raspberry; Cherry; Banana; Almond; Death by Chocolate; Choco Chip; Cookie Dough; Biscoff; Nutella; Dark Chocolate; Fruit and Nut; Orange",
    epic: "Lavender; Matcha/Green Tea; Black Sesame; Jackfruit; Chilli Guava/Guava; Rose; Lemon/Lemon Sorbet; Stracciatella; Tiramisu; Red Velvet; Pralines and Cream/Praline; Honey Almond; Jamun; Litchi; Mulberry; Ube/Taro; Cardamom/Elaichi; Filter Coffee; Badam; Butter Pecan; Dulce de Leche; Spumoni",
  },
  {
    q: "Name an Indian festival",
    common:
      "Diwali/Deepavali; Holi; Eid/Eid al-Fitr/Eid ul-Fitr/Ramzan Eid; Christmas; Navratri; Dussehra/Dasara/Vijayadashami; Raksha Bandhan/Rakhi; Ganesh Chaturthi/Ganeshotsav/Vinayaka Chaturthi; Durga Puja; Janmashtami; Lohri; Pongal; Makar Sankranti/Sankranti; Onam; Guru Nanak Jayanti/Gurpurab/Gurpurb",
    rare: "Baisakhi/Vaisakhi; Karva Chauth/Karwa Chauth; Bhai Dooj/Bhau Beej; Chhath Puja/Chhath; Maha Shivratri/Shivratri; Bakrid/Eid al-Adha/Eid ul-Adha; Muharram; Ugadi; Gudi Padwa; Bihu; Teej; Ram Navami; Hanuman Jayanti; Basant Panchami/Vasant Panchami; Easter; Good Friday; Buddha Purnima; Mahavir Jayanti; Guru Purnima; Navroz/Nowruz/Parsi New Year; Dhanteras; Govardhan Puja; Kali Puja; Hornbill Festival; Pushkar Fair/Pushkar Mela; Kumbh Mela/Kumbh; Rath Yatra; Vishu; Nag Panchami; Akshaya Tritiya; Hemis; Lakshmi Puja; Karthigai Deepam; Hartalika Teej; Jagannath Rath Yatra",
    epic: "Losar; Hemis Festival; Thrissur Pooram; Gangaur; Bonalu; Bathukamma; Attukal Pongal; Wangala; Nuakhai; Sarhul; Chapchar Kut; Ambubachi Mela; Tusu; Jamai Sasthi; Poila Baisakh/Pohela Boishakh; Puthandu; Mopin; Sekrenyi; Moatsu; Hola Mohalla; Bandi Chhor Divas; Lui-Ngai-Ni; Kambala",
  },
  {
    q: "Name a Disney or Pixar animated movie",
    common:
      "The Lion King/Lion King; Frozen; Toy Story; Finding Nemo; Aladdin; Moana; Cars; Coco; Inside Out; Up; Encanto; Zootopia; Monsters, Inc./Monsters Inc",
    rare: "Ratatouille; WALL-E/Wall E; The Incredibles/Incredibles; Tangled; Beauty and the Beast; Cinderella; Snow White and the Seven Dwarfs/Snow White; The Little Mermaid/Little Mermaid; Mulan; The Jungle Book/Jungle Book; Big Hero 6; Wreck-It Ralph; Brave; Soul; Luca; Turning Red; Elemental; Bambi; Dumbo; Pinocchio; Peter Pan; Sleeping Beauty; Pocahontas; Hercules; Tarzan; Lilo & Stitch; The Princess and the Frog/Princess and the Frog; Bolt; A Bug's Life; Wish; Raya and the Last Dragon/Raya; Inside Out 2; Moana 2; Frozen 2; Toy Story 2; Toy Story 3; Toy Story 4; Finding Dory; Cars 2; Cars 3; Incredibles 2; Monsters University; Zootopia 2",
    epic: "The Emperor's New Groove/Emperors New Groove; Atlantis: The Lost Empire/Atlantis; Treasure Planet; Brother Bear; Home on the Range; Chicken Little; Meet the Robinsons; The Hunchback of Notre Dame/Hunchback of Notre Dame; Oliver & Company; The Rescuers; The Fox and the Hound; Robin Hood; The Aristocats/Aristocats; 101 Dalmatians; Alice in Wonderland; Fantasia; Lady and the Tramp; The Sword in the Stone; The Black Cauldron; The Great Mouse Detective; Onward; Lightyear; Strange World; Elio; The Good Dinosaur; Toy Story 5; Hoppers; Ralph Breaks the Internet; Fantasia 2000; The Lion King II/Simba's Pride; Winnie the Pooh/The Many Adventures of Winnie the Pooh; Planes; Mufasa/Mufasa: The Lion King",
  },
  // ---------- Day 12 ----------
  {
    q: "Name a Shahid Kapoor movie",
    common:
      "Jab We Met; Kabir Singh; Haider; Vivah; Udta Punjab; Padmaavat/Padmavat; Ishq Vishk; Jersey; Kaminey; Teri Baaton Mein Aisa Uljha Jiya",
    rare: "Shaandaar; R... Rajkumar/R Rajkumar; Phata Poster Nikhla Hero; Mausam; Chup Chup Ke; Dil Bole Hadippa; Bloody Daddy; Deva; Shikhar; Fida; Badmaash Company; Rangoon; Batti Gul Meter Chalu; Kismat Konnection; Paathshaala; Milenge Milenge",
    epic: "Dil Maange More; Deewane Huye Paagal; 36 China Town; Vaah! Life Ho Toh Aisi; Chance Pe Dance; Teri Meri Kahaani; O'Romeo/O Romeo",
  },
  {
    q: "Name a game you can play with a deck of cards",
    common:
      "Poker; Rummy; Teen Patti/Flash/Flush/3 Patti; Bridge; Solitaire/Patience/Klondike; Blackjack; Snap; Go Fish",
    rare: "Bluff/Cheat/I Doubt It; Mendikot/Mendicot/Mendhi Kot; 29/Twenty Nine; Judgement/Kachuful/Oh Hell; Donkey/Gadha/Gadha Chor; Sevens/Satte Pe Satta/Fan Tan; Hearts; Spades; Crazy Eights; Old Maid; War; Gin Rummy; Baccarat; Canasta; Andar Bahar; Court Piece/Rang/Coat Piece; Bhabhi/Get Away/Thulla/Bhabhi Thulla; Call Break/Callbreak; Uno; Seep/Sweep; Memory/Concentration; Slapjack; Kings Corner; Texas Hold'em/Hold'em; Paplu; Marriage; Dehla Pakad/Daihla Pakad; Teen Do Paanch/3-2-5; Chokdi; Higher or Lower; Kemps; Rummy 500; Omaha; Seven Card Stud; Lakdi",
    epic: "Cribbage; Euchre; Whist; Pinochle; Speed; Spit; Spoons; Egyptian Ratscrew; President; Durak; FreeCell/Free Cell; Spider Solitaire; Pyramid; Bezique; Skat; Piquet; Mau Mau",
  },
  {
    q: "Name a spice",
    common:
      "Turmeric/Haldi; Cumin/Jeera/Zeera; Red Chilli/Chilli/Lal Mirch/Chilli Powder; Black Pepper/Kali Mirch/Pepper; Cardamom/Elaichi/Ilaichi; Cinnamon/Dalchini; Clove/Laung/Cloves; Coriander/Dhania/Dhaniya; Garam Masala",
    rare: "Mustard Seeds/Rai/Sarson; Fenugreek/Methi/Methi Seeds; Fennel/Saunf; Asafoetida/Hing/Heeng; Ajwain/Carom Seeds/Carom; Nutmeg/Jaiphal; Mace/Javitri; Star Anise/Chakra Phool; Bay Leaf/Tej Patta; Saffron/Kesar; Dry Ginger/Saunth/Sonth; Kalonji/Nigella; Amchur/Dry Mango Powder/Amchoor; Kasuri Methi; Black Cardamom/Badi Elaichi; Paprika; Oregano; Kashmiri Chilli/Kashmiri Mirch; Ginger/Adrak; Garlic/Lahsun; Sesame/Til; Sambar Masala; Chole Masala; Pav Bhaji Masala; Biryani Masala; Kitchen King; Meat Masala; Tandoori Masala; Rasam Powder; Chilli Flakes; Cayenne; Thyme; Rosemary; Basil; Peri Peri; Cajun; Five Spice; Dill; Sage; Lemongrass; White Pepper; Green Cardamom; Mustard; Coriander Powder; Cumin Powder; Jeera Powder; Mixed Herbs; Italian Seasoning; Chipotle",
    epic: "Kokum; Anardana; Black Salt/Kala Namak; Long Pepper/Pippali; Stone Flower/Dagad Phool; Kabab Chini/Cubeb; Radhuni; Shahi Jeera/Black Cumin; Sumac; Za'atar; Allspice; Juniper; Vanilla; Tamarind; Curry Leaves/Kadi Patta; Panch Phoron; Chaat Masala; Galangal; Sichuan Pepper/Szechuan Pepper; Celery Seed; Poppy Seeds/Khus Khus/Khaskhas; Caraway",
  },
  {
    q: "Name the capital of an Indian state or UT",
    common:
      "Mumbai/Bombay; New Delhi/Delhi; Kolkata/Calcutta; Chennai/Madras; Bengaluru/Bangalore; Hyderabad; Jaipur; Lucknow; Patna; Bhopal; Chandigarh; Gandhinagar; Thiruvananthapuram/Trivandrum; Panaji/Panjim",
    rare: "Bhubaneswar; Dispur; Ranchi; Raipur; Dehradun; Shimla/Simla; Srinagar; Jammu; Amaravati; Gangtok; Shillong; Leh; Puducherry/Pondicherry; Port Blair/Sri Vijaya Puram",
    epic: "Imphal; Agartala; Aizawl; Kohima; Itanagar; Kavaratti; Daman; Silvassa; Kargil; Nagpur; Dharamshala; Gairsain; Naya Raipur/Nava Raipur",
  },
  {
    q: "Name an Indian reality TV show",
    common:
      "Bigg Boss; Kaun Banega Crorepati/KBC; Indian Idol; MTV Roadies/Roadies; Shark Tank India/Shark Tank; Khatron Ke Khiladi; Dance India Dance/DID; MTV Splitsvilla/Splitsvilla; The Kapil Sharma Show/Kapil Sharma Show/Comedy Nights with Kapil; Jhalak Dikhhla Jaa/Jhalak",
    rare: "Sa Re Ga Ma Pa/Saregamapa; India's Got Talent/IGT; Super Dancer; Dance Plus; MasterChef India/MasterChef; Nach Baliye; The Great Indian Laughter Challenge/Laughter Challenge; Hunarbaaz; Temptation Island India; Lock Upp; Comicstaan; Rise and Fall; Ace of Space; Bigg Boss OTT; Boogie Woogie; The Great Indian Kapil Show; MTV Love School/Love School; Superstar Singer; Sa Re Ga Ma Pa Li'l Champs/Little Champs; Dance Deewane; India's Best Dancer; Bigg Boss Tamil; Bigg Boss Telugu; Laughter Chefs; Koffee with Karan/Koffee With Karan; Pati Patni Aur Woh; Dus Ka Dum; Smart Jodi; Swayamvar; Bigg Boss Kannada; Bigg Boss Malayalam; India's Next Top Model; MTV Hustle/Hustle",
    epic: "Antakshari; Close Up Antakshari; Fame Gurukul; Rakhi Ka Swayamvar; Emotional Atyachar; Dadagiri; Kya Aap Paanchvi Pass Se Tez Hain; Sach Ka Saamna; Zara Nachke Dikha; The Voice India/Voice India; Chak Dhoom Dhoom; Indian Idol Junior; Star Voice of India; Jo Jeeta Wohi Superstar; Kaun Banega Crorepati Junior; Comedy Circus; Comedy Nights Bachao; Entertainment Ki Raat; Khatra Khatra Khatra; India's Laughter Champion; MTV Dropout",
  },
  // ---------- Day 13 ----------
  {
    q: "Name a Sanjay Leela Bhansali film or show (directed or produced)",
    common:
      "Devdas; Bajirao Mastani; Padmaavat/Padmavat; Gangubai Kathiawadi/Gangubai; Hum Dil De Chuke Sanam/HDDCS; Goliyon Ki Raasleela Ram-Leela/Ram-Leela/Ram Leela; Black",
    rare: "Khamoshi: The Musical/Khamoshi; Saawariya; Guzaarish; Heeramandi",
    epic: "; Love & War/Love and War",
  },
  {
    q: "Name a famous Indian athlete (not a cricketer)",
    common:
      "Neeraj Chopra/Neeraj; PV Sindhu/Sindhu; Mary Kom; Saina Nehwal/Saina; Milkha Singh; PT Usha; Sunil Chhetri/Chhetri; Dhyan Chand; Vinesh Phogat/Vinesh; Sania Mirza/Sania; Abhinav Bindra; Viswanathan Anand/Anand; Mirabai Chanu; Manu Bhaker; Hima Das",
    rare: "Bajrang Punia; Sakshi Malik; Ravi Dahiya; Lovlina Borgohain; Geeta Phogat; Babita Phogat; Sushil Kumar; Yogeshwar Dutt; Dipa Karmakar; Lakshya Sen; Kidambi Srikanth; Satwiksairaj Rankireddy/Satwik; Chirag Shetty; Leander Paes; Mahesh Bhupathi; Rohan Bopanna; Pankaj Advani; Geet Sethi; Anju Bobby George; Vijender Singh; Nikhat Zareen; Avinash Sable; Jyothi Yarraji; Bhavani Devi; Aditi Ashok; Jeev Milkha Singh; Anirban Lahiri; Bhaichung Bhutia/Baichung Bhutia; PR Sreejesh/Sreejesh; Harmanpreet Singh; Rani Rampal; Sharath Kamal/Achanta Sharath Kamal; Manika Batra; Deepika Kumari; Tejaswin Shankar; Murali Sreeshankar; Sumit Antil; Avani Lekhara; Mariyappan Thangavelu; Devendra Jhajharia; D Gukesh/Gukesh; Praggnanandhaa",
    epic: "Karnam Malleswari; Kunjarani Devi; Shiny Wilson; Gurbachan Singh Randhawa; Sriram Singh; Ashwini Nachappa; Prakash Padukone; Pullela Gopichand/Gopichand; Syed Modi; Michael Ferreira; Wilson Jones; Bula Choudhury; Mihir Sen; Arati Saha; Bachendri Pal; Arunima Sinha; Narain Karthikeyan; Jehan Daruvala; Sardar Singh; Dhanraj Pillay; Balbir Singh Sr; IM Vijayan; Sandesh Jhingan; Gurpreet Singh Sandhu",
  },
  {
    q: "Name a chocolate (brand or bar)",
    common:
      "Dairy Milk/Cadbury Dairy Milk/Cadbury; KitKat/Kit Kat; 5 Star/Five Star; Munch; Perk; Snickers; Ferrero Rocher/Ferrero; Toblerone; Bournville; Dairy Milk Silk/Silk",
    rare: "Gems/Cadbury Gems; Fuse; Milkybar/Milky Bar; Mars; Bounty; Twix; Galaxy; Lindt; Hershey's/Hersheys; Kinder Joy; Kinder Bueno; M&M's/M&Ms/MnMs; Amul Chocolate/Amul; Temptations; Celebrations; Eclairs; Ghirardelli; Godiva; Milka; Feastables; Smoor; Nutella; Kinder; Nestle; Bar One; Crunch; Tobleron; Toffifee; Smoothies; Choclairs; Alpenliebe; Fabelle; Amul Dark; Hershey's Kisses; Lotte Choco Pie/Choco Pie",
    epic: "Paul and Mike; Mason & Co; Pascati; Manam; Kocoatrait; Milky Way; Aero; Crunchie; Wispa; Flake; Picnic; Reese's/Reeses; Butterfinger; Ritter Sport; Cote d'Or; Valrhona; Leonidas; Neuhaus; Guylian; Patchi; Royce; Meiji; Tony's Chocolonely",
  },
  {
    q: "Name an airline",
    common:
      "IndiGo/Indigo; Air India; Emirates; Vistara; SpiceJet; Qatar Airways/Qatar; Singapore Airlines; Lufthansa; British Airways; Akasa Air/Akasa",
    rare: "Go First/GoAir; Jet Airways; AirAsia/Air Asia; Etihad; Air India Express; Alliance Air; Kingfisher Airlines/Kingfisher; Thai Airways; Cathay Pacific; Turkish Airlines; KLM; Air France; Delta; American Airlines; United Airlines/United; Southwest; Ryanair; easyJet; Qantas; Japan Airlines/JAL; ANA/All Nippon Airways; Korean Air; Virgin Atlantic; Swiss; flydubai; Air Arabia; SriLankan Airlines; Malaysia Airlines; Saudia; Oman Air",
    epic: "Star Air; Fly91; FlyBig; TruJet; Air Deccan; Indian Airlines; Air Sahara; Paramount Airways; Air Costa; Vietnam Airlines; Garuda Indonesia; EVA Air; China Airlines; China Southern; Air China; Aeroflot; Finnair; SAS; Iberia; TAP Air Portugal/TAP; Aer Lingus; LOT; Austrian Airlines; Brussels Airlines; Ethiopian Airlines; Kenya Airways; South African Airways; LATAM; Avianca; Aeromexico; Air Canada; WestJet; Alaska Airlines; JetBlue; Spirit; Frontier; Hawaiian Airlines; Air New Zealand; Virgin Australia; Jetstar; Scoot; Cebu Pacific; Biman Bangladesh; PIA/Pakistan International Airlines; Nepal Airlines; Drukair/Druk Air; Gulf Air; Kuwait Airways; Royal Jordanian; EgyptAir; Wizz Air; Vueling; Norwegian; Condor; Icelandair",
  },
  {
    q: "Name a Harry Potter character",
    common:
      "Harry Potter/Harry; Hermione Granger/Hermione; Ron Weasley/Ron; Albus Dumbledore/Dumbledore; Voldemort/Lord Voldemort/Tom Riddle; Severus Snape/Snape; Hagrid/Rubeus Hagrid; Draco Malfoy/Draco/Malfoy",
    rare: "Sirius Black/Sirius; Dobby; Ginny Weasley/Ginny; Neville Longbottom/Neville; Luna Lovegood/Luna; Minerva McGonagall/McGonagall; Fred Weasley/Fred; George Weasley/George; Bellatrix Lestrange/Bellatrix; Lucius Malfoy/Lucius; Hedwig; Remus Lupin/Lupin; Cedric Diggory/Cedric; Cho Chang; Dudley Dursley/Dudley; Vernon Dursley; Petunia Dursley; Molly Weasley; Arthur Weasley; Percy Weasley; Dolores Umbridge/Umbridge; Peter Pettigrew/Wormtail; Gilderoy Lockhart/Lockhart; Mad-Eye Moody/Alastor Moody/Moody; Nagini; Fluffy; Buckbeak; Crookshanks; Scabbers; Kreacher; James Potter; Lily Potter; Nymphadora Tonks/Tonks; Kingsley Shacklebolt; Argus Filch/Filch; Mrs Norris; Horace Slughorn/Slughorn; Quirrell/Quirinus Quirrell; Bill Weasley; Charlie Weasley; Fleur Delacour/Fleur; Viktor Krum/Krum; Dean Thomas; Seamus Finnigan; Lavender Brown; Moaning Myrtle; Nearly Headless Nick; Peeves; Fawkes; Gellert Grindelwald/Grindelwald; Newt Scamander",
    epic: "Aberforth Dumbledore; Ariana Dumbledore; Bathilda Bagshot; Xenophilius Lovegood; Griphook; Ollivander; Rita Skeeter; Cornelius Fudge; Rufus Scrimgeour; Barty Crouch Jr; Igor Karkaroff; Madame Maxime; Madam Pomfrey; Madam Hooch; Pomona Sprout/Professor Sprout; Filius Flitwick/Flitwick; Sybill Trelawney/Trelawney; Firenze; Aragog; Grawp; Winky; Fenrir Greyback; Colin Creevey; Ernie Macmillan; Hannah Abbott; Pansy Parkinson; Vincent Crabbe/Crabbe; Gregory Goyle/Goyle; Blaise Zabini; Oliver Wood; Katie Bell; Angelina Johnson; Lee Jordan; Cormac McLaggen; Mundungus Fletcher; Arabella Figg; Narcissa Malfoy; Scorpius Malfoy; Regulus Black; Helga Hufflepuff; Rowena Ravenclaw; Godric Gryffindor; Salazar Slytherin; Nicolas Flamel",
  },
  // ---------- Day 14 ----------
  {
    q: "Name a Karan Johar film or show (directed, produced or acted in)",
    common:
      "Kuch Kuch Hota Hai/KKHH; Kabhi Khushi Kabhie Gham/K3G; Student of the Year/SOTY; Rocky Aur Rani Kii Prem Kahaani/Rocky Aur Rani; Ae Dil Hai Mushkil/ADHM; My Name Is Khan/MNIK; Kal Ho Naa Ho/KHNH; Yeh Jawaani Hai Deewani/YJHD; Dilwale Dulhania Le Jayenge/DDLJ; Brahmastra/Brahmastra Part One Shiva",
    rare: "Kabhi Alvida Naa Kehna/KANK",
    epic: "Bombay Talkies; Lust Stories; Ghost Stories",
  },
  {
    q: "Name a Premier League club (any season)",
    common:
      "Manchester United/Man United/Man Utd; Manchester City/Man City; Liverpool; Arsenal; Chelsea; Tottenham Hotspur/Tottenham/Spurs",
    rare: "Newcastle United/Newcastle; Aston Villa; West Ham United/West Ham; Everton; Leicester City/Leicester; Brighton & Hove Albion/Brighton; Wolverhampton Wanderers/Wolves; Crystal Palace; Fulham; Brentford; Nottingham Forest; AFC Bournemouth/Bournemouth; Southampton; Leeds United/Leeds; Burnley; Sunderland",
    epic: "Ipswich Town/Ipswich; Luton Town/Luton; Sheffield United; Watford; Norwich City/Norwich; West Bromwich Albion/West Brom; Stoke City/Stoke; Swansea City/Swansea; Cardiff City/Cardiff; Hull City/Hull; Huddersfield Town/Huddersfield; Middlesbrough; Blackburn Rovers/Blackburn; Bolton Wanderers/Bolton; Wigan Athletic/Wigan; Portsmouth; Queens Park Rangers/QPR; Reading; Birmingham City/Birmingham; Blackpool; Derby County/Derby; Charlton Athletic/Charlton; Coventry City/Coventry; Sheffield Wednesday; Oldham Athletic/Oldham; Wimbledon; Bradford City/Bradford; Barnsley; Swindon Town/Swindon",
  },
  {
    q: "Name a snack you'd have with chai",
    common:
      "Biscuits/Biscuit; Parle-G/Parle G; Samosa; Pakora/Pakoda/Bhajiya/Bhaji; Rusk; Mathri/Mathi; Namkeen/Mixture/Bhujia/Chivda; Bread Pakora; Khari/Puff; Marie/Marie Biscuit",
    rare: "Good Day; Bourbon; Hide & Seek; Monaco; Krackjack; Jim Jam; Oreo; Kachori; Dhokla; Vada Pav; Maggi; Poha; Upma; Nankhatai; Bun Maska; Khakhra; Banana Chips; Murukku/Chakli; Makhana; Sandwich; Cookies; Cake; Aloo Bonda; Fafda; Jalebi; Bhel; Peanuts/Moongfali; Toast; Onion Pakoda; 50-50; Khaman; Sabudana Vada; Popcorn; Chips; Kurkure",
    epic: "Osmania Biscuit; Karachi Biscuits/Fruit Biscuits; Shakarpara; Nimki; Thepla; Murmura/Kurmura/Puffed Rice; Jhal Muri; Bhakarwadi; Khandvi; Sabudana Khichdi; Mirchi Bajji; Onion Rings; Malai Toast; Butter Biscuit; Coconut Cookies; Dry Fruits; Ribbon Pakoda; Gathiya/Ganthiya; Sev",
  },
  {
    q: "Name a car brand",
    common:
      "Maruti Suzuki/Maruti; Hyundai; Tata; Mahindra; Toyota; Honda; BMW; Mercedes-Benz/Mercedes/Benz; Audi; Kia; Tesla; Ferrari; Lamborghini",
    rare: "Suzuki; Ford; Volkswagen/VW; Skoda; Nissan; Renault; MG; Jeep; Porsche; Rolls-Royce/Rolls Royce; Bentley; Jaguar; Land Rover/Range Rover; Volvo; Lexus; Mini; Chevrolet/Chevy; Fiat; Citroen; BYD; Bugatti; McLaren; Aston Martin; Maserati",
    epic: "Datsun; Hindustan Motors/Ambassador; Premier Padmini/Premier; Force Motors/Force; Isuzu; Mitsubishi; Subaru; Mazda; Peugeot; Alfa Romeo; Lancia; Opel; SEAT; Cupra; Dodge; Chrysler; Cadillac; Buick; GMC; Lincoln; Infiniti; Acura; Genesis; Lotus; Pagani; Koenigsegg; Rimac; Lucid; Rivian; Polestar; Smart; Dacia; Lada; Proton; Geely; Chery; Great Wall/GWM; Nio; Xpeng; VinFast; Saab; DeLorean; Hummer; Pontiac; Daewoo",
  },
  {
    q: "Name an Indian web series",
    common:
      "Sacred Games; Mirzapur; Panchayat; Scam 1992; The Family Man/Family Man; Kota Factory; Paatal Lok/Patal Lok; Made in Heaven; Delhi Crime; Farzi; Special Ops; Aspirants; Gullak; TVF Pitchers/Pitchers; Heeramandi",
    rare: "Asur; Breathe; Inside Edge; Four More Shots Please!/Four More Shots; Little Things; Permanent Roommates; Rocket Boys; Jubilee; Kohrra; The Railway Men/Railway Men; Taaza Khabar; Scam 2003; Dahaad; Aarya; Rana Naidu; Guns & Gulaabs; Tabbar; Bandish Bandits; Mismatched; Class; She; Jamtara; Mumbai Diaries; Hostel Daze; College Romance; Cubicles; Yeh Meri Family; Sapne Vs Everyone; Kaala Paani; Trial By Fire; Undekhi; Bard of Blood; Leila; Ghoul; The Night Manager; Sunflower; Tanaav; Black Warrant; IC 814: The Kandahar Hijack/IC 814; Call Me Bae; The Great Indian Murder; Rudra; Criminal Justice",
    epic: "Selection Day; Typewriter; Betaal; Bhaukaal; Raktanchal; Rangbaaz; Apharan; Abhay; Hasmukh; Kaafir; Yeh Kaali Kaali Ankhein; Bombay Begums; Out of Love; Grahan; Kathmandu Connection; Lalbazaar; Afsos; Laakhon Mein Ek; Chacha Vidhayak Hain Humare; Pushpavalli; Humorously Yours; Tripling; Flames; Half CA; Girls Hostel",
  },
  // ---------- Day 15 ----------
  {
    q: "Name a Kareena Kapoor movie",
    common:
      "Jab We Met; Kabhi Khushi Kabhie Gham/K3G; 3 Idiots/Three Idiots; Bajrangi Bhaijaan; Bodyguard; Golmaal 3; Veere Di Wedding; Good Newwz/Good News; Crew; Udta Punjab; Chameli; Omkara",
    rare: "Refugee; Asoka; Kurbaan; Ra.One/Ra One; Heroine; Talaash; Ek Main Aur Ekk Tu; Agent Vinod; Satyagraha; Gori Tere Pyaar Mein; Singham Returns; Ki & Ka; Angrezi Medium; Laal Singh Chaddha; Jaane Jaan; The Buckingham Murders; Singham Again; Kambakkht Ishq; Tashan; Kyon Ki; Dev; Yuva; Fida; Aitraaz; Hulchul; Bewafaa; Mujhse Dosti Karoge; Main Prem Ki Diwani Hoon; Khushi; Yaadein; We Are Family; Milenge Milenge; Golmaal Returns",
    epic: "Mujhe Kuch Kehna Hai; 36 China Town; Chup Chup Ke; Jeena Sirf Merre Liye; Main Aur Mrs Khanna",
  },
  {
    q: "Name an Indian who scored a men's ODI double hundred",
    common: "Rohit Sharma/Rohit; Sachin Tendulkar/Sachin/Tendulkar; Virender Sehwag/Sehwag",
    rare: "Ishan Kishan/Ishan; Shubman Gill/Gill",
    epic: "",
  },
  {
    q: "Name a pizza topping",
    common:
      "Cheese/Extra Cheese/Mozzarella; Onion; Capsicum/Bell Pepper/Green Pepper; Tomato; Mushroom; Paneer; Sweet Corn/Corn; Olives/Black Olives; Chicken; Pepperoni; Jalapeno/Jalapenos",
    rare: "Pineapple; Sausage; Bacon; Ham; Basil; Oregano; Chilli Flakes; Spinach; Paneer Tikka; Chicken Tikka; Tandoori Chicken; Paprika/Red Paprika; Garlic; Baby Corn/Babycorn; Salami; BBQ Chicken/Barbecue Chicken; Feta; Cheddar; Parmesan; Pesto; Sun-Dried Tomato",
    epic: "Anchovies; Arugula/Rocket; Artichoke; Sun-Dried Tomatoes; Goat Cheese; Gorgonzola; Ricotta; Prosciutto; Truffle; Caramelised Onion/Caramelized Onion; Egg; Prawns/Shrimp; Tuna; Zucchini; Eggplant/Brinjal; Broccoli; Pickles/Gherkins; Honey; Burrata; Keema",
  },
  {
    q: "Name a social media or messaging app",
    common:
      "Instagram/Insta; WhatsApp; Facebook/FB; YouTube; Snapchat/Snap; X/Twitter; Telegram; LinkedIn; TikTok",
    rare: "Reddit; Pinterest; Threads; Discord; Signal; Tumblr; ShareChat; Moj; Josh; Koo; Quora; Clubhouse; BeReal; Messenger; Twitch; WeChat; Viber; Skype; Hike; Bluesky; Tinder; Bumble; Hinge; Mastodon; VK; Weibo; Line; Kik; Zoom; Google Meet; Microsoft Teams/Teams; Slack; iMessage; FaceTime; Arattai",
    epic: "Orkut; MySpace; Vine; Google+/Google Plus; Hi5; Friendster; Periscope; Musical.ly/Musically; Yik Yak; Ask.fm; Path; Ello; Truth Social; Parler; Roposo; Chingari; Trell; Lemon8; 25",
  },
  {
    q: "Name a Coldplay song",
    common:
      "Yellow; Fix You; Viva La Vida; The Scientist; Paradise; Hymn for the Weekend; A Sky Full of Stars/Sky Full of Stars; Something Just Like This; My Universe; Clocks",
    rare: "Adventure of a Lifetime; Higher Power; Trouble; In My Place; Speed of Sound; Magic; Every Teardrop Is a Waterfall; Charlie Brown; Orphans; feelslikeimfallinginlove; We Pray; Up&Up/Up and Up; Princess of China; Talk; Violet Hill; Lovers in Japan; Shiver; Don't Panic; Green Eyes; Lost!; Christmas Lights; Champion of the World; Let Somebody Go; Coloratura; Humankind; Midnight; Ink; True Love; Hurts Like Heaven; Atlas; Everglow; Birds; Army of One; Daddy; Fun; Amazing Day",
    epic: "Up in Flames; Life in Technicolor; Strawberry Swing; 42; Cemeteries of London; Death and All His Friends; Major Minus; Us Against the World; Daylight; Warning Sign; Amsterdam; Spies; Sparks; Square One; Swallowed in the Sea; X&Y; White Shadows; Twisted Logic; Arabesque; Politik; See You Soon; Everything's Not Lost; All My Love; Good Feelings; Aeterna; Moon Music; Jupiter; Man in the Moon; iAAM; Alien Hits/Alien Radio; One World; Sunrise; Rainy Day; Kaleidoscope; Up with the Birds; Gravity; Don't Let It Break Your Heart; U.F.O.; A Message; Low; The Hardest Part; What If; 'Til Kingdom Come/Til Kingdom Come; God Put a Smile upon Your Face; High Speed; Parachutes; Miracles (Someone Special)/Miracles; O; Oceans; Ghost Story; Another's Arms; Always in My Head; Fly On; Reign of Love; Yes; Glass of Water; Cry Cry Cry; Music of the Spheres; Infinity Sign; People of the Pride; Human Heart; Church; Trouble in Town; BrokEn; Guns; When I Need a Friend; Eko; Bani Adam; Old Friends; Bigger Stronger",
  },
];
