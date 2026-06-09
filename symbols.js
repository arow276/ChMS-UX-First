/* ===== Lucid — dream symbol dictionary =====
 * Each symbol: match keywords, emoji, and meanings under three lenses.
 * Meanings are deliberately open-ended — interpretation is reflective, not predictive.
 */

const DREAM_SYMBOLS = [
  {
    id: "flying", emoji: "🕊️", name: "Flying",
    keywords: ["fly", "flying", "flew", "soar", "soaring", "float", "floating", "levitate", "hover", "hovering", "wings"],
    jungian: "Flight often represents transcendence — the psyche rising above a situation to gain perspective, or a longing to escape the bounds of the ego.",
    freudian: "Flying dreams classically express liberation from restraint and a wish for freedom, sometimes carrying an undercurrent of desire or ambition.",
    practical: "You may be feeling on top of things, or wishing you could rise above a stressful situation in waking life."
  },
  {
    id: "falling", emoji: "🌀", name: "Falling",
    keywords: ["fall", "falling", "fell", "plummet", "plummeting", "dropped", "dropping", "tumbling", "abyss"],
    jungian: "Falling can signal a descent into the unconscious — losing the ground of the persona and confronting what lies beneath.",
    freudian: "Falling is tied to anxiety about losing control, giving in to temptation, or fear of failure in an area where you feel watched.",
    practical: "Something in your life may feel unstable — work, a relationship, finances — and your mind is rehearsing the loss of footing."
  },
  {
    id: "teeth", emoji: "🦷", name: "Teeth falling out",
    keywords: ["teeth", "tooth", "molar", "dentist", "gums"],
    jungian: "Teeth relate to power and vitality; losing them can mark a transition — an old way of biting into life dissolving to make room for a new one.",
    freudian: "Tooth-loss dreams are linked to anxieties about appearance, aging, potency, and how others perceive you.",
    practical: "Often appears during periods of stress about self-image, communication, or a fear of saying the wrong thing."
  },
  {
    id: "chase", emoji: "🏃", name: "Being chased",
    keywords: ["chase", "chased", "chasing", "pursue", "pursued", "pursuing", "running from", "ran from", "running away", "fleeing", "fled", "escape", "escaping", "stalked", "stalking", "hunted"],
    jungian: "The pursuer is frequently the Shadow — a disowned part of yourself demanding attention. What chases you may be what you refuse to face.",
    freudian: "Being chased dramatizes repression: an impulse or memory pushed down by day returns at night with legs.",
    practical: "You may be avoiding a conversation, decision, or responsibility. Ask what you'd have to face if you stopped running."
  },
  {
    id: "water", emoji: "🌊", name: "Water",
    keywords: ["water", "ocean", "sea", "lake", "river", "rain", "raining", "flood", "flooding", "wave", "waves", "swim", "swimming", "swam", "drowning", "drown", "pool", "tide", "stream", "underwater"],
    jungian: "Water is the classic image of the unconscious itself. Calm water suggests harmony with your depths; turbulent water, unprocessed emotion rising.",
    freudian: "Water evokes the womb, birth, and the wellspring of emotion — its state often mirrors the state of your inner life.",
    practical: "Notice the water's condition: clear and calm may reflect emotional peace; murky, rising, or stormy water may mirror feeling overwhelmed."
  },
  {
    id: "death", emoji: "🥀", name: "Death",
    keywords: ["death", "die", "died", "dying", "dead", "funeral", "grave", "graveyard", "coffin", "corpse", "buried"],
    jungian: "Death in dreams is rarely literal — it marks transformation: something in the psyche ending so something else can begin.",
    freudian: "Death imagery can carry repressed aggression or anxiety, but also a wish for change disguised as an ending.",
    practical: "A chapter may be closing — a job, a relationship, an identity. Endings in dreams usually point at change, not loss of life."
  },
  {
    id: "snake", emoji: "🐍", name: "Snake",
    keywords: ["snake", "snakes", "serpent", "python", "cobra", "viper"],
    jungian: "The serpent is among the oldest archetypes: healing and danger entwined. It can herald transformation — shedding a skin you've outgrown.",
    freudian: "The snake is a charged symbol of desire and temptation, and may also embody a person you find both alluring and untrustworthy.",
    practical: "Consider who or what in your life feels both fascinating and threatening — or whether you're undergoing a personal 'shedding of skin'."
  },
  {
    id: "house", emoji: "🏠", name: "House / rooms",
    keywords: ["house", "home", "room", "rooms", "attic", "basement", "cellar", "hallway", "door", "doors", "apartment", "mansion", "childhood home"],
    jungian: "The house is the self: attics hold the intellect and the past, basements the unconscious, and undiscovered rooms your unlived potential.",
    freudian: "Houses and rooms carry intimate associations — entering unfamiliar rooms can express curiosity about hidden aspects of yourself or others.",
    practical: "Finding new rooms often coincides with discovering new capabilities. A damaged or messy house may mirror self-neglect."
  },
  {
    id: "naked", emoji: "🫣", name: "Being naked in public",
    keywords: ["naked", "nude", "undressed", "no clothes", "without clothes", "exposed in public"],
    jungian: "Nakedness strips away the persona — the social mask. The dream may ask how you feel when seen as you truly are.",
    freudian: "Classic exposure anxiety: fear of being found out, mixed at times with an exhibitionistic wish to be seen and accepted.",
    practical: "You may be feeling vulnerable or unprepared — a presentation, a new relationship, a situation where you fear judgment."
  },
  {
    id: "exam", emoji: "📝", name: "Tests & exams",
    keywords: ["exam", "test", "quiz", "unprepared", "late for class", "school", "classroom", "homework", "failing", "graduation", "studied"],
    jungian: "The examination dream stages self-judgment: an inner authority asking whether you measure up to your own standard.",
    freudian: "Exam dreams typically revisit old anxieties of being evaluated — often when present life is testing you in a new way.",
    practical: "Common before real evaluations: reviews, interviews, deadlines. Ironically, people who once passed their exams dream this most."
  },
  {
    id: "vehicle", emoji: "🚗", name: "Vehicles & driving",
    keywords: ["car", "driving", "drove", "drive", "bus", "train", "crash", "crashed", "brakes", "steering", "wheel", "truck", "motorcycle", "vehicle", "road", "highway", "traffic"],
    jungian: "The vehicle is how you move through life. Who is driving? Losing control of the car can mean the ego has lost the wheel to something else.",
    freudian: "Driving carries connotations of agency and drive itself — stalled or crashing vehicles may express frustrated ambition or desire.",
    practical: "Brake failures and lost steering often track real feelings of losing control over your life's direction or pace."
  },
  {
    id: "baby", emoji: "👶", name: "Baby",
    keywords: ["baby", "babies", "infant", "newborn", "pregnant", "pregnancy", "birth", "giving birth"],
    jungian: "The divine child archetype: new potential being born in you — a project, identity, or possibility still fragile and needing care.",
    freudian: "Babies can express creative wishes, longing for care, or anxieties about responsibility and dependency.",
    practical: "Something new is beginning — ask what young, undeveloped thing in your life is asking for your attention and protection."
  },
  {
    id: "animal", emoji: "🐺", name: "Animals",
    keywords: ["dog", "cat", "wolf", "bear", "lion", "tiger", "bird", "horse", "spider", "rat", "mouse", "fox", "owl", "fish", "shark", "elephant", "rabbit", "deer", "eagle"],
    jungian: "Animals embody instinct. A threatening animal can be instinctual energy you've repressed; a helpful one, instinct working in your favor.",
    freudian: "Animals often stand in for people in your life — or for your own drives in a form the censor lets through.",
    practical: "Consider the qualities you associate with this animal — loyalty, cunning, ferocity, freedom — and where those qualities are active or missing in your life."
  },
  {
    id: "lost", emoji: "🧭", name: "Being lost",
    keywords: ["lost", "maze", "labyrinth", "can't find", "couldn't find", "wandering", "wrong way", "no way out", "trapped", "stuck"],
    jungian: "Wandering a maze mirrors the individuation journey — the disorientation that precedes finding a truer path.",
    freudian: "Being lost can express ambivalence: part of you doesn't want to arrive at the destination in question.",
    practical: "Often appears when facing a decision without a clear right answer, or feeling directionless about career, identity, or relationships."
  },
  {
    id: "money", emoji: "💰", name: "Money & treasure",
    keywords: ["money", "cash", "gold", "treasure", "rich", "coins", "wallet", "robbed", "stolen", "winning", "lottery", "jewels"],
    jungian: "Treasure is the prize of inner work — finding gold can mean discovering value in yourself; losing it, a feared loss of self-worth.",
    freudian: "Money in dreams is rarely just money — it carries themes of power, love withheld or given, and self-esteem.",
    practical: "Finding or losing money often parallels gains and losses in confidence, energy, or opportunity rather than literal finances."
  },
  {
    id: "celebrity", emoji: "⭐", name: "Famous people",
    keywords: ["celebrity", "famous", "star", "actor", "actress", "singer", "president", "royalty", "idol"],
    jungian: "A celebrity carries projected qualities — they personify traits your psyche admires and is being invited to claim as its own.",
    freudian: "Famous figures can express wishes for recognition and approval, or stand in for authority figures from early life.",
    practical: "Ask what this person represents to you — talent, confidence, success — and where that quality wants more room in your life."
  },
  {
    id: "fire", emoji: "🔥", name: "Fire",
    keywords: ["fire", "flames", "burning", "burn", "burned", "smoke", "ashes", "wildfire", "explosion"],
    jungian: "Fire is transformation at its most intense — destruction and purification in one. What burns may be what must change.",
    freudian: "Fire is bound to passion and anger; a blaze may carry heat the waking self keeps banked.",
    practical: "Consider what feels urgent, consuming, or 'about to ignite' — a conflict, a passion project, burnout at work."
  },
  {
    id: "darkness", emoji: "🌑", name: "Darkness & night",
    keywords: ["dark", "darkness", "shadow", "shadows", "night", "blackness", "pitch black", "can't see", "blind"],
    jungian: "Darkness is the unknown psyche — the Shadow's home. Entering darkness willingly is the first act of inner exploration.",
    freudian: "Darkness conceals what the censor won't show plainly; fear of the dark is often fear of what we suspect is in us.",
    practical: "You may be facing uncertainty — a situation where you genuinely can't yet see the outcome. The dream rehearses moving anyway."
  },
  {
    id: "mirror", emoji: "🪞", name: "Mirrors",
    keywords: ["mirror", "mirrors", "reflection", "reflected"],
    jungian: "The mirror confronts you with the self as it is, not as the persona presents it. A distorted reflection asks: who do you refuse to see?",
    freudian: "Mirrors engage self-regard — vanity, self-criticism, and the gap between who you are and who you display.",
    practical: "Mirror dreams tend to surface during identity shifts: new roles, body changes, or moments of honest self-assessment."
  },
  {
    id: "phone", emoji: "📵", name: "Broken communication",
    keywords: ["phone", "call", "calling", "couldn't dial", "can't dial", "no signal", "texting", "message", "couldn't speak", "can't speak", "voice", "screaming", "no sound", "mute", "couldn't scream"],
    jungian: "Failed communication in dreams often means a part of you cannot reach another part — or the unconscious can't get through to the ego.",
    freudian: "A voice that won't work expresses inhibition: something you deeply wish to say but feel forbidden to.",
    practical: "Is there a conversation you're failing to have? Unsent messages and dead phones usually point at real unspoken words."
  },
  {
    id: "storm", emoji: "⛈️", name: "Storms",
    keywords: ["storm", "thunder", "lightning", "tornado", "hurricane", "wind", "earthquake", "tsunami", "disaster"],
    jungian: "Storms are the psyche's weather: enormous energies moving through. They can clear the air — destruction that precedes renewal.",
    freudian: "Storms often carry displaced rage or dread — emotion too large to feel directly arrives as weather.",
    practical: "Brewing conflict, looming change, or accumulated stress may be 'in the air'. Note whether you find shelter in the dream."
  },
  {
    id: "stairs", emoji: "🪜", name: "Stairs & climbing",
    keywords: ["stairs", "staircase", "climbing", "climb", "ladder", "elevator", "ascend", "descend", "upstairs", "downstairs", "mountain"],
    jungian: "Ascent and descent map movement between conscious and unconscious. Endless stairs can mean effortful growth that hasn't yet found its landing.",
    freudian: "Climbing dreams classically carry rhythmic, embodied desire as well as striving and ambition.",
    practical: "Career ladders are real metaphors: stuck elevators and crumbling stairs often track frustrated progress toward a goal."
  },
  {
    id: "stranger", emoji: "👤", name: "Strangers & faceless figures",
    keywords: ["stranger", "strangers", "faceless", "unknown person", "unknown man", "unknown woman", "figure", "silhouette", "someone i didn't know", "person i didn't know"],
    jungian: "The unknown figure is often the Shadow or, in other-sex form, the anima/animus — inner counterparts seeking acquaintance.",
    freudian: "Strangers can be composites — several real people condensed into one — or someone familiar wearing the censor's disguise.",
    practical: "An unfamiliar figure may embody an unfamiliar situation. Note whether they help, watch, or threaten — and who they faintly resemble."
  },
  {
    id: "ex", emoji: "💔", name: "An ex or old friend",
    keywords: ["ex ", "ex-", "my ex", "old friend", "ex boyfriend", "ex girlfriend", "ex husband", "ex wife", "former", "first love"],
    jungian: "Past partners return as images of what that era of life meant — qualities awakened then that may be asking to live again now.",
    freudian: "Dreams of an ex frequently carry unfinished business: longing, grievance, or simply unprocessed memory seeking discharge.",
    practical: "This rarely means you should reach out. Ask instead what that relationship had — excitement, security, conflict — that's relevant to your life today."
  },
  {
    id: "flying_late", emoji: "⏰", name: "Being late / missing something",
    keywords: ["late", "missed the", "missing the", "miss the", "running late", "overslept", "deadline", "airport", "plane", "flight", "departed"],
    jungian: "Missing the departure can mean a felt risk of missing your own life — a call to individuation going unanswered.",
    freudian: "Lateness dreams blend anxiety with reassurance — often dreamt by conscientious people who fear, but rarely commit, the failure.",
    practical: "A classic stress dream about overcommitment. Ask what real opportunity or obligation feels at risk of slipping away."
  },
  {
    id: "food", emoji: "🍽️", name: "Food & eating",
    keywords: ["food", "eating", "ate", "feast", "hungry", "hunger", "starving", "meal", "dinner", "cake", "bread", "fruit", "kitchen", "cooking"],
    jungian: "Eating is integration — taking something into yourself. What you consume in a dream may be an experience you're digesting.",
    freudian: "Appetite stands near desire itself; hunger in dreams can carry any longing the day left unsatisfied.",
    practical: "Hunger and feasting can mirror emotional needs: for comfort, connection, recognition. What are you starving for lately?"
  },
  {
    id: "key", emoji: "🗝️", name: "Keys & locks",
    keywords: ["key", "keys", "lock", "locked", "unlock", "locked out", "couldn't open", "can't open"],
    jungian: "The key is access to closed parts of the psyche. Finding one suggests a solution forming; being locked out, a part of you withholding entry.",
    freudian: "Keys and locks form one of the oldest dream pairs of desire and access — intimacy sought, granted, or denied.",
    practical: "Locked doors often equal blocked goals. A found key can mean you already possess the answer you've been seeking."
  },
  {
    id: "bridge", emoji: "🌉", name: "Bridges & crossings",
    keywords: ["bridge", "crossing", "crossed", "border", "gate", "threshold", "tunnel", "portal"],
    jungian: "The bridge spans two states of being — crossing it is transition itself, the passage between who you were and who you're becoming.",
    freudian: "Crossings can express decisions felt as irreversible — and the anxiety and longing that surround them.",
    practical: "You may be mid-transition: a move, a career change, a relationship shift. A collapsing bridge suggests fear the change won't hold."
  }
];

/* --- emotional tone lexicon --- */
const TONE_LEXICON = {
  fear:    { label: "Fear", color: "#a78bfa", words: ["afraid", "scared", "terrified", "fear", "panic", "horror", "dread", "frightened", "creepy", "nightmare", "threatening", "danger", "dangerous", "anxious", "anxiety", "worried", "nervous", "menacing", "screamed", "scream", "hide", "hiding"] },
  joy:     { label: "Joy", color: "#fcd34d", words: ["happy", "joy", "joyful", "laughing", "laughed", "smile", "smiling", "wonderful", "beautiful", "amazing", "love", "loved", "peaceful", "calm", "warm", "free", "delight", "excited", "exciting", "bliss", "glowing", "fun"] },
  sadness: { label: "Sadness", color: "#60a5fa", words: ["sad", "crying", "cried", "tears", "grief", "mourning", "lonely", "alone", "abandoned", "lost", "missing", "missed", "empty", "hopeless", "dark", "cold", "goodbye"] },
  anger:   { label: "Anger", color: "#f87171", words: ["angry", "anger", "furious", "rage", "fight", "fighting", "fought", "shouted", "shouting", "yelled", "yelling", "hate", "hated", "attacked", "attacking", "violent", "hit", "punched", "argument", "arguing"] },
  wonder:  { label: "Wonder", color: "#34d399", words: ["strange", "weird", "surreal", "glowing", "magical", "magic", "mysterious", "curious", "wonder", "awe", "vast", "infinite", "shimmering", "impossible", "transformed", "transforming", "suddenly", "morphed", "shifted"] }
};

/* --- reflection questions, keyed by symbol id (fallbacks used otherwise) --- */
const REFLECTION_QUESTIONS = {
  flying:   "If you could rise above one situation in your life right now, which would it be?",
  falling:  "Where in your waking life do you feel the ground is least steady?",
  teeth:    "Is there something you've been afraid to say out loud lately?",
  chase:    "If you stopped running and turned around, what do you imagine you'd see?",
  water:    "What emotion have you been keeping just below the surface?",
  death:    "What chapter of your life feels like it's coming to a close?",
  snake:    "What old skin might you be ready to shed?",
  house:    "If your life were a house, which room needs attention right now?",
  naked:    "In front of whom do you most fear being truly seen?",
  exam:     "Who set the standard you're measuring yourself against — and do you agree with it?",
  vehicle:  "Who or what is really steering your life at the moment?",
  baby:     "What new, fragile thing in your life is asking for protection?",
  animal:   "Which of your instincts have you been overriding lately?",
  lost:     "If there were no wrong answer, which direction would you choose?",
  money:    "Where has your sense of self-worth been gaining or losing value?",
  celebrity:"What quality in this person would you like to claim as your own?",
  fire:     "What in your life feels like it's burning too hot — or needs rekindling?",
  darkness: "What outcome can you genuinely not see yet — and can you move anyway?",
  mirror:   "What do you see in yourself that you haven't admitted to anyone?",
  phone:    "What conversation are you not having?",
  storm:    "What pressure has been building that hasn't yet broken?",
  stairs:   "What are you climbing toward — and is it still where you want to go?",
  stranger: "Who might this figure faintly resemble, in feeling if not in face?",
  ex:       "What did that time in your life have that this time is missing?",
  flying_late: "What opportunity feels like it's leaving without you?",
  food:     "What are you genuinely hungry for right now?",
  key:      "What door have you been standing in front of, key in hand?",
  bridge:   "What are you crossing from — and toward?"
};

const GENERIC_QUESTIONS = [
  "What feeling from this dream lingered after you woke — and when did you last feel it while awake?",
  "If every character in the dream were a part of you, what part would each one be?",
  "What happened the day before this dream that might still be on your mind?",
  "If the dream could speak one sentence to you directly, what would it say?"
];
