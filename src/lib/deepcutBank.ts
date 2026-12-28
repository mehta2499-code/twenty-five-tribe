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

  // ---------- Day 16 ----------
  {
    q: "Name a Kajol movie",
    common:
      "Dilwale Dulhania Le Jayenge/DDLJ; Kuch Kuch Hota Hai/KKHH; Kabhi Khushi Kabhie Gham/K3G; My Name Is Khan/MNIK; Fanaa; Dilwale; Baazigar/Bazigar; Tanhaji: The Unsung Warrior/Tanhaji; Ishq",
    rare: "Karan Arjun; Gupt: The Hidden Truth/Gupt; Pyaar To Hona Hi Tha; Pyaar Kiya To Darna Kya; Dushman; We Are Family; Kuch Khatti Kuch Meethi; Raju Chacha; Kal Ho Naa Ho/KHNH; Om Shanti Om/OSO; Salaam Venky; Do Patti; Lust Stories 2; Maa; Helicopter Eela; Toonpur Ka Superrhero; U Me Aur Hum; Hum Aapke Dil Mein Rehte Hain; Sarzameen; Tribhanga",
    epic: "Bekhudi; Yeh Dillagi; Minsara Kanavu/Sapnay; VIP 2/Velaiilla Pattadhari 2",
  },
  {
    q: "Name a cocktail",
    common:
      "Mojito; Margarita; Martini; Cosmopolitan/Cosmo; Bloody Mary; Pina Colada; Long Island Iced Tea/LIIT/Long Island; Old Fashioned; Sex on the Beach",
    rare: "Negroni; Whiskey Sour/Whisky Sour; Daiquiri; Espresso Martini; Moscow Mule; Manhattan; Screwdriver; Mai Tai; Tequila Sunrise; Aperol Spritz; Gin and Tonic/G&T/GnT; Mimosa; Bellini; Blue Lagoon; Sangria; White Russian; Black Russian; Irish Coffee; Tom Collins; Caipirinha; Caipiroska; Dark and Stormy/Dark 'n' Stormy; Cuba Libre/Rum and Coke; Paloma; Mint Julep; Singapore Sling; French 75; Hurricane; Gimlet; Sidecar; Kamikaze; Jagerbomb/Jager Bomb; B-52; Picante; Zombie; Bramble; Blue Hawaii; Electric Lemonade; Vodka Martini; Dirty Martini; Dry Martini; Strawberry Daiquiri; Whisky Soda; Vodka Soda; Highball",
    epic: "Penicillin; Aviation; Corpse Reviver; Paper Plane; Boulevardier; Sazerac; Vesper; Last Word; Pisco Sour; Vieux Carre",
  },
  {
    q: "Name a cricketer who has played for India (men's)",
    common:
      "Virat Kohli/Kohli; MS Dhoni/Dhoni/Mahendra Singh Dhoni; Rohit Sharma/Rohit; Sachin Tendulkar/Sachin; Hardik Pandya/Hardik; Jasprit Bumrah/Bumrah; Ravindra Jadeja/Jadeja; KL Rahul/Lokesh Rahul; Shubman Gill/Gill; Rishabh Pant/Pant; Suryakumar Yadav/SKY/Suryakumar; Yuvraj Singh/Yuvraj; Virender Sehwag/Sehwag",
    rare: "Rahul Dravid/Dravid; Sourav Ganguly/Ganguly; Kapil Dev; Sunil Gavaskar/Gavaskar; Anil Kumble/Kumble; Harbhajan Singh/Harbhajan; Zaheer Khan; Shikhar Dhawan/Dhawan; Suresh Raina/Raina; Gautam Gambhir/Gambhir; Ravichandran Ashwin/Ashwin/R Ashwin; Mohammed Shami/Shami; Mohammed Siraj/Siraj; Bhuvneshwar Kumar/Bhuvi; Kuldeep Yadav/Kuldeep; Yuzvendra Chahal/Chahal; Ajinkya Rahane/Rahane; Cheteshwar Pujara/Pujara; Shreyas Iyer; Ishan Kishan; Sanju Samson; Yashasvi Jaiswal/Jaiswal; Abhishek Sharma; Arshdeep Singh/Arshdeep; Axar Patel/Axar; Washington Sundar; Rinku Singh; Tilak Varma; Shivam Dube; Irfan Pathan; Yusuf Pathan; Dinesh Karthik; Ishant Sharma; VVS Laxman/Laxman; Mohammad Azharuddin/Azharuddin/Azhar; Ravi Shastri/Shastri; Krishnamachari Srikkanth/Kris Srikkanth/Srikkanth; Navjot Singh Sidhu/Sidhu; Ajay Jadeja; Javagal Srinath/Srinath; Sreesanth/S Sreesanth; Ashish Nehra/Nehra; Umesh Yadav; Mohammad Kaif/Kaif; Parthiv Patel; Robin Uthappa; Ambati Rayudu; Manish Pandey; Varun Chakravarthy/Varun Chakaravarthy; Harshit Rana; Nitish Kumar Reddy; Prithvi Shaw; Ruturaj Gaikwad; Shardul Thakur; Venkatesh Prasad",
    epic: "Bishan Singh Bedi; Erapalli Prasanna; Farokh Engineer; Vinod Kambli; Sairaj Bahutule; Stuart Binny; Joginder Sharma",
  },
  {
    q: "Name a Shreya Ghoshal song",
    common:
      "Teri Ore; Sunn Raha Hai/Sun Raha Hai; Deewani Mastani; Ghoomar; Manwa Laage; Dola Re Dola/Dola Re; Barso Re; Chikni Chameli; Pal/Pal Ek Pal; Saans; Samjhawan",
    rare: "Mere Dholna/Ami Je Tomar; Bairi Piya; Silsila Ye Chaahat Ka; Piyu Bole; Yeh Ishq Haaye; Jaadu Hai Nasha Hai; Nagada Sang Dhol; Agar Tum Mil Jao; Ooh La La; Radha; Thodi Der; Mohe Rang Do Laal; Ghar More Pardesiya; Param Sundari; Tum Kya Mile; Ve Kamleya; Zihaal e Miskin/Zihaal-e-Miskin; Bahara; Tujh Mein Rab Dikhta Hai; Main Agar Kahoon; Tere Bina; Morey Piya; Kaise Mujhe; Pinga; Angaaron/The Couple Song",
    epic: "",
  },
  {
    q: "Name a country in South America",
    common: "Brazil; Argentina; Chile; Colombia; Peru",
    rare: "Uruguay; Venezuela; Bolivia; Ecuador; Paraguay",
    epic: "Guyana; Suriname; French Guiana; Falkland Islands",
  },

  // ---------- Day 17 ----------
  {
    q: "Name a Priyanka Chopra movie",
    common:
      "Fashion; Barfi!/Barfi; Mary Kom; Krrish; Don; Mujhse Shaadi Karogi; Dostana; Bajirao Mastani; Andaaz",
    rare: "Aitraaz; Don 2; Krrish 3; Agneepath; Kaminey; 7 Khoon Maaf; Dil Dhadakne Do; Gunday; Baywatch; The Sky Is Pink; The White Tiger; The Matrix Resurrections/Matrix; Love Again; Anjaana Anjaani; Pyaar Impossible; What's Your Raashee?; Waqt: The Race Against Time/Waqt; Bluffmaster!/Bluffmaster; Jai Gangaajal; Isn't It Romantic; A Kid Like Jake; Heads of State; Salaam-e-Ishq; Teri Meri Kahaani; Zanjeer; Love Story 2050; The Hero: Love Story of a Spy/The Hero; Ra.One; The Bluff; Varanasi",
    epic: "Thamizhan; Plan; Kismat; Yakeen; Big Brother; Drona; God Tussi Great Ho; Chamku",
  },
  {
    q: "Name a dog breed",
    common:
      "Labrador/Labrador Retriever/Lab; German Shepherd/Alsatian/GSD; Golden Retriever; Pug; Beagle; Husky/Siberian Husky; Pomeranian; Shih Tzu; Rottweiler; Bulldog; Indie/Indian Pariah/Desi Dog",
    rare: "Poodle; Doberman/Dobermann; Dachshund/Sausage Dog; Chihuahua; Great Dane; Boxer; Dalmatian; Cocker Spaniel; Pit Bull/Pitbull; Corgi/Pembroke Welsh Corgi; Maltese; Saint Bernard/St Bernard; French Bulldog/Frenchie; Border Collie; Lhasa Apso; Akita; Shiba Inu; Greyhound; Yorkshire Terrier/Yorkie; Jack Russell Terrier/Jack Russell; Chow Chow; Samoyed; Rajapalayam; Mudhol Hound; Cane Corso; Bull Terrier; Tibetan Mastiff; Spitz/Indian Spitz; Toy Poodle; Bernese Mountain Dog; Australian Shepherd; Belgian Malinois/Malinois; Maltipoo; Labradoodle; Cavalier King Charles Spaniel; Schnauzer; Basset Hound; Bloodhound; Great Pyrenees; Alaskan Malamute; Irish Setter; Weimaraner; Bichon Frise; Pekingese; Pointer; Collie/Rough Collie; Terrier; Mastiff; Spaniel; Hound; English Bulldog",
    epic: "Kombai; Chippiparai; Kanni; Rampur Hound; Bakharwal; Gaddi Kutta; Caravan Hound; Goldendoodle; Cockapoo; Puggle",
  },
  {
    q: "Name a movie based on Marvel comics",
    common:
      "Avengers: Endgame/Endgame; Iron Man; The Avengers/Avengers; Avengers: Infinity War/Infinity War; Spider-Man; Black Panther; Thor; Deadpool; Doctor Strange/Dr Strange; Captain America: Civil War/Civil War; Spider-Man: No Way Home/No Way Home; Guardians of the Galaxy; Ant-Man",
    rare: "Captain America: The First Avenger/Captain America; Captain America: The Winter Soldier/Winter Soldier; Thor: Ragnarok/Ragnarok; Avengers: Age of Ultron/Age of Ultron; Captain Marvel; Spider-Man: Homecoming/Homecoming; Spider-Man: Far From Home/Far From Home; Iron Man 2; Iron Man 3; Thor: The Dark World/The Dark World; Thor: Love and Thunder/Love and Thunder; Black Widow; Eternals; Shang-Chi and the Legend of the Ten Rings/Shang-Chi; The Incredible Hulk/Incredible Hulk; Hulk; Black Panther: Wakanda Forever/Wakanda Forever; Guardians of the Galaxy Vol. 2/Guardians of the Galaxy 2; Guardians of the Galaxy Vol. 3/Guardians of the Galaxy 3; Ant-Man and the Wasp; Ant-Man and the Wasp: Quantumania/Quantumania; Doctor Strange in the Multiverse of Madness/Multiverse of Madness; The Marvels; Deadpool & Wolverine; Deadpool 2; Captain America: Brave New World/Brave New World; Thunderbolts*/Thunderbolts/The New Avengers; The Fantastic Four: First Steps/First Steps; Fantastic Four; Venom; Venom: Let There Be Carnage/Venom 2; Venom: The Last Dance/Venom 3; Logan; X-Men; The Wolverine; Spider-Man 2; Spider-Man 3; The Amazing Spider-Man; The Amazing Spider-Man 2; Spider-Man: Into the Spider-Verse/Into the Spider-Verse; Spider-Man: Across the Spider-Verse/Across the Spider-Verse; Spider-Man: Brand New Day/Brand New Day; Avengers: Doomsday/Doomsday; Ghost Rider; Blade; Daredevil; Morbius; Madame Web; Kraven the Hunter; X-Men: Days of Future Past/Days of Future Past; X-Men: First Class/First Class; X-Men: Apocalypse; Big Hero 6",
    epic: "Howard the Duck; Elektra; Punisher: War Zone; Blade II; Blade: Trinity; Man-Thing; Kingsman: The Secret Service/Kingsman; Men in Black",
  },
  {
    q: "Name an AP Dhillon song",
    common: "Brown Munde; Excuses; Insane; With You; Summer High; Desires; Spaceship",
    rare: "Toxic; Saada Pyaar; Fake; Majhail; Tere Te; Ma Belle; Foreigns; Dil Nu; True Stories; Hills; Against All Odds; War; Sleepless; Scars; Old Money; Bora Bora; Problems Over Peace; After Midnight; Final Thoughts; Wo Noor; Lifestyle; All Night; Chances; Deadly; Drip; Goat; Hustlin; Kirsaan; Thodi Si Daaru; Without Me; Afsos; Stfu",
    epic: "",
  },
  {
    q: "Name the capital city of a country",
    common:
      "New Delhi/Delhi; London; Paris; Washington DC/Washington, D.C./Washington; Tokyo; Beijing; Moscow; Rome; Berlin; Madrid; Dhaka; Kathmandu; Islamabad; Colombo; Canberra",
    rare: "Bangkok; Singapore; Kuala Lumpur; Jakarta; Seoul; Abu Dhabi; Doha; Riyadh; Tehran; Baghdad; Kabul; Cairo; Nairobi; Ottawa; Wellington; Amsterdam; Brussels; Vienna; Athens; Lisbon; Dublin; Stockholm; Oslo; Copenhagen; Helsinki; Warsaw; Prague; Budapest; Bern; Kyiv/Kiev; Ankara; Jerusalem; Hanoi; Manila; Thimphu; Male; Buenos Aires; Brasilia; Lima; Santiago; Bogota; Havana; Mexico City; Cape Town; Pretoria; Kuwait City; Muscat; Manama; Vatican City; Monaco; Luxembourg; Reykjavik; Harare; Accra; Addis Ababa; Sri Jayawardenepura Kotte/Kotte; Naypyidaw; Phnom Penh; Caracas; Abuja; Baku; Tashkent; Astana",
    epic: "Ouagadougou; Antananarivo; Nouakchott; Funafuti; Ngerulmud; Porto-Novo; Yamoussoukro; Bloemfontein",
  },

  // ---------- Day 18 ----------
  {
    q: "Name an Ajay Devgn movie",
    common:
      "Singham; Drishyam; Golmaal: Fun Unlimited/Golmaal; Phool Aur Kaante; Hum Dil De Chuke Sanam/HDDCS; Raid; Tanhaji: The Unsung Warrior/Tanhaji; Drishyam 2; Ishq; Gangaajal; Singham Returns; Shaitaan",
    rare: "Golmaal Returns; Golmaal 3; Golmaal Again; Bol Bachchan; Son of Sardaar; Son of Sardaar 2; Singham Again; Raid 2; Once Upon a Time in Mumbaai/OUATIM; Company; Omkara; The Legend of Bhagat Singh; Khakee; Yuva; All the Best: Fun Begins/All the Best; Total Dhamaal; De De Pyaar De; De De Pyaar De 2; Maidaan; Runway 34; Bholaa; Shivaay; Baadshaho; Raincoat; Apaharan; Raajneeti/Rajneeti; Zakhm; Pyaar To Hona Hi Tha; Dilwale; Gangubai Kathiawadi; RRR; Sooryavanshi; Halla Bol; London Dreams; Action Jackson; Himmatwala; Satyagraha; Jigar; Diljale; Major Saab; Hum Kisise Kum Nahin; Kaal; Tarzan: The Wonder Car/Tarzan; U Me Aur Hum; Auron Mein Kahan Dum Tha; Azaad; Naam; Thank God; Sunday; Bhuj: The Pride of India/Bhuj; Deewangee; Qayamat: City Under Threat/Qayamat; Bhoot; Kachche Dhaage; LOC Kargil; Lajja; Main Aisa Hi Hoon; Atithi Tum Kab Jaoge?; Toonpur Ka Superrhero; Tezz",
    epic: "",
  },
  {
    q: "Name a type of pasta",
    common: "Spaghetti; Penne; Macaroni; Lasagna/Lasagne; Fusilli; Ravioli; Fettuccine/Fettuccini",
    rare: "Linguine; Farfalle/Bow Tie; Tagliatelle; Rigatoni; Gnocchi; Tortellini; Orzo; Vermicelli; Conchiglie/Shells/Shell; Angel Hair/Capellini; Pappardelle; Orecchiette; Cannelloni; Bucatini; Ziti; Rotini; Ditalini; Cavatappi; Tortelloni; Rotelle/Wagon Wheels; Alphabet Pasta",
    epic: "Paccheri; Trofie; Mafaldine; Campanelle; Casarecce; Strozzapreti; Radiatori; Manicotti; Garganelli; Squid Ink Pasta",
  },
  {
    q: "Name a WWE wrestler (past or present)",
    common:
      "John Cena/Cena; The Undertaker/Undertaker; The Rock/Dwayne Johnson; Triple H/HHH; Roman Reigns; Brock Lesnar; Randy Orton; Rey Mysterio; The Great Khali/Khali; The Big Show/Big Show; Batista/Dave Bautista",
    rare: "Stone Cold Steve Austin/Stone Cold/Steve Austin; Shawn Michaels/HBK; Edge; Kane; CM Punk; Seth Rollins; Dean Ambrose/Jon Moxley; Hulk Hogan; Jeff Hardy; Matt Hardy; Chris Jericho/Jericho; Cody Rhodes; Bret Hart; Kurt Angle; Eddie Guerrero; Goldberg; Ric Flair; The Miz/Miz; Daniel Bryan/Bryan Danielson; AJ Styles; Finn Balor; Braun Strowman; Sheamus; Dolph Ziggler; Kofi Kingston; Big E; Xavier Woods; Becky Lynch; Charlotte Flair; Sasha Banks; Bayley; Ronda Rousey; Rhea Ripley; Bianca Belair; Alexa Bliss; Nikki Bella; Brie Bella; Trish Stratus; Lita; Chyna; Liv Morgan; Bray Wyatt/The Fiend; Mankind/Mick Foley; Logan Paul; LA Knight; Jey Uso; Jimmy Uso; Solo Sikoa; Gunther; Drew McIntyre; Kevin Owens; Sami Zayn; Jinder Mahal; Mark Henry; Booker T; Shane McMahon; Vince McMahon; Andre the Giant; Randy Savage/Macho Man; Ultimate Warrior; Yokozuna; Dominik Mysterio; Damian Priest; Paul Heyman; JBL; Santino Marella; Hornswoggle; Umaga; Kelly Kelly; Stephanie McMahon; The Hurricane; Rikishi; Sting; Bobby Lashley; Ricochet; Jacob Fatu; Tiffany Stratton; Jade Cargill; Iyo Sky; Asuka; Bron Breakker; Veer Mahaan; Shinsuke Nakamura; Zack Ryder; John Morrison; Eve Torres; AJ Lee; Paige; Carlito; Chris Benoit",
    epic: "Boogeyman; Papa Shango; Doink the Clown; The Honky Tonk Man; Bastion Booger; Tiger Ali Singh; Shanky",
  },
  {
    q: "Name an Ed Sheeran song",
    common:
      "Shape of You; Perfect; Thinking Out Loud; Photograph; Bad Habits; Shivers; Castle on the Hill; Sapphire; Galway Girl",
    rare: "The A Team; Lego House; Give Me Love; Happier; Sing; Don't; Kiss Me; Dive; Eyes Closed; Azizam; Celestial; Visiting Hours; Overpass Graffiti; Afterglow; I See Fire; Beautiful People; I Don't Care; South of the Border; Drunk; Small Bump; Supermarket Flowers; Tenerife Sea; Bloodstream; How Would You Feel (Paean)/How Would You Feel; 2step; Boat; Camera; Old Phone; River; Peru; Nancy Mulligan; Eraser; Barcelona; New Man; Save Myself; What Do I Know?; Wake Me Up; You Need Me, I Don't Need You; Everything Has Changed; Antisocial; Cross Me; Best Part of Me; Take Me Back to London; Joker and the Queen/The Joker and the Queen; Afire Love; One; Nina; Runaway; Curtains; Life Goes On",
    epic: "",
  },
  {
    q: "Name a Prime Minister of India",
    common:
      "Narendra Modi/Modi; Manmohan Singh; Jawaharlal Nehru/Nehru; Indira Gandhi; Atal Bihari Vajpayee/Vajpayee; Rajiv Gandhi",
    rare: "Lal Bahadur Shastri/Shastri; PV Narasimha Rao/Narasimha Rao; Morarji Desai; HD Deve Gowda/Deve Gowda; VP Singh; Chandra Shekhar; IK Gujral/Inder Kumar Gujral/Gujral",
    epic: "Gulzarilal Nanda; Charan Singh/Chaudhary Charan Singh",
  },

  // ---------- Day 19 ----------
  {
    q: "Name a Katrina Kaif movie",
    common:
      "Ek Tha Tiger; Zindagi Na Milegi Dobara/ZNMD; Namastey London; Tiger Zinda Hai; Jab Tak Hai Jaan/JTHJ; Bang Bang!/Bang Bang; Singh Is Kinng; Dhoom 3; Welcome; Ajab Prem Ki Ghazab Kahani; Raajneeti/Rajneeti",
    rare: "Tiger 3; New York; Race; Partner; Bharat; Mere Brother Ki Dulhan; Sooryavanshi; Merry Christmas; Phone Bhoot; Jagga Jasoos; Fitoor; Baar Baar Dekho; Phantom; Zero; Thugs of Hindostan; De Dana Dan; Tees Maar Khan; Apne; Sarkar; Maine Pyaar Kyun Kiya?; Boom; Yuvvraaj; Blue; Humko Deewana Kar Gaye; Hello; Agneepath; Bodyguard; Bombay Talkies",
    epic: "Malliswari; Allari Pidugu; Balram vs. Tharadas/Balram vs Taradas",
  },
  {
    q: "Name a flower",
    common:
      "Rose/Gulab; Lotus/Kamal; Sunflower/Surajmukhi; Marigold/Genda; Jasmine/Mogra/Chameli/Juhi; Lily; Tulip; Hibiscus/Gudhal; Orchid",
    rare: "Daisy; Daffodil; Lavender; Carnation; Dahlia; Peony; Cherry Blossom/Sakura; Chrysanthemum/Guldaudi; Bougainvillea; Tuberose/Rajnigandha; Champa/Frangipani/Plumeria; Hydrangea; Iris; Poppy; Pansy; Petunia; Magnolia; Gerbera; Gladiolus; Lilac; Violet; Periwinkle/Sadabahar; Dandelion; Bluebell; Forget-Me-Not; Baby's Breath; Geranium; Snapdragon; Zinnia; Anthurium; Water Lily; Oleander/Kaner; Raat Ki Rani/Night Blooming Jasmine; Parijat/Harsingar/Shiuli; Ixora; Gardenia; Camellia; Azalea; Begonia; Hyacinth; Cosmos; Snowdrop; Primrose; Buttercup; Aparajita/Butterfly Pea; Palash/Flame of the Forest; Gulmohar; Balsam; Morning Glory; Foxglove; Kadamba/Kadam; Bird of Paradise; Lantana; Calla Lily; Rhododendron/Buransh; Crocus; Heliconia; Anemone; Phlox; Verbena; Touch Me Not",
    epic: "Rafflesia; Brahma Kamal; Neelakurinji/Kurinji; Ranunculus; Edelweiss; Nerium; Delphinium; Protea; Corpse Flower; Blue Poppy",
  },
  {
    q: "Name a footballer who has won the Ballon d'Or (men's or women's)",
    common:
      "Lionel Messi/Messi; Cristiano Ronaldo/Ronaldo/CR7; Kaka; Ronaldinho; Zinedine Zidane/Zidane; Luka Modric/Modric; Karim Benzema/Benzema",
    rare: "Harry Kane/Kane; Ousmane Dembele/Dembele; Rodri; Ronaldo Nazario/R9/Ronaldo Lima; Rivaldo; Luis Figo/Figo; Michael Owen/Owen; Fabio Cannavaro/Cannavaro; Andriy Shevchenko/Shevchenko; Pavel Nedved/Nedved; George Weah/Weah; Marco van Basten/Van Basten; Johan Cruyff/Cruyff; Michel Platini/Platini; Franz Beckenbauer/Beckenbauer; Ruud Gullit/Gullit; Roberto Baggio/Baggio; Aitana Bonmati/Bonmati; Alexia Putellas/Putellas; Ada Hegerberg/Hegerberg; Megan Rapinoe/Rapinoe; Matthias Sammer/Sammer; Lothar Matthaus/Matthaus",
    epic: "Hristo Stoichkov/Stoichkov; Jean-Pierre Papin/Papin; Igor Belanov/Belanov; Oleg Blokhin/Blokhin; Allan Simonsen/Simonsen; Kevin Keegan/Keegan; Karl-Heinz Rummenigge/Rummenigge; Paolo Rossi; Gerd Muller/Muller; Gianni Rivera/Rivera; George Best/Best; Florian Albert; Bobby Charlton/Charlton; Eusebio; Denis Law; Lev Yashin/Yashin; Josef Masopust/Masopust; Omar Sivori/Sivori; Luis Suarez Miramontes/Luis Suarez; Raymond Kopa/Kopa; Alfredo Di Stefano/Di Stefano; Stanley Matthews",
  },
  {
    q: "Name a Diljit Dosanjh song",
    common:
      "Lover; Do You Know; Born to Shine; GOAT/G.O.A.T.; 5 Taara; Patiala Peg; Lemonade; Ikk Kudi; Proper Patola",
    rare: "Naina; Raat Di Gedi; Vibe; Case; Hass Hass; Khutti; Laembadgini; High End; Clash; Kinni Kinni; Icon; Peaches; Chauffeur; Welcome To My Hood; Putt Jatt Da; Peed; Champagne; Black & White; Umbrella; Jatt Fire Karda; Jind Mahi; El Sueno; Muchh; Thug Life; Mombatiye; Kharku; Lalkara; Crew/Choli Ke Peeche; Charmer; Kufar; Water; Senorita; Palpita; Don; Magic; Whiskey; Big Scene; Poppin'; Beautiful Billo; Radio; Veervaar; Aar Nanak Paar Nanak",
    epic: "",
  },
  {
    q: "Name an Indian language",
    common:
      "Hindi; Tamil; Telugu; Bengali/Bangla; Marathi; Gujarati; Punjabi; Kannada; Malayalam; Urdu",
    rare: "Odia/Oriya; Assamese; Sanskrit; Bhojpuri; Konkani; Kashmiri; Sindhi; Maithili; Nepali; Marwari; Rajasthani; Haryanvi; Tulu; Manipuri/Meitei; Dogri; Santali; Bodo; Kutchi/Kachchhi; Garhwali; Kumaoni; Awadhi; Braj/Braj Bhasha; Magahi; Chhattisgarhi; Khasi; Mizo; Garo; Kodava/Coorgi; English; Pahari",
    epic: "Sora; Ho; Mundari; Kurukh; Gondi; Bhili; Khandeshi; Angika; Bajjika; Toda; Badaga; Ao; Angami; Kokborok; Lepcha; Ladakhi; Shina; Balti; Karbi; Saurashtra; Halbi; Nagamese; Beary; Pali; Prakrit; Bundeli; Mewari",
  },

  // ---------- Day 20 ----------
  {
    q: "Name a Varun Dhawan movie",
    common:
      "Student of the Year/SOTY; Badlapur; Badrinath Ki Dulhania; Humpty Sharma Ki Dulhania; Judwaa 2; ABCD 2; Bhediya; Main Tera Hero; Dilwale; Baby John; Bawaal",
    rare: "October; Sui Dhaaga/Sui Dhaaga: Made in India; Dishoom; Kalank; Street Dancer 3D; Coolie No. 1; Jugjugg Jeeyo; Stree 2; Munjya; Sunny Sanskari Ki Tulsi Kumari; Border 2; Hai Jawani Toh Ishq Hona Hai; Thamma",
    epic: "",
  },
  {
    q: "Name a character from Friends",
    common:
      "Rachel Green/Rachel; Ross Geller/Ross; Monica Geller/Monica; Chandler Bing/Chandler; Joey Tribbiani/Joey; Phoebe Buffay/Phoebe",
    rare: "Janice/Janice Hosenstein; Gunther; Mike Hannigan/Mike; Emma/Emma Geller-Green; Ben/Ben Geller; Ursula/Ursula Buffay; Richard Burke/Richard; Carol/Carol Willick; Susan/Susan Bunch; Emily/Emily Waltham; Paolo; Tag/Tag Jones; Jack Geller/Jack; Judy Geller/Judy; Estelle/Estelle Leonard; Marcel; Mr. Heckles/Heckles; Charlie Wheeler/Charlie; Barry/Barry Farber; Frank Buffay Jr./Frank Jr/Frank; Eddie/Eddie Menuek; David/David the Scientist Guy; Pete Becker/Pete; Kathy; Julie; Paul Stevens/Paul; Nora Bing/Nora; Charles Bing; Amy Green/Amy; Jill Green/Jill; Dr. Leonard Green/Leonard Green; Fun Bobby; Elizabeth Stevens/Elizabeth; Mona; Joshua; Mindy; Erica; Alice/Alice Knight; Rosita; Ken Adams; Regina Phalange; Dr. Drake Ramoray/Drake Ramoray; Ugly Naked Guy; Joanna; Mark; Hugsy; The Chick and the Duck/The Duck/The Chick",
    epic: "Princess Consuela Banana-Hammock/Princess Consuela; Russ; Mr. Treeger/Treeger; Gavin Mitchell; Parker; Will Colbert; Danny; Zelner; Bonnie",
  },
  {
    q: "Name a bird",
    common:
      "Parrot/Tota; Peacock/Mor/Peahen/Peafowl; Sparrow; Crow; Pigeon/Kabootar; Eagle; Owl; Penguin; Ostrich; Duck; Swan; Flamingo; Hen/Chicken/Rooster/Cock",
    rare: "Kingfisher; Woodpecker; Vulture; Hawk; Falcon; Kite; Cuckoo/Koel; Hummingbird; Turkey; Goose; Crane; Stork; Pelican; Toucan; Macaw; Cockatoo; Parakeet/Budgie/Budgerigar; Lovebird; Canary; Robin; Nightingale/Bulbul; Myna/Maina; Dove; Seagull/Gull; Emu; Kiwi; Raven; Magpie; Swallow; Finch; Quail; Heron; Egret; Hornbill; Lark; Swift; Oriole; Cormorant; Albatross; Blue Jay/Jay; Cardinal; Ibis; Osprey; Partridge; Pheasant; Puffin; Blackbird; Cockatiel; Dodo; Guinea Fowl; Great Indian Bustard/Bustard; Sarus Crane; Weaver Bird/Baya Weaver; Sunbird; Tailorbird; Hoopoe; Lapwing; Starling; Wren; Tit; Thrush; Condor; Buzzard; Drongo",
    epic: "Cassowary; Shoebill; Kookaburra; Secretary Bird; Lyrebird; Bird of Paradise; Roadrunner; Bee-eater; Jacana; Painted Stork; Paradise Flycatcher; Barbet; Hoatzin; Avocet",
  },
  {
    q: "Name a Badshah song",
    common:
      "DJ Waley Babu; Genda Phool; Paagal; Mercy; Jugnu; Kala Chashma; Abhi Toh Party Shuru Hui Hai/Abhi Toh Party; Saturday Saturday; Garmi",
    rare: "Proper Patola; Kar Gayi Chull/Chull; Tareefan; Wakhra Swag; Kareja; She Move It Like; Heartless; Buzz; Voodoo; Sanak; Gone Girl; Bad Boy x Bad Girl/Bad Boy Bad Girl; Tabahi; Top Tucker; Fly; Naina; Let's Nacho; The Breakup Song; Morni; Players; Soulmate; God Damn; Selfie Le Le Re; Baby Ko Bass Pasand Hai; Humma Song/The Humma Song; Bandook; Kamaal; Tere Naal Nachna; Aaj Raat Ka Scene; Issa Vibe; Driving Slow; O Sajna; Jawaab; Chandigarh Mein; Bachpan Ka Pyaar",
    epic: "",
  },
  {
    q: "Name a city in India",
    common:
      "Mumbai/Bombay; Delhi/New Delhi; Bengaluru/Bangalore; Kolkata/Calcutta; Chennai/Madras; Hyderabad; Pune; Ahmedabad; Jaipur; Lucknow; Surat",
    rare: "Chandigarh; Indore; Bhopal; Nagpur; Kochi/Cochin; Goa/Panaji/Panjim; Vadodara/Baroda; Rajkot; Kanpur; Varanasi/Banaras/Kashi; Agra; Amritsar; Ludhiana; Patna; Ranchi; Guwahati; Bhubaneswar; Visakhapatnam/Vizag; Vijayawada; Coimbatore; Madurai; Mysuru/Mysore; Mangaluru/Mangalore; Thiruvananthapuram/Trivandrum; Udaipur; Jodhpur; Kota; Ajmer; Dehradun; Gurugram/Gurgaon; Noida; Ghaziabad; Faridabad; Prayagraj/Allahabad; Ayodhya; Meerut; Nashik; Thane; Navi Mumbai; Aurangabad/Chhatrapati Sambhajinagar; Raipur; Jabalpur; Gwalior; Ujjain; Srinagar; Jammu; Shimla; Leh; Gangtok; Shillong; Imphal; Puri; Cuttack; Jamshedpur; Dhanbad; Gaya; Howrah; Siliguri; Gandhinagar; Bhavnagar; Jamnagar; Kozhikode/Calicut; Tiruchirappalli/Trichy; Salem; Tirupati; Warangal; Puducherry/Pondicherry; Hubballi/Hubli; Belagavi/Belgaum; Kolhapur; Solapur; Bikaner; Jaisalmer; Jalandhar; Patiala; Mathura; Aligarh; Haridwar; Rishikesh; Thrissur; Vellore; Anand; Bharuch",
    epic: "Tirunelveli; Nanded; Bilaspur; Asansol; Dibrugarh; Silchar; Aizawl; Kohima; Agartala; Itanagar; Port Blair/Sri Vijaya Puram",
  },

  // ---------- Day 21 ----------
  {
    q: "Name a Saif Ali Khan movie",
    common:
      "Hum Tum; Kal Ho Naa Ho/KHNH; Race; Dil Chahta Hai/DCH; Omkara; Cocktail; Hum Saath-Saath Hain/Hum Saath Saath Hain; Love Aaj Kal; Salaam Namaste; Tanhaji: The Unsung Warrior/Tanhaji; Parineeta",
    rare: "Race 2; Go Goa Gone; Agent Vinod; Main Khiladi Tu Anari; Ta Ra Rum Pum; Kurbaan; Bunty Aur Babli 2; Vikram Vedha; Adipurush; Devara: Part 1/Devara; Jawaani Jaaneman; Laal Kaptaan; Bazaar; Kaalakaandi; Chef; Rangoon; Phantom; Happy Ending; Humshakals; Bullett Raja; Aarakshan; Tashan; Kya Kehna; Kachche Dhaage; LOC Kargil; Being Cyrus; Eklavya: The Royal Guard; Dil Bechara; Bhoot Police; Jewel Thief; Om Shanti Om/OSO; Yeh Dillagi; Aashik Awara; Ek Hasina Thi; Thoda Pyaar Thoda Magic; Roadside Romeo; Kartavya; Haiwaan",
    epic: "",
  },
  {
    q: "Name a type of cheese",
    common:
      "Mozzarella; Cheddar; Parmesan/Parmigiano-Reggiano; Paneer; Cottage Cheese; Cream Cheese; Feta; Processed Cheese/Amul Cheese; Gouda",
    rare: "Swiss Cheese/Swiss; Ricotta; Brie; Blue Cheese; Camembert; Mascarpone; Goat Cheese; Emmental/Emmentaler; Halloumi; Provolone; Gorgonzola; Burrata; Monterey Jack; Pepper Jack; American Cheese; Gruyere; Edam; Pecorino/Pecorino Romano; Stilton; Roquefort; Manchego; Havarti; Colby; String Cheese; Cheese Slice; Chhena/Chenna; Colby Jack; Red Leicester; Boursin; Smoked Cheese; Bocconcini; Stracciatella",
    epic: "Kalari; Bandel; Kalimpong Cheese; Chhurpi/Churpi; Topli Paneer; Wensleydale; Limburger; Casu Marzu; Raclette; Taleggio; Fontina; Asiago; Quark; Jarlsberg",
  },
  {
    q: "Name a Pokemon",
    common:
      "Pikachu; Charizard; Bulbasaur; Squirtle; Charmander; Jigglypuff; Meowth; Mewtwo; Psyduck",
    rare: "Eevee; Snorlax; Gengar; Mew; Lucario; Greninja; Gyarados; Magikarp; Dragonite; Togepi; Raichu; Onix; Venusaur; Blastoise; Ivysaur; Wartortle; Charmeleon; Pidgeot; Pidgey; Pidgeotto; Butterfree; Caterpie; Rayquaza; Arceus; Groudon; Kyogre; Lugia; Ho-Oh; Articuno; Zapdos; Moltres; Vaporeon; Jolteon; Flareon; Umbreon; Espeon; Sylveon; Leafeon; Glaceon; Ditto; Alakazam; Abra; Machamp; Geodude; Cubone; Lapras; Dialga; Palkia; Giratina; Totodile; Chikorita; Cyndaquil; Treecko; Torchic; Mudkip; Piplup; Chimchar; Turtwig; Wobbuffet; Koffing; Weezing; Arbok; Ekans; Scyther; Tyranitar; Garchomp; Metagross; Blaziken; Sceptile; Infernape; Darkrai; Deoxys; Jirachi; Celebi; Vulpix; Ninetales; Growlithe; Arcanine; Haunter; Gastly; Clefairy; Vileplume; Mimikyu; Froakie; Rowlet; Gardevoir; Magnemite; Slowpoke; Staryu; Starmie; Pichu; Hitmonlee; Tauros; Zubat; Golbat; Crobat; Rattata",
    epic: "",
  },
  {
    q: "Name a Justin Bieber song",
    common:
      "Baby; Sorry; Love Yourself; Peaches; What Do You Mean?/What Do You Mean; Stay; Let Me Love You; Despacito; Ghost; Yummy",
    rare: "Never Say Never; Boyfriend; Beauty and a Beat; As Long as You Love Me; One Time; Company; Intentions; Cold Water; Where Are Ü Now/Where Are You Now; I Don't Care; Holy; Lonely; Anyone; Hold On; Daisies; Eenie Meenie; One Less Lonely Girl; Somebody to Love; U Smile; All Around the World; Confident; Mistletoe; Friends; I'm the One; No Brainer; Purpose; Children; Off My Face; As I Am; Heartbreaker; All That Matters; Die in Your Arms; Be Alright; That Should Be Me; Pray; Down to Earth; Common Denominator; Catching Feelings; Fall; Honest; Yukon; Go Baby; First Place; I'll Show You; Essence; 10,000 Hours; Habitual; Changes; Stuck with U; Monster; Home to Mama; Attention; Mark My Words; No Pressure; Nothing Like Us; Bad Day; Hailey; Deserve You",
    epic: "",
  },
  {
    q: "Name a US President",
    common:
      "Donald Trump/Trump; Barack Obama/Obama; Joe Biden/Biden; Abraham Lincoln/Lincoln; George Washington/Washington; Bill Clinton/Clinton; George W. Bush/Bush/George Bush; John F. Kennedy/JFK/Kennedy",
    rare: "Thomas Jefferson/Jefferson; Franklin D. Roosevelt/FDR/Franklin Roosevelt/Roosevelt; Theodore Roosevelt/Teddy Roosevelt; Richard Nixon/Nixon; Ronald Reagan/Reagan; Jimmy Carter/Carter; George H. W. Bush/Bush Senior/HW Bush; Woodrow Wilson/Wilson; Dwight D. Eisenhower/Eisenhower; Harry S. Truman/Truman/Harry Truman; Lyndon B. Johnson/LBJ/Lyndon Johnson; Andrew Jackson/Jackson; John Adams/Adams; Ulysses S. Grant/Grant; Herbert Hoover/Hoover; Gerald Ford/Ford; James Madison/Madison; James Monroe/Monroe; Andrew Johnson",
    epic: "John Quincy Adams/Quincy Adams; Martin Van Buren/Van Buren; William Henry Harrison; John Tyler/Tyler; James K. Polk/Polk; Zachary Taylor/Taylor; Millard Fillmore/Fillmore; Franklin Pierce/Pierce; James Buchanan/Buchanan; Rutherford B. Hayes/Hayes; James A. Garfield/Garfield; Chester A. Arthur/Chester Arthur; Grover Cleveland/Cleveland; Benjamin Harrison; William McKinley/McKinley; William Howard Taft/Taft; Warren G. Harding/Harding; Calvin Coolidge/Coolidge",
  },

  // ---------- Day 22 ----------
  {
    q: "Name an Anushka Sharma movie",
    common:
      "Rab Ne Bana Di Jodi/RNBDJ; PK; Sultan; Band Baaja Baaraat/BBB; Ae Dil Hai Mushkil/ADHM; NH10; Jab Tak Hai Jaan/JTHJ; Sanju; Dil Dhadakne Do",
    rare: "Jab Harry Met Sejal; Zero; Sui Dhaaga/Sui Dhaaga: Made in India; Pari; Phillauri; Ladies vs Ricky Bahl; Badmaash Company; Patiala House; Bombay Velvet; Matru Ki Bijlee Ka Mandola; Qala; Chakda 'Xpress/Chakda Xpress; Bulbbul",
    epic: "",
  },
  {
    q: "Name a dinosaur",
    common:
      "Tyrannosaurus/T-Rex/T Rex/Tyrannosaurus Rex/Trex; Triceratops; Velociraptor/Raptor; Stegosaurus; Brachiosaurus; Spinosaurus",
    rare: "Brontosaurus; Diplodocus; Ankylosaurus; Allosaurus; Pterodactyl/Pterodactylus/Pteranodon; Mosasaurus; Parasaurolophus; Dilophosaurus; Iguanodon; Gigantosaurus/Giganotosaurus; Carnotaurus; Megalosaurus; Gallimimus; Compsognathus/Compy; Indominus Rex; Argentinosaurus; Archaeopteryx; Utahraptor; Baryonyx; Oviraptor; Pachycephalosaurus; Apatosaurus; Therizinosaurus; Deinonychus",
    epic: "Rajasaurus; Indosuchus; Titanosaurus; Barapasaurus; Microraptor; Troodon; Carcharodontosaurus; Kentrosaurus; Plesiosaurus; Quetzalcoatlus; Indoraptor",
  },
  {
    q: "Name an NBA team",
    common:
      "Los Angeles Lakers/Lakers/LA Lakers; Golden State Warriors/Warriors/GSW; Chicago Bulls/Bulls; Miami Heat/Heat; Boston Celtics/Celtics; Cleveland Cavaliers/Cavaliers/Cavs",
    rare: "Brooklyn Nets/Nets; New York Knicks/Knicks; LA Clippers/Clippers/Los Angeles Clippers; Milwaukee Bucks/Bucks; Dallas Mavericks/Mavericks/Mavs; Phoenix Suns/Suns; Toronto Raptors/Raptors; Philadelphia 76ers/76ers/Sixers; Denver Nuggets/Nuggets; Houston Rockets/Rockets; San Antonio Spurs/Spurs; Oklahoma City Thunder/Thunder/OKC; Atlanta Hawks/Hawks; Orlando Magic/Magic",
    epic: "Detroit Pistons/Pistons; Indiana Pacers/Pacers; Charlotte Hornets/Hornets; Washington Wizards/Wizards; Memphis Grizzlies/Grizzlies; Minnesota Timberwolves/Timberwolves; New Orleans Pelicans/Pelicans; Sacramento Kings/Kings; Portland Trail Blazers/Trail Blazers/Blazers; Utah Jazz/Jazz; Seattle SuperSonics/SuperSonics/Sonics; New Jersey Nets; Vancouver Grizzlies; Charlotte Bobcats/Bobcats",
  },
  {
    q: "Name a Yo Yo Honey Singh song",
    common:
      "Brown Rang; Blue Eyes; Lungi Dance; Angreji Beat; Dheere Dheere; Love Dose; Desi Kalakaar; High Heels; Chaar Bottle Vodka/Char Botal Vodka; Millionaire; Party All Night",
    rare: "Lak 28 Kudi Da/Lakk 28 Kudi Da/28 Kudi Da; Dope Shope; Party on My Mind; Manali Trance; Aata Majhi Satakli; Aao Raja; Birthday Bash; Makhna; First Kiss; Loca; Saiyaan Ji; Dil Chori; Chote Chote Peg; Rangtaari; Sunny Sunny; One Bottle Down; Kalaastar; Gabru; Maniac; Jingle Bell; This Party Gettin Hot/This Party Getting Hot; Superman; Party With The Bhoothnath; Urvashi; Alcoholic; Shor Machega; Billo Tu Agg; Moscow Mashuka; Naagan; Kanne Vich Waaliyan; Bebo; Stardom; Get Up Jawani; Raat Jashan Di; Issey Kehte Hain Hip Hop; Bring Me Back; Yaar Bathere; Kudi Tu Butter; Jatt Mehkma; Lal Pari",
    epic: "",
  },
  {
    q: "Name a character from the Ramayana",
    common:
      "Ram/Rama/Lord Rama/Shri Ram; Sita/Seeta; Lakshman/Laxman/Lakshmana; Hanuman/Bajrangbali; Ravan/Ravana/Raavan",
    rare: "Bharat/Bharata; Shatrughna/Shatrughan; Dasharatha/Dashrath/Dasaratha; Kaikeyi; Kaushalya/Kausalya; Sumitra; Kumbhakarna/Kumbhkaran; Vibhishana/Vibhishan; Indrajit/Meghnad/Meghanada/Indrajeet; Surpanakha/Shurpanakha; Mandodari; Sugriva/Sugriv; Vali/Bali; Angada/Angad; Jambavan/Jamvant/Jambavantha; Jatayu; Shabari; Manthara; Maricha/Marich; Luv/Lava; Kush/Kusha; Valmiki; Janaka/Janak; Vashistha/Vasishtha; Vishwamitra/Vishvamitra; Urmila; Nala/Nal; Nila/Neel; Ahalya/Ahilya; Kevat/Guha",
    epic: "Sampati; Trijata; Tataka/Tadaka; Subahu; Khara; Dushana; Mandavi; Shrutakirti; Tara; Ruma; Akshayakumara; Atikaya; Prahasta; Malyavan; Sulochana; Shravan Kumar; Kabandha; Viradha; Surasa; Simhika; Lankini; Rishyasringa; Parashurama; Ahiravana; Makardhwaja; Agastya; Suparna",
  },

  // ---------- Day 23 ----------
  {
    q: "Name an Aishwarya Rai movie",
    common:
      "Devdas; Hum Dil De Chuke Sanam/HDDCS; Jodhaa Akbar; Dhoom 2; Taal; Guru; Mohabbatein; Ae Dil Hai Mushkil/ADHM; Josh; Robot/Enthiran",
    rare: "Ponniyin Selvan: I/Ponniyin Selvan/PS1/PS-1; Ponniyin Selvan: II/PS2/PS-2; Raavan; Guzaarish; Umrao Jaan; Bride and Prejudice/Balle Balle Amritsar to LA; Jazbaa; Sarbjit; Fanney Khan; Khakee; Kyun! Ho Gaya Na; Bunty Aur Babli; Sarkar Raj; Action Replayy; The Pink Panther 2/Pink Panther 2; Aur Pyaar Ho Gaya; Dhai Akshar Prem Ke; Hamara Dil Aapke Paas Hai; Raincoat; Shabd; Dil Ka Rishta; Kuch Naa Kaho; The Mistress of Spices; Provoked; The Last Legion; Iruvar; Jeans; Kandukondain Kandukondain; Chokher Bali; Aa Ab Laut Chalen; Albela; Raavanan",
    epic: "",
  },
  {
    q: "Name a fast food or restaurant chain",
    common:
      "McDonald's/McD/Mcdonalds; KFC; Domino's/Dominos; Pizza Hut; Burger King; Subway; Starbucks; Taco Bell; Haldiram's/Haldirams",
    rare: "Wendy's; Popeyes; Dunkin'/Dunkin Donuts; Krispy Kreme; Five Guys; Shake Shack; Chipotle; Papa John's; Chick-fil-A; Nando's; Barbeque Nation; Bikanervala; Wow! Momo/Wow Momo; Faasos; Behrouz Biryani; Cafe Coffee Day/CCD; Barista; Costa Coffee; Tim Hortons; Burger Singh; Jumboking/Jumbo King; Goli Vada Pav; Chaayos; Chai Point; Theobroma; Baskin-Robbins/Baskin Robbins; Naturals; Sagar Ratna; Saravana Bhavan; Social; Hard Rock Cafe; TGI Fridays/TGIF; Chili's; La Pino'z Pizza/La Pinoz; Carl's Jr.; In-N-Out Burger/In-N-Out/In N Out; Jollibee; Little Caesars; Panda Express; Third Wave Coffee; Blue Tokai; Mad Over Donuts; Keventers; Biryani By Kilo; Biryani Blues; Paradise Biryani/Paradise; Nirula's; Mainland China; Oven Story; Sweet Truth; Mojo Pizza; Pret A Manger/Pret; EatFit; Louis Burger; Leon's; Boba Bhai; Chai Sutta Bar; MBA Chai Wala; Giani's; Adyar Ananda Bhavan/A2B; Smokin' Joe's; Pizza Express; Yoshinoya; Greggs; Quiznos; Panera Bread; Applebee's; IHOP; Denny's; Olive Garden",
    epic: "US Pizza; Kake Di Hatti; Rolls Mania; Kolkata Biryani House; Garcia's; Wat-a-Burger; McCafe",
  },
  {
    q: "Name a board game",
    common:
      "Chess; Ludo; Snakes and Ladders/Saap Seedhi/Snake and Ladder; Monopoly; Carrom/Carrom Board; Scrabble; Business/Vyapar; Checkers/Draughts",
    rare: "Cluedo/Clue; Risk; Chinese Checkers; Pictionary; The Game of Life/Game of Life; Catan/Settlers of Catan; Battleship; Jenga; Trivial Pursuit; Backgammon; Codenames; Ticket to Ride; Taboo; Guess Who?; Connect Four/Connect 4; Othello/Reversi; Go; Scotland Yard; Sequence; Operation; Hungry Hungry Hippos; Mouse Trap; Mastermind; Pandemic; Carcassonne; Stratego; Candy Land; Sorry!; Uno; Rummikub; Azul; Wingspan; Secret Hitler; Dixit; Pachisi/Pachisi/Chaupar/Chausar; Cranium; Dungeons & Dragons/D&D; Tambola/Housie/Bingo; Tic Tac Toe; Boggle; Shogi; Mancala/Pallanguzhi; Splendor; Twister; The Resistance; 7 Wonders; Exploding Kittens",
    epic: "Ashta Chamma/Chowka Bara; Gyan Chaupar; Bagh Chal; Terraforming Mars; Gloomhaven; Agricola; Patchwork; Hive; Root; Nine Men's Morris; Aadu Puli Attam; Senet; Betrayal at House on the Hill; Diplomacy; Axis & Allies; Coup; Avalon",
  },
  {
    q: "Name a BTS song",
    common:
      "Dynamite; Butter; Boy With Luv; Permission to Dance; Fake Love; DNA; Blood Sweat & Tears; Idol; Spring Day",
    rare: "Mic Drop; Life Goes On; Black Swan; ON; Fire; Run; I Need U; My Universe; Save Me; Boy in Luv; No More Dream; Dope; Euphoria; Serendipity; Singularity; Epiphany; Mikrokosmos; Magic Shop; Go Go; Not Today; Yet to Come; Take Two; Film Out; Silver Spoon/Baepsae; Dionysus; Make It Right; Heartbeat; Pied Piper; Danger; War of Hormone; Just One Day; N.O; Butterfly; Young Forever; Anpanman; Airplane Pt. 2; Filter; My Time; Inner Child; Moon; Friends; Louder Than Bombs; Stay Gold; Lights; The Truth Untold; Swim; Best of Me; Sea; Savage Love; Waste It on Me; Telepathy; Dis-ease; Blue & Grey; Stigma; Lie; Reflection; Begin; Mama; Awake; Cypher Pt. 3; Tomorrow; We Are Bulletproof Pt. 2",
    epic: "",
  },
  {
    q: "Name a chemical element",
    common: "Oxygen; Hydrogen; Carbon; Nitrogen; Helium; Gold; Silver; Iron; Copper; Sodium",
    rare: "Zinc; Aluminium/Aluminum; Calcium; Potassium; Magnesium; Chlorine; Iodine; Fluorine; Phosphorus/Phosphorous; Sulfur/Sulphur; Silicon; Lithium; Neon; Argon; Mercury; Lead; Tin; Nickel; Platinum; Uranium; Titanium; Plutonium; Radium; Krypton; Xenon; Radon; Cobalt; Manganese; Chromium; Boron; Beryllium; Bromine; Tungsten; Barium; Arsenic; Cadmium",
    epic: "Scandium; Vanadium; Gallium; Germanium; Selenium; Rubidium; Strontium; Yttrium; Zirconium; Niobium; Molybdenum; Technetium; Ruthenium; Rhodium; Palladium; Indium; Antimony; Tellurium; Caesium/Cesium; Lanthanum; Cerium; Praseodymium; Neodymium; Promethium; Samarium; Europium; Gadolinium; Terbium; Dysprosium; Holmium; Erbium; Thulium; Ytterbium; Lutetium; Hafnium; Tantalum; Rhenium; Osmium; Iridium; Thallium; Bismuth; Polonium; Astatine; Francium; Actinium; Thorium; Protactinium; Neptunium; Americium; Curium; Berkelium; Californium; Einsteinium; Fermium; Mendelevium; Nobelium; Lawrencium; Rutherfordium; Dubnium; Seaborgium; Bohrium; Hassium; Meitnerium; Darmstadtium; Roentgenium; Copernicium; Nihonium; Flerovium; Moscovium; Livermorium; Tennessine; Oganesson",
  },

  // ---------- Day 24 ----------
  {
    q: "Name an Ayushmann Khurrana movie",
    common:
      "Vicky Donor; Andhadhun; Dream Girl; Badhaai Ho; Bala; Article 15; Dum Laga Ke Haisha; Bareilly Ki Barfi; Shubh Mangal Saavdhan",
    rare: "Shubh Mangal Zyada Saavdhan; Dream Girl 2; Gulabo Sitabo; Chandigarh Kare Aashiqui; Anek; Doctor G; An Action Hero; Meri Pyaari Bindu; Thamma; Bewakoofiyaan; Nautanki Saala!/Nautanki Saala; Hawaizaada; Pati Patni Aur Woh Do",
    epic: "",
  },
  {
    q: "Name a kind of dal or curry",
    common:
      "Dal Makhani; Butter Chicken/Murgh Makhani; Dal Tadka/Tadka Dal; Rajma; Chole/Chana Masala; Kadhi/Kadhi Pakora; Palak Paneer; Paneer Butter Masala; Dal Fry; Sambar; Moong Dal; Toor Dal/Arhar Dal",
    rare: "Masoor Dal; Chana Dal; Urad Dal/Kali Dal; Panchmel Dal/Panchratna Dal; Rogan Josh; Korma/Chicken Korma; Vindaloo; Kadai Paneer; Shahi Paneer; Matar Paneer; Malai Kofta; Aloo Matar; Aloo Gobi; Dum Aloo; Baingan Bharta; Chettinad Chicken/Chicken Chettinad; Fish Curry; Egg Curry; Prawn Curry; Goan Fish Curry; Laal Maas; Mutton Curry; Chicken Curry; Chicken Tikka Masala; Kadai Chicken; Handi Chicken; Nihari; Haleem; Keema/Keema Matar; Dal Dhokli; Gatte Ki Sabzi; Ker Sangri; Undhiyu; Sarson Ka Saag; Sev Tameta; Thai Green Curry/Green Curry; Thai Red Curry/Red Curry; Massaman Curry; Japanese Curry/Katsu Curry; Rasam; Lobia; Dal Bukhara; Langar Dal; Amti; Mix Veg/Mixed Vegetable; Bhindi Masala; Mushroom Masala; Chicken Kolhapuri; Misal; Kosha Mangsho; Macher Jhol; Dal Palak; Dalma; Sukhi Dal; Navratan Korma; Chicken Changezi; Methi Malai Matar; Soya Chaap Masala; Lasooni Palak; Aloo Curry; Paneer Tikka Masala; Kolhapuri; Xacuti; Kundan Kaliya; Varan",
    epic: "Cholar Dal; Bhatt Ki Churkani; Ghugni; Moilee; Cafreal; Sorpotel; Kuzhambu; Kootu; Salan/Mirchi Ka Salan; Pindi Chole; Chainsoo; Phaanu; Railway Mutton Curry; Dhansak; Safed Maas; Yakhni; Gushtaba; Rista; Chingri Malai Curry; Kala Chana; Panang Curry; Kadala Curry; Avial; Dal Baati; Bisi Bele Bath; Kulthi Dal; Gahat Dal; Matar Dal; Moth Dal; Mutton Rogan Josh; Maa Ki Dal; Osaman; Mooli Curry; Kaju Curry",
  },
  {
    q: "Name a video game",
    common:
      "GTA V/GTA 5/GTA/Grand Theft Auto/Grand Theft Auto V; PUBG/BGMI/PUBG Mobile/PUBG: Battlegrounds; Minecraft; Call of Duty/COD; Fortnite; FIFA; Free Fire; Candy Crush/Candy Crush Saga; Super Mario/Mario; Subway Surfers; Temple Run",
    rare: "Valorant; Counter-Strike/CS GO/CSGO/CS2; Among Us; Clash of Clans/COC; Clash Royale; Pokémon Go; Roblox; The Legend of Zelda/Zelda; Need for Speed/NFS; Assassin's Creed; God of War; Red Dead Redemption 2/RDR2/Red Dead Redemption; GTA San Andreas/San Andreas/Grand Theft Auto: San Andreas; GTA Vice City/Vice City/Grand Theft Auto: Vice City; Pac-Man; Tetris; Angry Birds; Asphalt 9/Asphalt; Elden Ring; Cyberpunk 2077/Cyberpunk; The Witcher 3/The Witcher/The Witcher 3: Wild Hunt; Uncharted; The Last of Us; Spider-Man/Marvel's Spider-Man; Tekken; Mortal Kombat; Street Fighter; WWE 2K/WWE Smackdown; Prince of Persia; Tomb Raider; Resident Evil; Halo; League of Legends/LOL; Dota 2/Dota; Overwatch; Apex Legends; Rocket League; The Sims; Hitman; Far Cry; Battlefield; Forza Horizon/Forza; Gran Turismo; Mario Kart; Contra; Sonic the Hedgehog/Sonic; Age of Empires; Fall Guys; Stumble Guys; Ludo King; Fruit Ninja; Hill Climb Racing; 8 Ball Pool; Brawl Stars; Genshin Impact; Stardew Valley; Animal Crossing; Terraria; Hollow Knight; Doom; Half-Life; Portal; Skyrim/The Elder Scrolls V: Skyrim; Fallout; Dark Souls; Sekiro; Ghost of Tsushima; Black Myth: Wukong; Hogwarts Legacy; It Takes Two; EA Sports FC/FC 25/FC 26; PES/Pro Evolution Soccer/eFootball; NBA 2K; Cricket 07/EA Cricket; Real Cricket; World Cricket Championship/WCC; Flappy Bird; Plants vs. Zombies; Duck Hunt; Road Rash; Hades; Baldur's Gate 3; Palworld; Rainbow Six Siege; Metal Gear Solid; Final Fantasy; Diablo; World of Warcraft/WOW; StarCraft; Warcraft; Watch Dogs; Max Payne; IGI/Project IGI",
    epic: "Undertale; Celeste; Cuphead; Limbo; Raji: An Ancient Epic; Outer Wilds; Disco Elysium; Journey; Earthbound; Katamari Damacy; Shadow of the Colossus; Bully; L.A. Noire; Sleeping Dogs; Dangerous Dave/Dave; Bounce; Snake; Bomberman; Galaga; Pong; Space Invaders; FAU-G; Takeshi's Castle",
  },
  {
    q: "Name a song by The Weeknd",
    common:
      "Blinding Lights; Starboy; Save Your Tears; Can't Feel My Face; The Hills; Die for You; One of the Girls; Earned It; I Feel It Coming",
    rare: "Call Out My Name; After Hours; Often; Heartless; In Your Eyes; Reminder; Popular; Is There Someone Else?; Party Monster; Moth to a Flame; Creepin'; Sao Paulo; Timeless; Cry for Me; Dancing in the Flames; Open Hearts; Wicked Games; High for This; House of Balloons; The Morning; Acquainted; In the Night; Secrets; Out of Time; Sacrifice; Take My Breath; Less Than Zero; Gasoline; Too Late; Hardest to Love; Faith; Snowchild; Pray for Me; Love Me Harder; Hurricane; Double Fantasy; Stargirl Interlude; Sidewalks; False Alarm; Six Feet Under; Tell Your Friends; Losers; Shameless; Prisoner; As You Are; Wasted Times; Try Me; Kiss Land; Belong to the World; Glass Table Girls; What You Need; Coming Down; Lost in the Fire; Hawái; K-Pop; Crew Love; Twenty Eight; Baptized in Fear",
    epic: "",
  },
  {
    q: "Name a national park or tiger reserve in India",
    common:
      "Jim Corbett/Corbett/Jim Corbett National Park; Ranthambore/Ranthambhore; Gir/Gir National Park/Gir Forest/Sasan Gir; Kaziranga; Sundarbans/Sunderbans; Bandipur; Kanha; Bandhavgarh",
    rare: "Tadoba/Tadoba Andhari; Periyar; Pench; Nagarhole/Nagarahole; Sariska; Sanjay Gandhi National Park/SGNP/Borivali National Park; Dudhwa; Panna; Rajaji; Silent Valley; Keoladeo/Bharatpur Bird Sanctuary/Keoladeo Ghana; Hemis; Manas; Satpura; Kuno; Bannerghatta; Mudumalai; Simlipal/Similipal; Eravikulam; Valley of Flowers; Great Himalayan National Park/Great Himalayan; Desert National Park; Blackbuck National Park/Velavadar; Betla; Marine National Park; Namdapha; Dachigam; Khangchendzonga; Nanda Devi; Bhadra; Kabini; Wayanad; Pilibhit; Nagarjunasagar; Kudremukh; Anamalai/Indira Gandhi National Park; Melghat; Guindy; Gorumara; Jaldapara; Buxa; Keibul Lamjao",
    epic: "",
  },

  // ---------- Day 25 ----------
  {
    q: "Name a Govinda movie",
    common:
      "Coolie No. 1; Partner; Hero No. 1; Raja Babu; Bade Miyan Chote Miyan; Aankhen; Haseena Maan Jaayegi; Saajan Chale Sasural; Bhagam Bhag; Jodi No. 1; Dulhe Raja",
    rare: "Deewana Mastana; Hadh Kar Di Aapne; Kunwara; Shola Aur Shabnam; Ilzaam; Hum; Naseeb; Anari No. 1; Banarasi Babu; Aunty No. 1; Raavan; Holiday/Holiday: A Soldier Is Never Off Duty; Kill Dil; Happy Ending; Rangeela Raja; Akhiyon Se Goli Maare; Kyo Kii... Main Jhuth Nahin Bolta; Joru Ka Ghulam; Pardesi Babu; Achanak; Life Partner; Salaam-e-Ishq; Swarg; Love 86; Khudgarz; Hatya; Jeete Hain Shaan Se; Maharaja; Gambler; Dulaara; Andolan; Taaqatwar; Billu Badshah; Ek Aur Ek Gyarah; Chal Chala Chal; Do Knot Disturb; Beti No. 1; Albela; Chhote Sarkar; Sandwich; Money Hai Toh Honey Hai; FryDay; Shikari; Khullam Khulla Pyaar Karen",
    epic: "",
  },
  {
    q: "Name a tree",
    common:
      "Mango/Aam; Neem; Banyan/Bargad/Vat; Peepal/Pipal/Sacred Fig; Coconut/Coconut Palm/Nariyal; Pine; Palm; Bamboo; Oak; Ashoka",
    rare: "Apple; Banana/Banana Tree; Guava; Teak/Sagwan; Sandalwood/Chandan; Gulmohar; Eucalyptus/Nilgiri; Maple; Christmas Tree/Fir; Tamarind/Imli; Jackfruit/Kathal; Jamun; Deodar/Cedar; Sheesham/Rosewood; Babool/Acacia/Kikar; Willow; Cherry Blossom/Cherry; Mahogany; Rubber/Rubber Tree; Cashew; Date Palm; Papaya; Lemon; Orange; Amla; Bael; Mahua; Palash; Birch; Redwood/Sequoia; Cypress; Baobab; Olive; Walnut; Almond; Chestnut; Spruce; Poplar; Elm; Ash; Beech; Arjuna/Arjun; Sal; Drumstick/Moringa; Champa; Amaltas; Silk Cotton/Semal; Kadamba/Kadam; Pomegranate; Litchi/Lychee; Chinar; Betel Nut/Areca/Supari; Magnolia; Jacaranda; Peach; Plum; Avocado; Fig; Chikoo/Sapota; Mulberry/Shahtoot; Balsa; Ebony; Mangrove; Juniper; Bodhi Tree; Rain Tree; Curry Leaf/Kadi Patta; Bottlebrush; Cannonball Tree; Hibiscus; Saptaparni; Parijat; Silver Oak; Ber; Custard Apple/Sitaphal",
    epic: "Dragon's Blood Tree; Bristlecone Pine; Ginkgo; Khejri; Karanj/Pongamia; Yew; Sycamore; Aspen; Monkey Puzzle; Kapok; Joshua Tree; Linden; Hawthorn; Larch; Rainbow Eucalyptus",
  },
  {
    q: "Name someone who has captained an IPL team",
    common:
      "MS Dhoni/Dhoni; Rohit Sharma/Rohit; Virat Kohli/Kohli; Hardik Pandya/Hardik; Shreyas Iyer; KL Rahul; Rishabh Pant/Pant; Gautam Gambhir/Gambhir; Shubman Gill/Gill; Sanju Samson/Sanju",
    rare: "Sachin Tendulkar/Sachin; Sourav Ganguly/Ganguly; Shane Warne/Warne; Adam Gilchrist/Gilchrist; Virender Sehwag/Sehwag; Yuvraj Singh/Yuvraj; Rahul Dravid/Dravid; Anil Kumble/Kumble; David Warner/Warner; Kane Williamson/Williamson; Steve Smith; Pat Cummins/Cummins; Faf du Plessis/Du Plessis; Ruturaj Gaikwad/Ruturaj; Rajat Patidar/Patidar; Ajinkya Rahane/Rahane; Suresh Raina/Raina; Shikhar Dhawan/Dhawan; Ravindra Jadeja/Jadeja; Axar Patel/Axar; Dinesh Karthik; Eoin Morgan/Morgan; Harbhajan Singh/Harbhajan; Ricky Ponting/Ponting; Brendon McCullum/McCullum; Kumar Sangakkara/Sangakkara; Mahela Jayawardene/Jayawardene; Kevin Pietersen/Pietersen; Zaheer Khan; VVS Laxman/Laxman; Daniel Vettori/Vettori; Glenn Maxwell/Maxwell; Ravichandran Ashwin/Ashwin; Mayank Agarwal; Shane Watson/Watson; Suryakumar Yadav/SKY; Krunal Pandya; Nitish Rana; Sam Curran; Bhuvneshwar Kumar; Aiden Markram/Markram; Riyan Parag; Kieron Pollard/Pollard; Jason Holder; JP Duminy",
    epic: "Shaun Pollock; Cameron White; Aaron Finch; Angelo Mathews; Ross Taylor; James Hopes; David Hussey; George Bailey; Karun Nair; Murali Vijay; David Miller; Darren Sammy; Dwayne Bravo; Parthiv Patel; Jacques Kallis; Nicholas Pooran; Manish Pandey; Jitesh Sharma; Rashid Khan",
  },
  {
    q: "Name an Atif Aslam song",
    common:
      "Tera Hone Laga Hoon; Pehli Nazar Mein; Tu Jaane Na; Jeene Laga Hoon; Aadat; Tajdar-e-Haram; Woh Lamhe/Woh Lamhe Woh Baatein; Dil Diyan Gallan; Doorie; Main Rang Sharbaton Ka",
    rare: "Jeena Jeena; Tera Hua; Piya O Re Piya; Bakhuda Tumhi Ho; Tu Chahiye; Le Ja Tu Mujhe; Khair Mangda; Gulabi Aankhen; Musafir; Main Agar; Pehli Dafa; O Saathi; Paniyon Sa; Dekhte Dekhte; Be Intehaan; Jab Koi Baat; Hona Tha Pyar; Kuch Is Tarah; Bheegi Yaadein; Tere Bin; Hum Kis Gali Ja Rahe Hain; Jal Pari; Toota Jo Kabhi Tara; Baarishein; O Meri Laila; Darasal; Zindagi Aa Raha Hoon Main; Tere Liye; Allah Duhai Hai; Rangreza; Humein Kya Hua; O Mere Khuda; Kadi Te Hans Bol; Mori Araj Suno; Rafta Rafta; Moonrise; Tere Sang Yaara; Maula; Raat; Meri Kahani; Aa Bhi Ja Sanam; Zindagi; Chod Gaye/Chor Gaye; Asma-ul-Husna; Wohi Khuda Hai; Pachtaoge; Ishq; Ehsaas; Mahi Ve; Yaqeen",
    epic: "",
  },
  {
    q: "Name a character from the Mahabharata",
    common:
      "Krishna/Lord Krishna; Arjuna/Arjun; Bhima/Bheem/Bhim; Draupadi/Panchali; Yudhishthira/Yudhishthir; Karna/Karan; Duryodhana/Duryodhan; Bhishma/Bhishm Pitamah/Bhishma Pitamah",
    rare: "Nakula/Nakul; Sahadeva/Sahadev; Kunti; Gandhari; Dhritarashtra; Dronacharya/Drona; Shakuni; Dushasana/Dushasan; Abhimanyu; Ashwatthama/Ashwathama; Eklavya/Ekalavya; Vidura/Vidur; Pandu; Madri; Balarama/Balram; Subhadra; Ghatotkacha/Ghatotkach; Sanjaya/Sanjay; Kripacharya/Kripa; Shikhandi; Drupada/Drupad; Jayadratha/Jayadrath; Uttara; Hidimba/Hidimbi; Satyavati; Vyasa/Ved Vyas; Parikshit; Shantanu; Ganga; Amba; Kichaka/Keechak; Jarasandha/Jarasandh; Kansa/Kans; Shishupala/Shishupal; Barbarika/Barbarik; Dhrishtadyumna; Rukmini; Radha; Vikarna; Indra; Surya; Ulupi; Chitrangada; Babruvahana; Ambika; Ambalika; Vasudeva; Devaki; Yashoda; Virata; Shalya; Satyaki; Hanuman; Adhiratha; Janamejaya; Shakuntala; Ganesha",
    epic: "",
  },

  // ---------- Day 26 ----------
  {
    q: "Name a Rajkummar Rao movie",
    common:
      "Stree; Stree 2; Newton; Bareilly Ki Barfi; Queen; Shahid; Srikanth; Kai Po Che!/Kai Po Che; Ludo; Badhaai Do",
    rare: "Trapped; Aligarh; CityLights/Citylights; Roohi; Hum Do Hamare Do; Monica, O My Darling/Monica O My Darling; Bheed; Mr. & Mrs. Mahi/Mr and Mrs Mahi; Vicky Vidya Ka Woh Wala Video; Bhool Chuk Maaf; Maalik; LSD: Love Sex Aur Dhokha/Love Sex Aur Dhokha/LSD; Ragini MMS; Gangs of Wasseypur/Gangs of Wasseypur - Part 2/Gangs of Wasseypur 2; Talaash; Judgementall Hai Kya; Made in China; Shaadi Mein Zaroor Aana; Behen Hogi Teri; Raabta; Dolly Ki Doli; Hamari Adhuri Kahani; Fanney Khan; Ek Ladki Ko Dekha Toh Aisa Laga; Omerta; The White Tiger; Chhalaang; Hit: The First Case/HIT; Bhediya; Guns & Gulaabs; Shaitan; Love Sonia; 5 Weddings; Rann; Bose: Dead/Alive; Toaster",
    epic: "",
  },
  {
    q: "Name a yoga pose (asana)",
    common:
      "Tadasana/Mountain Pose; Vrikshasana/Tree Pose; Padmasana/Lotus Pose; Shavasana/Corpse Pose/Savasana; Bhujangasana/Cobra Pose/Cobra; Surya Namaskar/Sun Salutation; Trikonasana/Triangle Pose; Downward Dog/Adho Mukha Svanasana/Downward Facing Dog; Vajrasana; Dhanurasana/Bow Pose",
    rare: "Balasana/Child's Pose; Sirsasana/Shirshasana/Headstand; Sarvangasana/Shoulder Stand; Halasana/Plough Pose; Chakrasana/Wheel Pose/Urdhva Dhanurasana; Virabhadrasana/Warrior Pose/Warrior; Setu Bandhasana/Bridge Pose/Setu Bandha; Naukasana/Boat Pose/Navasana; Sukhasana/Easy Pose; Mayurasana/Peacock Pose; Ustrasana/Camel Pose; Marjariasana/Cat Pose/Cat Cow; Paschimottanasana/Seated Forward Bend; Uttanasana; Bakasana/Crow Pose/Kakasana; Garudasana/Eagle Pose; Utkatasana/Chair Pose; Shalabhasana/Locust Pose; Matsyasana/Fish Pose; Pawanmuktasana/Pavanamuktasana/Wind Relieving Pose; Gomukhasana/Cow Face Pose; Ardha Matsyendrasana/Matsyendrasana; Natarajasana/Dancer Pose; Baddha Konasana/Butterfly Pose/Titli Asana; Handstand/Adho Mukha Vrksasana; Siddhasana; Plank/Phalakasana; Upward Dog/Urdhva Mukha Svanasana; Hanumanasana/Splits; Malasana/Garland Pose; Kapotasana/Pigeon Pose; Simhasana/Lion Pose; Tittibhasana/Firefly Pose; Chaturanga/Chaturanga Dandasana; Dandasana/Staff Pose; Janu Sirsasana; Makarasana/Crocodile Pose; Padahastasana; Happy Baby/Ananda Balasana; Side Plank/Vasisthasana; Veerasana/Virasana; Kukkutasana; Parivrtta Trikonasana; Viparita Karani",
    epic: "",
  },
  {
    q: "Name a character from Game of Thrones",
    common:
      "Jon Snow; Daenerys Targaryen/Daenerys/Khaleesi/Dany; Tyrion Lannister/Tyrion; Arya Stark/Arya; Cersei Lannister/Cersei; Sansa Stark/Sansa; Ned Stark/Eddard Stark; Joffrey Baratheon/Joffrey; Jaime Lannister/Jaime; Bran Stark/Bran; Khal Drogo; Night King/The Night King",
    rare: "Robb Stark/Robb; Catelyn Stark/Catelyn; Theon Greyjoy/Theon; Hodor; Brienne of Tarth/Brienne; The Hound/Sandor Clegane; The Mountain/Gregor Clegane; Petyr Baelish/Littlefinger; Varys/Lord Varys; Melisandre/The Red Woman; Stannis Baratheon/Stannis; Samwell Tarly/Sam/Samwell; Gilly; Ygritte; Tormund Giantsbane/Tormund; Margaery Tyrell/Margaery; Olenna Tyrell/Olenna; Tywin Lannister/Tywin; Ramsay Bolton/Ramsay/Ramsay Snow; Roose Bolton; Oberyn Martell/Oberyn; Ellaria Sand; Jorah Mormont/Jorah; Missandei; Grey Worm; Bronn; Davos Seaworth/Davos; Gendry; Robert Baratheon; Renly Baratheon/Renly; Viserys Targaryen/Viserys; Rickon Stark/Rickon; Tommen Baratheon/Tommen; Myrcella Baratheon/Myrcella; Lyanna Mormont; Podrick Payne/Podrick; High Sparrow; Jaqen H'ghar; Yara Greyjoy/Yara; Euron Greyjoy/Euron; Balon Greyjoy; Walder Frey; Shireen Baratheon/Shireen; Drogon; Rhaegal; Viserion; Ghost; Nymeria; Summer; Beric Dondarrion; Thoros of Myr/Thoros; Daario Naharis/Daario; Loras Tyrell/Loras; Qyburn; Maester Aemon; Lysa Arryn; Osha; Meera Reed; Jojen Reed; Hot Pie; Mance Rayder; Alliser Thorne; Olly; Jeor Mormont; Lancel Lannister; Shae; Talisa/Talisa Maegyr; Edmure Tully; Septa Unella; Benjen Stark; Lyanna Stark; Rhaegar Targaryen; Syrio Forel; Grand Maester Pycelle/Pycelle; The Waif",
    epic: "",
  },
  {
    q: "Name a Billie Eilish song",
    common:
      "Bad Guy; Lovely; Birds of a Feather; Ocean Eyes; Happier Than Ever; What Was I Made For?; Everything I Wanted; When the Party's Over",
    rare: "Lunch; Wildflower; Bury a Friend; Therefore I Am; No Time to Die; Chihiro; Skinny; The Greatest; Idontwannabeyouanymore; Bellyache; You Should See Me in a Crown; All the Good Girls Go to Hell; I Love You; Xanny; My Strange Addiction; Ilomilo; Listen Before I Go; My Future; Your Power; Lost Cause; NDA; Male Fantasy; Getting Older; Halley's Comet; TV; The 30th; L'Amour de Ma Vie; The Diner; Bittersuite; Blue; Hostage; Watch; Copycat; Come Out and Play; Wish You Were Gay; 8; Goodbye; Oxytocin; I Didn't Change My Number; Billie Bossa Nova; Guess; Six Feet Under; My Boy; Party Favor; Bored; Not My Responsibility; Overheated; Everybody Dies; Goldwing; Lo Vas a Olvidar; Never Felt So Alone; Hotline Bling",
    epic: "&Burn; Bitches Broken Hearts; When I Was Older; She's Broken; Fingers Crossed",
  },
  {
    q: "Name a currency",
    common:
      "Rupee/Indian Rupee; Dollar/US Dollar; Euro; Pound/Pound Sterling/British Pound; Yen/Japanese Yen; Dirham/UAE Dirham; Yuan/Renminbi/Chinese Yuan",
    rare: "Dinar/Kuwaiti Dinar; Riyal/Saudi Riyal; Ruble/Rouble/Russian Ruble; Taka; Baht/Thai Baht; Won/South Korean Won; Ringgit; Rupiah; Peso/Mexican Peso; Franc/Swiss Franc; Rand; Lira/Turkish Lira; Canadian Dollar; Australian Dollar; Singapore Dollar; Pakistani Rupee; Sri Lankan Rupee; Nepalese Rupee; Krona/Swedish Krona; Real/Brazilian Real; Dong; Shekel; Bitcoin; Krone/Norwegian Krone/Danish Krone; Zloty; Shilling; Naira; Kyat; Afghani; Hong Kong Dollar; New Zealand Dollar; Ngultrum; Rufiyaa; Omani Rial; Qatari Riyal; Bahraini Dinar; Egyptian Pound; Cedi; Birr; Forint; Koruna; Hryvnia; Mauritian Rupee; Philippine Peso",
    epic: "Lempira; Quetzal; Guarani; Bolivar; Boliviano; Colon; Cordoba; Gourde; Kwacha; Kwanza; Leu; Lev; Lek; Lari; Dram; Manat; Tenge; Som; Somoni; Tugrik/Togrog; Kip; Riel; Pataca; Metical; Ariary; Dalasi; Leone; Pula; Loti; Lilangeni; Nakfa; Ouguiya; Paʻanga; Tala; Vatu; Kina; Sol; Balboa; CFA Franc; Dobra; Escudo; Denar",
  },

  // ---------- Day 27 ----------
  {
    q: "Name a Vicky Kaushal movie",
    common:
      "Uri: The Surgical Strike/Uri; Masaan; Sanju; Raazi; Sam Bahadur; Chhaava; Sardar Udham; Bad Newz; Zara Hatke Zara Bachke; Manmarziyaan",
    rare: "Dunki; Bhoot – Part One: The Haunted Ship/Bhoot; Govinda Naam Mera; The Great Indian Family; Raman Raghav 2.0; Lust Stories; Love Per Square Foot; Love & War; Zubaan; Bombay Velvet; Gangs of Wasseypur; Almost Pyaar with DJ Mohabbat; Mahavatar; Luv Shuv Tey Chicken Khurana",
    epic: "",
  },
  {
    q: "Name a fish",
    common:
      "Shark; Goldfish; Salmon; Tuna; Rohu; Pomfret; Dolphin; Clownfish/Nemo; Surmai/Kingfish; Hilsa/Ilish",
    rare: "Catla/Katla; Mackerel/Bangda; Sardine; Piranha; Catfish; Eel; Stingray/Ray; Jellyfish; Seahorse; Starfish; Betta/Fighting Fish/Fighter Fish; Guppy; Angelfish; Cod; Trout; Basa; Tilapia; Bombay Duck/Bombil; Carp; Swordfish; Pufferfish/Puffer Fish; Barracuda; Snapper/Red Snapper; Anchovy; Whale Shark; Great White Shark; Hammerhead Shark; Blue Tang/Dory; Koi; Flying Fish; Sea Bass; Halibut; Haddock; Herring; Barramundi/Bhetki; Prawn; Crab; Mrigal; Magur; Singhi; Mahseer; Tetra/Neon Tetra; Molly; Oscar; Arowana; Lionfish; Anglerfish; Sole; Rainbow Trout; Tiger Shark; Bull Shark; Manta Ray; Grouper/Hamour; Pearl Spot/Karimeen; Rawas/Indian Salmon; Silver Carp; Gourami; Parrotfish; Swordtail; Zebrafish; Monkfish; Marlin; Sailfish; Sturgeon; Perch; Pike; Sunfish/Mola Mola; Electric Eel; Flounder; Turbot; Whale; Pabda; Tengra; Koi Maach; Murrel; Black Moor; Discus; Plecostomus/Suckerfish; Milkfish; Bream; Mullet",
    epic: "Coelacanth; Blobfish; Lungfish; Goblin Shark; Lamprey; Gulper Eel; Oarfish; Stonefish; Mudskipper; Remora; Archerfish; Snakehead",
  },
  {
    q: "Name a mobile phone brand (past or present)",
    common:
      "Apple/iPhone; Samsung; OnePlus; Xiaomi/Mi; Vivo; Oppo; Realme; Nokia; Redmi; Motorola/Moto",
    rare: "Google/Google Pixel/Pixel; Nothing; Micromax; Lava; BlackBerry; Sony/Sony Ericsson; HTC; LG; Poco; iQOO; Honor; Huawei; Karbonn; Asus; Infinix; Tecno; Itel; Lenovo; Jio/JioPhone; Intex; Spice; Gionee; Panasonic; Siemens; Alcatel; Meizu; ZTE; Coolpad; LeEco; Celkon; iBall; Videocon; Xolo; YU; Acer; HP; Philips; Microsoft/Lumia; Palm; Nubia; CMF; Reliance; Onida; Maxx; Zen; Lyf; Vertu; HMD/HMD Global; Black Shark; Fairphone; Ai+; Essential",
    epic: "10.or; Smartron; Wickedleak; Lemon; Benq; Sagem; Creo; Freedom 251; Ringing Bells; O2; Nextbit; Dell; Swipe; Obi Worldphone; Wing; Kenxinda",
  },
  {
    q: "Name an Ariana Grande song",
    common:
      "Thank U, Next; 7 Rings; Side to Side; Problem; Into You; Positions; No Tears Left to Cry; We Can't Be Friends; Bang Bang; Break Free; One Last Time",
    rare: "Dangerous Woman; God Is a Woman; Yes, And?; Break Up with Your Girlfriend, I'm Bored/Break Up with Your Girlfriend; 34+35; Rain on Me; Stuck with U; Love Me Harder; The Way; Santa Tell Me; Boyfriend; Breathin; Everyday; Moonlight; Honeymoon Avenue; Baby I; Right There; Focus; Be Alright; Touch It; Greedy; Imagine; Needy; NASA; Ghostin; Bloodline; Fake Smile; In My Head; Goodnight n Go; R.E.M; The Light Is Coming; Sweetener; Get Well Soon; Pete Davidson; POV; Motive; Off the Table; Safety Net; Obvious; Shut Up; Just Like Magic; West Side; Nasty; My Hair; Love Language; Bye; Supernatural; Eternal Sunshine; The Boy Is Mine; True Story; Don't Wanna Break Up Again; Imperfect for You; Ordinary Things; Twilight Zone; Warm; Dandelion; Past Life; Defying Gravity; Popular; Tattooed Heart; Piano; Daydreamin'; Almost Is Never Enough; Put Your Hearts Up; Be My Baby; Why Try; Just a Little Bit of Your Heart; My Everything; Hands on Me; Best Mistake; Beauty and the Beast; Save Your Tears; Die for You; Met Him Last Night; Monopoly; Last Christmas; Winter Things; December",
    epic: "",
  },
  {
    q: "Name a Bharat Ratna recipient",
    common:
      "Sachin Tendulkar/Sachin; APJ Abdul Kalam/Abdul Kalam/Kalam; Lata Mangeshkar; Mother Teresa; Atal Bihari Vajpayee/Vajpayee; Jawaharlal Nehru/Nehru; Indira Gandhi; BR Ambedkar/Ambedkar/Dr Ambedkar",
    rare: "Rajiv Gandhi; Sardar Vallabhbhai Patel/Sardar Patel/Vallabhbhai Patel; CV Raman; Nelson Mandela/Mandela; Amartya Sen; JRD Tata; Pranab Mukherjee; Lal Krishna Advani/LK Advani/Advani; Satyajit Ray; Bismillah Khan/Ustad Bismillah Khan; Ravi Shankar/Pandit Ravi Shankar; Bhimsen Joshi; MS Subbulakshmi; Bhupen Hazarika; CNR Rao; MS Swaminathan; PV Narasimha Rao/Narasimha Rao; Charan Singh/Chaudhary Charan Singh; Karpoori Thakur; Madan Mohan Malaviya; Lal Bahadur Shastri; Sarvepalli Radhakrishnan/S Radhakrishnan/Radhakrishnan; Rajendra Prasad; Zakir Husain; Morarji Desai; MG Ramachandran/MGR; Abul Kalam Azad/Maulana Azad; Nanaji Deshmukh; Vinoba Bhave; C Rajagopalachari/Rajagopalachari/Rajaji; M Visvesvaraya/Visvesvaraya; VV Giri; K Kamaraj/Kamaraj; Jayaprakash Narayan",
    epic: "Bhagwan Das; Govind Ballabh Pant; Dhondo Keshav Karve/DK Karve; Bidhan Chandra Roy/BC Roy; Purushottam Das Tandon; Pandurang Vaman Kane/PV Kane; Khan Abdul Ghaffar Khan/Frontier Gandhi; Gulzarilal Nanda; Aruna Asaf Ali; C Subramaniam/Chidambaram Subramaniam; Gopinath Bordoloi",
  },

  // ---------- Day 28 ----------
  {
    q: "Name a Madhuri Dixit movie",
    common:
      "Hum Aapke Hain Koun..!/Hum Aapke Hain Koun/HAHK; Dil To Pagal Hai/DTPH; Devdas; Tezaab; Saajan; Beta; Khalnayak; Dil; Bhool Bhulaiyaa 3; Kalank",
    rare: "Ram Lakhan; Raja; Koyla; Aaja Nachle; Dedh Ishqiya; Gulaab Gang; Total Dhamaal; Pukar; Parinda; Tridev; Anjaam; Mrityudand; Lajja; Yeh Raaste Hain Pyaar Ke; Hum Tumhare Hain Sanam; Aarzoo; Thanedaar; Kishen Kanhaiya; Prem Granth; Maja Ma; Abodh; Bucket List; Yaraana; Gaja Gamini; Bade Miyan Chote Miyan; Wajood; Prem Pratigyaa; Dayavan; Rajkumar; Sangeet; Yeh Jawaani Hai Deewani/YJHD; 100 Days; Mahaanta; Phool; Pratikar; Izzatdaar; Khel; Prahaar; Zindagi Ek Jua; Mohabbat; Sailaab; Jamai Raja; Deewana Mujh Sa Nahin; Jeevan Ek Sanghursh; Dil Tera Aashiq",
    epic: "",
  },
  {
    q: "Name a kind of soup",
    common:
      "Tomato Soup/Tomato; Manchow Soup/Manchow; Hot and Sour Soup/Hot and Sour/Hot n Sour; Sweet Corn Soup/Sweet Corn/Corn Soup; Chicken Soup/Chicken; Mushroom Soup/Cream of Mushroom/Mushroom; Vegetable Soup/Veg Soup/Mix Veg",
    rare: "Minestrone; Lentil Soup/Dal Soup; Pumpkin Soup/Pumpkin; Spinach Soup/Palak Soup; Broccoli Soup/Broccoli/Broccoli Cheddar; French Onion Soup/Onion Soup; Wonton Soup/Wonton; Ramen; Pho; Tom Yum/Tom Yum Soup; Tom Kha; Miso Soup/Miso; Clear Soup/Veg Clear Soup; Thukpa; Lemon Coriander Soup/Lemon Coriander; Laksa; Potato Soup/Leek and Potato; Mutton Soup/Paya/Mutton Shorba/Mutton Paya; Tomato Basil Soup/Tomato Basil; Tomato Shorba/Shorba; Clam Chowder/Chowder; Noodle Soup/Chicken Noodle Soup; Carrot Soup/Carrot; Bone Broth/Broth; Gazpacho; Peanut Soup; Pea Soup/Green Pea Soup; Mulligatawny; Rasam; Beetroot Soup/Borscht; Egg Drop Soup; Seafood Soup; Bouillabaisse; Goulash; Chicken Clear Soup; Drumstick Soup; Udon; Dumpling Soup/Momo Soup/Jhol Momo; Khow Suey; Talumein Soup; Burnt Garlic Soup; Corn Chowder; Cauliflower Soup; Crab Soup; Fish Soup; Prawn Soup; Lobster Bisque/Bisque; Asparagus Soup; Black Bean Soup; Cabbage Soup; Celery Soup; Lauki Soup; Moong Dal Soup; Turkey Soup; Almond Soup; Barley Soup; Garlic Soup; Knorr; Maggi",
    epic: "Vichyssoise; Gumbo; Ajiaco; Harira; Caldo Verde; Menudo; Pozole; Sinigang; Kimchi Jjigae/Kimchi Soup; Shark Fin Soup; Bird's Nest Soup; Alphabet Soup; Stone Soup; Cock-a-leekie; Yakhni; Ukadiche Kalvan; Aush",
  },
  {
    q: "Name a country that has played in the men's football World Cup",
    common:
      "Brazil; Argentina; Germany/West Germany; France; Spain; Portugal; England; Italy; Netherlands/Holland; Croatia",
    rare: "Belgium; Uruguay; Mexico; Japan; South Korea/Korea; USA/United States/America; Morocco; Qatar; Saudi Arabia; Australia; Switzerland; Colombia; Chile; Poland; Denmark; Sweden; Russia/Soviet Union/USSR; Nigeria; Ghana; Senegal; Cameroon; South Africa; Egypt; Iran; Canada; Serbia/Yugoslavia/Serbia and Montenegro; Ecuador; Peru; Paraguay; Costa Rica; Ivory Coast/Cote d'Ivoire; Tunisia; Algeria; Greece; Turkey/Turkiye; Wales; Scotland; Ireland/Republic of Ireland; Norway; Austria; Hungary; Czech Republic/Czechoslovakia/Czechia; Ukraine; Romania; New Zealand; Iceland; Uzbekistan; Jordan; Curacao; Cape Verde/Cabo Verde",
    epic: "Bulgaria; Honduras; Jamaica; Panama; Trinidad and Tobago; Haiti; El Salvador; Cuba; Dutch East Indies/Indonesia; Zaire/DR Congo; Angola; Togo; Kuwait; Iraq; UAE/United Arab Emirates; China; North Korea; Israel; Bolivia; Slovenia; Slovakia; Bosnia and Herzegovina/Bosnia; Northern Ireland; East Germany",
  },
  {
    q: "Name a KK song",
    common:
      "Pal/Hum Rahein Ya Na Rahein Kal; Yaaron/Yaaron Dosti; Tadap Tadap; Khuda Jaane; Zara Sa; Ankhon Mein Teri/Aankhon Mein Teri/Ajab Si; Tu Hi Meri Shab Hai; Dil Ibaadat; Kya Mujhe Pyaar Hai",
    rare: "Alvida; Labon Ko; Awarapan Banjarapan; O Meri Jaan; Beete Lamhein; Haan Tu Hai; Tu Jo Mila; Zindagi Do Pal Ki; Dus Bahane; Koi Kahe Kehta Rahe; Chhod Aaye Hum; Sach Keh Raha Hai; Dola Re Dola; Tujhe Sochta Hoon; Mera Pehla Pehla Pyaar; Main Kya Hoon; I Am in Love; Soniye; Mujhe Kucch Kehna Hai; It's the Time to Disco; Bardaasht; Maine Dil Se Kaha; Kabhi Khushboo; Abhi Abhi; Piya Aaye Na; Tune Maari Entriyaan; Aashayein; Gori Gori; Desi Boyz/Make Some Noise for the Desi Boyz; Ding Dong; Guzarish; Tu Aashiqui Hai; Dil Kyun Yeh Mera; O Humdum Soniyo Re; Bas Ek Pal; Aap Ki Dua; Teri Yaadon Mein; Sajde/Sajde Kiye; Mat Aazma Re; Jeetne Ke Liye; Hai Junoon",
    epic: "",
  },
  {
    q: "Name a musical instrument",
    common:
      "Guitar; Piano; Violin; Drums/Drum/Drum Set; Flute/Bansuri; Tabla; Sitar; Keyboard; Harmonium; Saxophone/Sax; Trumpet",
    rare: "Dholak; Dhol; Ukulele; Veena; Harmonica/Mouth Organ; Cello; Clarinet; Shehnai; Sarangi; Santoor; Sarod; Mridangam; Tambourine; Triangle; Xylophone; Harp; Bass/Bass Guitar; Electric Guitar; Accordion; Banjo; Trombone; Tuba; Bagpipes/Bagpipe; Oboe; Synthesizer; Double Bass; Viola; Recorder; French Horn/Horn; Ghatam; Tanpura; Ektara; Nagara/Nagada; Damru; Kanjira; Manjira; Cymbals/Cymbal; Bongo/Bongos; Cajon; Djembe; Maracas; Mandolin; Organ; Conch/Shankh; Nadaswaram; Chenda; Pakhawaj; Been/Pungi; Kazoo; Congas/Conga; Gong; Bell; Lute; Bassoon; Piccolo; Acoustic Guitar; Tutari; Khol; Swarmandal; Jal Tarang; Morsing; Rabab/Rubab; Dilruba; Esraj; Khartal; Dafli/Daf/Duff; Ghungroo; Glockenspiel; Marimba; Kalimba; Didgeridoo; Hang/Handpan; Theremin; Timpani; Whistle; Tasha; Surbahar; Cowbell; Lyre; Pan Flute; Vuvuzela; Idakka; Tumbi; Algoza; Steelpan; Octapad; Bugle",
    epic: "",
  },

  // ---------- Day 29 ----------
  {
    q: "Name a Shraddha Kapoor movie",
    common:
      "Aashiqui 2; Stree; Stree 2; Ek Villain; Haider; Chhichhore; ABCD 2; Half Girlfriend; Saaho; Tu Jhoothi Main Makkaar/TJMM; Baaghi",
    rare: "Baaghi 3; Street Dancer 3D; Teen Patti; Luv Ka The End; Rock On 2; OK Jaanu; Haseena Parkar; Batti Gul Meter Chalu; Bhediya; Gori Tere Pyaar Mein; Ungli; A Flying Jatt; Nawabzaade; Eetha",
    epic: "",
  },
  {
    q: "Name a clothing or shoe brand",
    common:
      "Nike; Adidas; Puma; Zara; H&M/H and M; Levi's/Levis; Gucci; Bata; Allen Solly; Louis Philippe; Raymond; Zudio",
    rare: "Reebok; Skechers; New Balance; Converse; Vans; Crocs; Louis Vuitton/LV; Prada; Versace; Armani; Dior; Chanel; Burberry; Balenciaga; Hermes; Ralph Lauren/Polo; Tommy Hilfiger; Calvin Klein; Lacoste; US Polo Assn./US Polo; Uniqlo; Gap; Forever 21; Mango; Marks & Spencer/M&S; Superdry; Jack & Jones; Vero Moda; Only; Van Heusen; Peter England; Park Avenue; Pantaloons; Westside; Max; Lifestyle; FabIndia; Biba; W; Manyavar; Wrangler; Lee; Pepe Jeans; Flying Machine; Spykar; Killer; Mufti; Roadster; HRX; Decathlon; Under Armour; Fila; Asics; Campus; Sparx; Red Tape; Woodland; Liberty; Paragon; Relaxo; Hush Puppies; Metro; Mochi; Clarks; Birkenstock; Air Jordan/Jordan; Yeezy; Supreme; Off-White; Fendi; Givenchy; Valentino; Dolce & Gabbana/D&G; Hugo Boss/Boss; Michael Kors; Coach; Guess; Diesel; Jockey; Victoria's Secret; Shein; Urbanic; Bewakoof; The Souled Store/Souled Store; Snitch; Bonkers Corner; Zivame; Rupa; Amul Macho; Lux Cozi; Dollar; Aeropostale; Hollister; Abercrombie & Fitch; American Eagle; Bershka; Pull & Bear; Stradivarius; Massimo Dutti; COS; Timberland; Dr. Martens; The North Face/North Face; Patagonia; Columbia; Champion; Aldo; Steve Madden; Jimmy Choo; Christian Louboutin/Louboutin; Balmain; Moncler; Canada Goose; Yves Saint Laurent/YSL/Saint Laurent; Bottega Veneta; Miu Miu; Sabyasachi; Manish Malhotra; Anita Dongre; Ritu Kumar; Global Desi; AND; Aurelia; Libas; Monte Carlo; Blackberrys; Arrow; Wills Lifestyle; John Players; Being Human; Wrogn; Lululemon; Umbro; Kappa; Lotto; Onitsuka Tiger; On/On Running; Hoka; Primark; ASOS; Boohoo; Fossil; Trends; Reliance Trends; Yousta; Comet; Neeman's",
    epic: "",
  },
  {
    q: "Name an anime (show or film)",
    common:
      "Naruto/Naruto Shippuden; One Piece; Dragon Ball Z/DBZ/Dragon Ball; Death Note; Attack on Titan/AOT; Demon Slayer/Kimetsu no Yaiba; Pokemon; Doraemon; Shin Chan/Shinchan/Crayon Shin-chan; Jujutsu Kaisen/JJK; Your Name",
    rare: "One Punch Man; My Hero Academia/MHA; Bleach; Hunter x Hunter/HxH; Fullmetal Alchemist/Fullmetal Alchemist: Brotherhood; Tokyo Ghoul; Spirited Away; Solo Leveling; Chainsaw Man; Black Clover; Spy x Family; Haikyuu!!/Haikyuu; Blue Lock; Code Geass; Steins Gate; Vinland Saga; Sword Art Online/SAO; Fairy Tail; Beyblade; Ninja Hattori/Ninja Hattori-kun; Perman; Kiteretsu; Yu-Gi-Oh!/Yu Gi Oh; Digimon; Sailor Moon; Cowboy Bebop; Neon Genesis Evangelion/Evangelion; JoJo's Bizarre Adventure/JoJo; Mob Psycho 100; Dr. Stone; Tokyo Revengers; My Neighbor Totoro/Totoro; Howl's Moving Castle; Princess Mononoke; Weathering with You; Suzume; A Silent Voice; Grave of the Fireflies; Your Lie in April; Violet Evergarden; Boruto/Boruto: Naruto Next Generations; Dragon Ball Super; Baki; Monster; Assassination Classroom; Oshi no Ko; Frieren/Frieren: Beyond Journey's End; Dandadan/Dan Da Dan; Kaiju No. 8; Seven Deadly Sins/The Seven Deadly Sins; Berserk; Akira; Ghost in the Shell; Parasyte; Erased; Horimiya; Toradora!/Toradora; Kaguya-sama: Love Is War/Kaguya-sama; Re:Zero; Overlord; That Time I Got Reincarnated as a Slime; Death Parade; Cyberpunk: Edgerunners/Edgerunners; Gintama; Slam Dunk; Detective Conan/Case Closed; Inuyasha; Ranma ½/Ranma 1/2; Kiki's Delivery Service; Ponyo; Castle in the Sky; The Boy and the Heron; 5 Centimeters per Second; Food Wars!/Food Wars; Fire Force; Soul Eater; Noragami; Black Butler; Angel Beats!/Angel Beats; Clannad; Samurai Champloo; Hellsing; Trigun; Bakugan; Cardcaptor Sakura; Captain Tsubasa; Record of Ragnarok; Hell's Paradise; Mushoku Tensei; No Game No Life; Ouran High School Host Club; Fruits Basket; Sakamoto Days; The Apothecary Diaries; Darling in the Franxx; Durarara!!; Psycho-Pass; Made in Abyss; The Promised Neverland; Bungo Stray Dogs; Perfect Blue; Paprika; Hajime no Ippo; Yu Yu Hakusho; Astro Boy; Speed Racer; Obocchama-kun; Ultimate Muscle; Idaten Jump; Hagemaru; Kochikame; Gakuen Babysitters; Devilman Crybaby; Nana; Banana Fish",
    epic: "",
  },
  {
    q: "Name a Drake song",
    common:
      "God's Plan; Hotline Bling; One Dance; In My Feelings; Started from the Bottom; Passionfruit; Nonstop; Toosie Slide; Rich Flex; Nokia; Laugh Now Cry Later",
    rare: "Nice for What; Hold On, We're Going Home/Hold On We're Going Home; Headlines; Take Care; Marvin's Room/Marvins Room; Best I Ever Had; Controlla; Too Good; Money in the Grave; Life Is Good; Way 2 Sexy; Jimmy Cooks; Massive; First Person Shooter; IDGAF; Slime You Out; Search & Rescue; Family Matters; Energy; Know Yourself; 0 to 100/The Catch Up/0 to 100; Back to Back; Jumpman; Sicko Mode; Work; Fake Love; Portland; Teenage Fever; Emotionless; Mob Ties; I'm Upset; Don't Matter to Me; Chicago Freestyle; Pain 1993; War; Pop Style; Hype; Views; Feel No Ways; Child's Play; Pound Cake; Worst Behavior; From Time; Too Much; Furthest Thing; Crew Love; The Motto; HYFR; Over; Find Your Love; Fancy; Forever; Miss Me; Legend; 10 Bands; Jungle; Girls Want Girls; Knife Talk; Champagne Poetry; Fair Trade; Falling Back; Sticky; Calling My Name; Spin Bout U; Virginia Beach; Gimme a Hug; What Did I Miss?; Die Trying; You Broke My Heart; Gyalchester; Signs; Do Not Disturb; Diplomatic Immunity; Blessings; No Guidance; Wants and Needs; What's Next; Lemon Pepper Freestyle; Which One; Dog House",
    epic: "",
  },
  {
    q: "Name an Indian dance form",
    common:
      "Bharatanatyam; Kathak; Bhangra; Garba; Kathakali; Odissi; Kuchipudi; Dandiya/Dandiya Raas; Ghoomar; Lavani",
    rare: "Mohiniyattam; Manipuri/Manipuri Dance; Sattriya; Bihu; Giddha; Chhau/Chau; Kalbelia; Yakshagana; Bollywood; Koli/Koli Dance; Raas/Raas Leela/Raslila; Kummi; Karakattam; Tamasha; Nautanki; Theyyam; Rouf; Cheraw/Bamboo Dance; Mayurbhanj Chhau; Purulia Chhau; Jhumar; Kolattam; Thiruvathira/Thiruvathirakali; Gotipua; Dollu Kunitha; Tera Tali/Terah Taali; Bhavai; Padayani; Santhali/Santali Dance; Baul; Kud; Nati; Hojagiri; Wangala; Puliyattam/Tiger Dance/Huli Vesha; Parai Attam; Dekhni; Fugdi; Ghumura; Lambadi; Mujra; Dhangari Gaja; Luddi; Kachhi Ghodi; Chari; Tippani; Oppana; Margamkali; Kalaripayattu; Gaudiya Nritya; Raut Nacha; Panthi; Matki; Lezim; Cham/Mask Dance; Koodiyattam",
    epic: "",
  },

  // ---------- Day 30 ----------
  {
    q: "Name an Irrfan Khan movie",
    common:
      "The Lunchbox/Lunchbox; Hindi Medium; Piku; Paan Singh Tomar; Life of Pi; Angrezi Medium; Maqbool; Haider; Jurassic World; Slumdog Millionaire; Talvar; Haasil",
    rare: "The Namesake; Qarib Qarib Singlle; Karwaan; Madaari; Inferno; The Amazing Spider-Man; Life in a... Metro/Life in a Metro; New York; Billu/Billu Barber; Blackmail; Jazbaa; D-Day; Saheb, Biwi Aur Gangster Returns; Gunday; Puzzle; Yeh Saali Zindagi; 7 Khoon Maaf; Mumbai Meri Jaan; Rog; Salaam Bombay!; Qissa; The Warrior; Aaja Nachle; Krazzy 4; Hisss; Sunday; Gunaah; Footpath; Aan: Men at Work; Partition; A Mighty Heart; The Darjeeling Limited; New York, I Love You; Thank You; Dil Kabaddi; Knock Out; Right Yaaa Wrong; No Bed of Roses/Doob; The Song of Scorpions; Chocolate; Charas; Ghaath; Ek Doctor Ki Maut; Dhund; Acid Factory; Sainikudu; Apna Asmaan; Deadline: Sirf 24 Ghante; Chamku; Tulsi",
    epic: "",
  },
  {
    q: "Name a part of the human body",
    common:
      "Hand; Leg; Eye/Eyes; Nose; Ear; Head; Heart; Mouth; Finger; Foot/Feet; Brain; Hair; Stomach/Belly/Tummy",
    rare: "Arm; Knee; Elbow; Shoulder; Neck; Chest; Back; Toe; Thumb; Tongue; Teeth/Tooth; Lip/Lips; Cheek; Chin; Forehead; Eyebrow; Eyelash/Eyelashes; Wrist; Ankle; Hip; Waist; Thigh; Calf; Heel; Palm; Nail/Fingernail/Nails; Skin; Lungs/Lung; Liver; Kidney/Kidneys; Throat; Spine/Backbone; Rib/Ribs; Skull; Jaw; Navel/Belly Button; Bone/Bones; Muscle; Blood; Intestine/Small Intestine/Large Intestine; Pancreas; Bladder; Gallbladder; Spleen; Appendix; Vein; Artery; Nerve; Armpit/Underarm; Eyelid; Pupil; Iris; Retina; Cornea; Buttocks/Bum/Butt; Breast; Nipple; Uterus; Ovary; Penis; Vagina; Anus; Knuckle; Shin; Femur; Collarbone/Clavicle; Moustache; Beard; Gums; Nostril; Temple; Scalp; Forearm; Biceps/Bicep; Triceps; Abs/Abdomen; Hamstring; Quads/Quadriceps; Glutes; Tendon; Ligament; Cartilage; Thyroid; Tonsils; Voice Box/Larynx; Windpipe/Trachea; Food Pipe/Oesophagus/Esophagus; Diaphragm; Eardrum; Earlobe; Little Finger/Pinky; Ring Finger; Index Finger; Middle Finger; Big Toe; Sole; Pelvis; Groin; Rectum; Colon; Prostate; Testicles; Placenta; Cervix; Womb; Spinal Cord; Wisdom Tooth; Molar; Canine; Incisor; Lap; Face; Fist; Kneecap/Patella; Aorta; Bone Marrow; Double Chin; Dimple; Mole; Cuticle",
    epic: "Uvula; Philtrum; Coccyx/Tailbone; Cochlea; Stapes; Malleus; Incus; Tibia; Fibula; Humerus; Radius; Ulna; Scapula/Shoulder Blade; Sternum; Mandible; Maxilla; Achilles Tendon; Adam's Apple; Pituitary; Pineal Gland; Adrenal Gland; Hypothalamus; Cerebellum; Cerebrum; Amygdala; Hippocampus; Medulla Oblongata; Vertebra; Duodenum; Jejunum; Ileum; Cecum; Sacrum; Phalanges; Carpals; Metacarpals; Tarsals; Metatarsals; Deltoid; Trapezius; Latissimus Dorsi; Pectorals; Sartorius; Gastrocnemius; Soleus; Masseter; Capillary; Lymph Node; Thymus; Bronchi; Alveoli; Epiglottis; Pharynx; Vocal Cords; Urethra; Ureter; Fallopian Tube; Sclera; Lens; Conjunctiva; Lunula; Pinna; Sinus; Hyoid; Septum; Atrium; Ventricle; Jugular Vein; Carotid; Follicle; Anvil; Perineum; Zygomatic Bone; Rotator Cuff; Meniscus; ACL; Vas Deferens; Epididymis; Frenulum; Optic Nerve; Sciatic Nerve; Vagus Nerve; Talus; Calcaneus; Premolar; Enamel; Glabella; Popliteal Fossa/Knee Pit; Salivary Gland; Sweat Gland; Mesentery; Peritoneum; Meninges; Thalamus; Eustachian Tube",
  },
  {
    q: "Name a movie based on DC comics",
    common:
      "The Dark Knight/Dark Knight; Batman/The Batman; Superman; Joker; Wonder Woman; Aquaman; Batman Begins; The Dark Knight Rises/Dark Knight Rises; Justice League; Batman v Superman: Dawn of Justice/Batman v Superman/Batman vs Superman; Suicide Squad/The Suicide Squad; Man of Steel; Shazam!/Shazam",
    rare: "The Flash; Black Adam; Birds of Prey; Wonder Woman 1984/WW84; Aquaman and the Lost Kingdom/Aquaman 2; Blue Beetle; Joker: Folie à Deux/Joker 2/Joker Folie a Deux; Shazam! Fury of the Gods/Shazam 2; Zack Snyder's Justice League/Snyder Cut; Green Lantern; Catwoman; Watchmen; Constantine; V for Vendetta; Superman Returns; Superman II/Superman 2; Batman Returns; Batman Forever; Batman & Robin; Supergirl; The Lego Batman Movie/Lego Batman; Clayface; DC League of Super-Pets/Super Pets; Superman III; Superman IV: The Quest for Peace/Superman IV/Superman 4; Swamp Thing; Batman: Mask of the Phantasm/Mask of the Phantasm; Teen Titans Go! To the Movies/Teen Titans Go; Batman: Under the Red Hood/Under the Red Hood; Batman: The Killing Joke/The Killing Joke; Justice League: The Flashpoint Paradox/Flashpoint Paradox; Batman: The Long Halloween, Part One/The Long Halloween; Batman: The Dark Knight Returns/The Dark Knight Returns",
    epic: "Jonah Hex; Steel; The Losers; Road to Perdition; A History of Violence; The Kitchen; Red; Batman Ninja; Superman and the Mole Men",
  },
  {
    q: "Name a Sonu Nigam song",
    common:
      "Kal Ho Naa Ho/Har Ghadi Badal Rahi Hai; Abhi Mujh Mein Kahin; Main Agar Kahoon; Suraj Hua Maddham; Sandese Aate Hain; Papa Meri Jaan; Mere Haath Mein; Bole Chudiyan; Satrangi Re; Tumhi Dekho Na",
    rare: "Deewana Tera; Saathiya; Yeh Dil Deewana; Do Pal; Kabhi Alvida Naa Kehna; Main Hoon Na; In Lamhon Ke Daaman Mein; Soniyo; Zoobi Doobi; Shukran Allah; Piyu Bole; Kabhi Khushi Kabhie Gham; You Are My Soniya; Tum Se Milke Dilka; Panchhi Nadiyan Pawan Ke; Ab Mujhe Raat Din; Mujhe Raat Din Bas/Mujhe Raat Din; Bijuria; Dheere Jalna; Meri Mehbooba; Aal Izz Well/All Is Well; Tere Bin; Jaane Nahin Denge Tujhe; Jaane Dil Mein; Kya Hua Tujhe; Acha Sila Diya; Chori Kiya Re Jiya; Hans Mat Pagli; Ishq Bina; Dil Dooba; Chup Chup Ke; Jeene Ke Hain Chaar Din; Ghar Kab Aaoge; Dil Ka Rishta; Wada Raha; Pardesia",
    epic: "",
  },
  {
    q: "Name a Hindu god or goddess",
    common:
      "Shiva/Shiv/Mahadev/Bholenath/Shankar; Vishnu/Narayan; Krishna; Ganesha/Ganesh/Ganpati/Ganapati; Hanuman/Bajrangbali; Ram/Rama; Lakshmi/Laxmi; Durga; Saraswati; Brahma; Parvati; Kali/Kaali/Mahakali",
    rare: "Radha; Sita; Indra; Surya; Kartikeya/Murugan/Karthikeya/Skanda; Yama/Yamraj; Agni; Vayu; Varuna; Kubera/Kuber; Chandra/Soma; Shani/Shani Dev/Shanidev; Ayyappa/Ayyappan; Venkateswara/Balaji/Tirupati Balaji; Jagannath; Narasimha/Narsimha; Vishwakarma; Kamadeva/Kaamdev; Santoshi Maa/Santoshi Mata; Vaishno Devi; Balarama; Parashurama; Vamana; Kurma; Varaha; Matsya; Kalki; Sai Baba; Khatu Shyam; Vitthal/Vithoba; Annapurna; Amba/Ambe Maa; Bhairava/Bhairav; Nataraja; Ganga; Yamuna; Dattatreya; Rahu; Ketu; Mangal; Budh; Brihaspati/Guru; Shukra; Sheetala; Chamunda; Gayatri; Tulsi; Mohini; Lakshmana; Bhumi/Prithvi; Swaminarayan; Khodiyar; Umiya; Ashapura; Tripura Sundari; Sati; Meenakshi; Kamakhya; Manasa; Chhathi Maiya; Shailaputri; Brahmacharini; Chandraghanta; Kushmanda; Skandamata; Katyayani; Kalaratri; Mahagauri; Siddhidatri; Khandoba; Nandi; Garuda; Shesha/Sheshnag; Narada; Dhanvantari; Chitragupta; Bagalamukhi; Dhumavati; Chhinnamasta; Bhuvaneshwari; Matangi; Tara; Kamala; Ardhanarishvara; Harihara; Lingaraja; Mariamman; Yellamma; Ranganatha; Padmavati; Rukmini; Hayagriva; Guruvayurappan; Aruna; Ashvins; Ushas; Rati; Aditi; Rudra; Dyaus; Pushan; Mitra; Virabhadra; Rama Pir/Ramdev Pir",
    epic: "",
  },
];
