require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const AuthService = require('./auth');

const app = express();
const port = process.env.PORT || 4000;


app.use(cors({
  origin: ['https://client-0zs8.onrender.com', 'chrome-extension://*'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());


app.post('/api/analyze', async (req, res) => {
  try {
    const { text, selectedLanguage } = req.body;
    
    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Text is required' });
    }


    const analyzeTextLocally = (text) => {
      const lowerText = text.toLowerCase();
      

      const toxicWords = [
        // English toxic words - Basic insults
        'hate', 'idiot', 'stupid', 'dumb', 'moron', 'retard', 'kill', 'die', 'ugly',
        'fat', 'loser', 'pathetic', 'worthless', 'trash', 'garbage', 'useless',
        'shut up', 'screw you', 'damn', 'hell', 'crap', 'ass', 'asshole', 'bitch',
        'bastard', 'fuck', 'shit', 'dick', 'pussy', 'cunt', 'whore', 'slut',
        'retarded', 'gay', 'fag', 'queer', 'homo', 'nigger', 'nigga', 'chink', 'spic',
        'kike', 'wetback', 'terrorist', 'nazi', 'racist', 'sexist', 'rape', 'disgusting',
        'smell bad', 'smell very bad', 'you smell', 'you stink',
        
        // Additional English toxic words
        'freak', 'creep', 'weirdo', 'psycho', 'lunatic', 'crazy', 'insane', 'mental',
        'disturbed', 'sick', 'twisted', 'pervert', 'perv', 'creepy', 'gross', 'nasty',
        'filthy', 'dirty', 'scum', 'slime', 'pig', 'dog', 'rat', 'snake', 'cockroach',
        'parasite', 'cancer', 'disease', 'virus', 'infection', 'plague', 'toxic',
        'poison', 'venom', 'sewage', 'sewer', 'toilet', 'dumpster', 'landfill',
        'failure', 'disappointment', 'mistake', 'accident', 'burden', 'deadweight',
        'nobody', 'nothing', 'zero', 'weak', 'pathetic loser', 'complete idiot',
        'total moron', 'absolute trash', 'piece of shit', 'waste of space',
        'waste of oxygen', 'brain dead', 'mindless', 'brainless', 'empty headed',
        'thick skull', 'dense', 'slow', 'backwards', 'primitive', 'savage',
        'barbaric', 'uncivilized', 'lowlife', 'bottom feeder', 'scumbag',
        'dirtbag', 'sleazeball', 'cretin', 'buffoon', 'clown', 'joke',
        'embarrassment', 'shame', 'disgrace', 'humiliation', 'mockery',
        
        // Appearance-based insults
        'hideous', 'repulsive', 'revolting', 'vile', 'grotesque', 'monstrous',
        'deformed', 'disfigured', 'mutant', 'alien', 'beast', 'gorilla',
        'ape', 'troll', 'goblin', 'gargoyle', 'zombie', 'corpse',
        'skeleton', 'stick figure', 'whale', 'elephant', 'hippo', 'cow',
        'pig face', 'horse face', 'dog face', 'butt face', 'crater face',
        'pizza face', 'acne face', 'scarred', 'burned', 'melted',
        
        // Intelligence-based insults
        'braindead', 'vegetable', 'cabbage', 'brick', 'rock', 'stone',
        'doorknob', 'lightbulb', 'toaster', 'potato', 'turnip', 'carrot',
        'simpleton', 'halfwit', 'nitwit', 'dimwit', 'numbskull', 'blockhead',
        'bonehead', 'airhead', 'birdbrain', 'pea brain', 'smooth brain',
        'no brain', 'empty skull', 'hollow head', 'space cadet',
        
        // Behavioral insults
        'annoying', 'irritating', 'obnoxious', 'insufferable', 'unbearable',
        'intolerable', 'despicable', 'contemptible', 'deplorable', 'abhorrent',
        'detestable', 'reprehensible', 'heinous', 'vicious', 'malicious',
        'vindictive', 'spiteful', 'cruel', 'heartless', 'soulless',
        'cold blooded', 'evil', 'wicked', 'sinister', 'diabolical',
        'demonic', 'hellish', 'satanic', 'devilish', 'fiendish',
        
        // Social status insults
        'peasant', 'slave', 'servant', 'minion', 'peon', 'grunt', 'lackey',
        'puppet', 'tool', 'pawn', 'doormat', 'pushover', 'wimp', 'coward',
        'chicken', 'scaredy cat', 'yellow belly', 'spineless', 'gutless',
        'homeless', 'beggar', 'bum', 'hobo', 'vagrant', 'derelict',
        'reject', 'outcast', 'pariah', 'exile', 'leper', 'untouchable',
        
        // Twi toxic words
        'kwasea', 'gyimigyimi', 'aboa', 'kwasia', 'obonsam', 'sɛbe', 'wo maame tw3', 
        'wo se', 'mede wo bɔ dam', 'wɔnini', 'soanni', 'odwan', 'ɔkwadu', 'akyiwade',
        'gyimii', 'bodamfoɔ', 'ɔtafoc', 'ɔbonsam ba', 'ɔkwasiampanin', 'nkwasiasɛm',
        'wo ho bɔn', 'wo ho nka', 'bɔn paa', 'nka paa', 'wo bɔn',
        
        // Additional Twi toxic words
        'aberewa', 'akwadaa', 'amoa', 'kwadu', 'adwene nni hɔ', 'w\'ani agu',
        'wo yɛ amoa', 'wo yɛ kwasea paa', 'wo yɛ gyimii', 'wo ho yɛ tan',
        'wo yɛ akyiwadeɛ', 'wo yɛ fi', 'wo ho fi', 'wo yɛ bɔne',
        'wo som aboa', 'wo te sɛ aboa', 'wo yɛ nkuranefoɔ', 'wo yɛ ɔhunu'
      ];
      
      const positiveWords = [
        // English positive words - Quality descriptors
        'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'terrific',
        'outstanding', 'exceptional', 'superb', 'brilliant', 'awesome', 'fabulous',
        'incredible', 'marvelous', 'spectacular', 'splendid', 'stupendous', 'phenomenal',
        'magnificent', 'gorgeous', 'beautiful', 'stunning', 'breathtaking', 'dazzling',
        'radiant', 'glowing', 'luminous', 'shining', 'sparkling', 'gleaming',
        'perfect', 'flawless', 'impeccable', 'pristine', 'immaculate', 'spotless',
        'divine', 'heavenly', 'angelic', 'sublime', 'transcendent', 'ethereal',
        'magical', 'enchanting', 'captivating', 'mesmerizing', 'hypnotic', 'spellbinding',
        'charming', 'delightful', 'adorable', 'sweet', 'lovely', 'precious',
        'valuable', 'treasured', 'cherished', 'beloved', 'dear', 'special',
        'unique', 'rare', 'extraordinary', 'remarkable', 'noteworthy', 'distinguished',
        'elite', 'premium', 'top-notch', 'first-class', 'high-quality', 'superior',
        'optimal', 'ideal', 'ultimate', 'supreme', 'paramount', 'unparalleled',
        'unmatched', 'unrivaled', 'incomparable', 'peerless', 'matchless', 'unsurpassed',
        
        // Emotional positive words
        'love', 'like', 'enjoy', 'appreciate', 'adore', 'cherish', 'treasure',
        'happy', 'glad', 'pleased', 'delighted', 'thrilled', 'excited', 'enthusiastic',
        'grateful', 'thankful', 'blessed', 'satisfied', 'content', 'fulfilled',
        'cheerful', 'joyful', 'elated', 'ecstatic', 'blissful', 'euphoric',
        'overjoyed', 'jubilant', 'exuberant', 'radiant', 'glowing', 'beaming',
        'peaceful', 'calm', 'serene', 'tranquil', 'relaxed', 'comfortable',
        'confident', 'assured', 'secure', 'stable', 'strong', 'powerful',
        'energetic', 'vibrant', 'lively', 'spirited', 'animated', 'dynamic',
        'refreshed', 'renewed', 'revitalized', 'invigorated', 'rejuvenated', 'restored',
        'hopeful', 'optimistic', 'positive', 'upbeat', 'bright', 'sunny',
        'warm', 'friendly', 'kind', 'gentle', 'caring', 'loving',
        'compassionate', 'understanding', 'supportive', 'encouraging', 'inspiring', 'motivating',
        
        // Achievement and success words
        'successful', 'victorious', 'triumphant', 'winning', 'champion', 'accomplished',
        'skilled', 'talented', 'gifted', 'capable', 'competent', 'proficient',
        'expert', 'masterful', 'brilliant', 'genius', 'intelligent', 'smart',
        'wise', 'clever', 'sharp', 'quick', 'fast', 'efficient',
        'productive', 'creative', 'innovative', 'original', 'inventive', 'imaginative',
        'artistic', 'aesthetic', 'stylish', 'elegant', 'sophisticated', 'refined',
        'polished', 'professional', 'impressive', 'admirable', 'respectable', 'honorable',
        'noble', 'dignified', 'graceful', 'poised', 'composed', 'balanced',
        
        // Social positive words
        'friendly', 'sociable', 'outgoing', 'personable', 'likeable', 'popular',
        'charismatic', 'magnetic', 'attractive', 'appealing', 'engaging', 'interesting',
        'fascinating', 'intriguing', 'compelling', 'persuasive', 'convincing', 'influential',
        'helpful', 'useful', 'beneficial', 'valuable', 'worthwhile', 'meaningful',
        'significant', 'important', 'essential', 'vital', 'crucial', 'necessary',
        'reliable', 'dependable', 'trustworthy', 'honest', 'truthful', 'sincere',
        'genuine', 'authentic', 'real', 'true', 'loyal', 'faithful',
        'devoted', 'committed', 'dedicated', 'passionate', 'zealous', 'fervent',
        
        // Twi positive words
        'papa', 'eye', 'fɛ', 'ɔdɔ', 'ayɛ', 'anigye', 'nhyira', 'asomdwoe',
        'ayeyi', 'medaase', 'meda w\'ase', 'akwaaba', 'yiedie', 'nkwa', 'ahoɔden',
        'anuonyam', 'animuonyam', 'ahoɔfɛ', 'ahomka', 'ahosɛpɛw',
        
        // Additional Twi positive words
        'sɛ ɛyɛ fɛ', 'ɛyɛ papa', 'me pɛ', 'ɔdɔfoɔ', 'adamfo', 'dɔ',
        'anigyeɛ', 'ahotɔ', 'asomdwoeɛ', 'nkwa so', 'ɔbra pa',
        'suban pa', 'adwuma pa', 'nsɛm pa', 'adeɛ pa', 'obi pa',
        'ɛyɛ dɛ', 'ɛyɛ anigye', 'ɛyɛ fɛɛfɛ', 'ɛsom bo', 'ɛyɛ adwo'
      ];
      
      const negativeWords = [
        // English negative words - Quality descriptors
        'bad', 'terrible', 'horrible', 'awful', 'dreadful', 'poor', 'subpar',
        'mediocre', 'disappointing', 'unsatisfactory', 'inadequate', 'inferior',
        'deficient', 'unacceptable', 'appalling', 'atrocious', 'abysmal', 'lousy',
        'worst', 'dreadful', 'horrendous', 'ghastly', 'frightful', 'shocking',
        'deplorable', 'pitiful', 'pathetic', 'shameful', 'embarrassing', 'humiliating',
        'disastrous', 'catastrophic', 'tragic', 'devastating', 'ruinous', 'destructive',
        'harmful', 'damaging', 'detrimental', 'negative', 'adverse', 'unfavorable',
        'problematic', 'troublesome', 'difficult', 'challenging', 'tough', 'hard',
        'impossible', 'hopeless', 'futile', 'useless', 'pointless', 'meaningless',
        'worthless', 'valueless', 'insignificant', 'trivial', 'petty', 'minor',
        'weak', 'fragile', 'brittle', 'unstable', 'unreliable', 'untrustworthy',
        'dishonest', 'false', 'fake', 'artificial', 'synthetic', 'counterfeit',
        'cheap', 'inferior', 'low-quality', 'second-rate', 'third-rate', 'substandard',
        'flawed', 'defective', 'broken', 'damaged', 'corrupted', 'tainted',
        
        // Emotional negative words
        'hate', 'dislike', 'detest', 'despise', 'loathe', 'abhor', 'resent',
        'sad', 'unhappy', 'upset', 'disappointed', 'frustrated', 'discouraged',
        'annoyed', 'irritated', 'angry', 'mad', 'furious', 'enraged', 'livid',
        'disgusted', 'repulsed', 'revolted', 'sickened', 'nauseated', 'appalled',
        'depressed', 'miserable', 'gloomy', 'melancholy', 'sorrowful', 'mournful',
        'grief-stricken', 'heartbroken', 'devastated', 'crushed', 'shattered', 'destroyed',
        'anxious', 'worried', 'nervous', 'scared', 'frightened', 'terrified',
        'panicked', 'horrified', 'petrified', 'traumatized', 'shocked', 'stunned',
        'confused', 'bewildered', 'perplexed', 'puzzled', 'lost', 'disoriented',
        'stressed', 'overwhelmed', 'exhausted', 'drained', 'depleted', 'burnt out',
        'tired', 'weary', 'fatigued', 'lethargic', 'sluggish', 'inactive',
        'bored', 'uninterested', 'indifferent', 'apathetic', 'numb', 'empty',
        'lonely', 'isolated', 'abandoned', 'rejected', 'excluded', 'ignored',
        'jealous', 'envious', 'resentful', 'bitter', 'spiteful', 'vindictive',
        
        // Performance and capability negative words
        'failed', 'unsuccessful', 'defeated', 'losing', 'incompetent', 'incapable',
        'unskilled', 'untalented', 'unqualified', 'inexperienced', 'amateur', 'novice',
        'clumsy', 'awkward', 'uncoordinated', 'graceless', 'ungainly', 'stumbling',
        'slow', 'sluggish', 'delayed', 'late', 'tardy', 'behind',
        'inefficient', 'unproductive', 'wasteful', 'careless', 'sloppy', 'messy',
        'disorganized', 'chaotic', 'confused', 'muddled', 'unclear', 'vague',
        'imprecise', 'inaccurate', 'wrong', 'incorrect', 'mistaken', 'erroneous',
        'faulty', 'flawed', 'imperfect', 'incomplete', 'partial', 'unfinished',
        'abandoned', 'neglected', 'ignored', 'forgotten', 'overlooked', 'dismissed',
        
        // Social and behavioral negative words
        'rude', 'impolite', 'disrespectful', 'inconsiderate', 'thoughtless', 'selfish',
        'arrogant', 'conceited', 'egotistical', 'narcissistic', 'vain', 'prideful',
        'stubborn', 'obstinate', 'rigid', 'inflexible', 'unreasonable', 'irrational',
        'aggressive', 'hostile', 'combative', 'confrontational', 'belligerent', 'violent',
        'mean', 'cruel', 'harsh', 'severe', 'brutal', 'savage',
        'cold', 'distant', 'aloof', 'unfriendly', 'unwelcoming', 'uninviting',
        'antisocial', 'withdrawn', 'secretive', 'mysterious', 'suspicious', 'shady',
        'untrustworthy', 'unreliable', 'undependable', 'irresponsible', 'negligent', 'careless',
        
        // Twi negative words
        'bɔne', 'ɛyɛ hu', 'ɛyɛ ya', 'mmusu', 'ɔhaw', 'abufuo', 'awerɛhow',
        'ɔtan', 'ɛyɛ tan', 'ɛyɛ nwonwa', 'ɛyɛ yaw', 'ɛyɛ basaa', 'ɛyɛ fi',
        'ɛyɛ atantanne', 'ɛyɛ aniwu', 'ɛyɛ ateetee', 'ɛyɛ atantannede',
        
        // Additional Twi negative words
        'ɛyɛ amane', 'ɛyɛ ɔhaw', 'ɛyɛ yaw paa', 'ɛyɛ hu paa', 'ɛyɛ bɔne paa',
        'ɛnyɛ papa', 'ɛnyɛ fɛ', 'ɛnyɛ yie', 'ɛnyɛ dɛ', 'ɛyɛ fira',
        'ɔbɔne', 'amaneɛ', 'hunu', 'suro', 'ehu', 'basabasayɛ',
        'aberanteɛ bɔne', 'abaa bɔne', 'obi bɔne', 'adeɛ bɔne', 'nsɛm bɔne'
      ];
      

      let toxicCount = 0;
      let positiveCount = 0;
      let negativeCount = 0;
      

      toxicWords.forEach(word => {
        if (lowerText.includes(word)) toxicCount++;
      });
      

      positiveWords.forEach(word => {
        if (lowerText.includes(word)) positiveCount++;
      });
      
      negativeWords.forEach(word => {
        if (lowerText.includes(word)) negativeCount++;
      });
      

      const criticalPhrases = [
        // English critical phrases
        'fuck you', 'kill yourself', 'rape', 'die', 'go to hell',
        
        // Twi critical phrases
        'wo maame tw3', 'wo se', 'mede wo bɔ dam', 'kwasia', 'gyimigyimi',
        'wo yɛ aboa', 'me ko wu', 'wo bɛ wu', 'wo yɛ kwasea',
        'wo ho bɔn paa', 'wo ho nka koraa'
      ];
      
      let hasCriticalPhrase = false;
      criticalPhrases.forEach(phrase => {
        if (lowerText.includes(phrase)) {
          toxicCount += 3;
          hasCriticalPhrase = true;
        }
      });
      

      let isToxic = toxicCount > 0 || hasCriticalPhrase;
      const toxicityScore = Math.min(toxicCount * 15, 100);
      

      const sentiment = positiveCount > negativeCount ? 'positive' : 
                       negativeCount > positiveCount ? 'negative' : 'neutral';
      

      let riskLevel = 'low';
      if (toxicityScore > 70 || hasCriticalPhrase) {
        riskLevel = 'high';
      } else if (toxicityScore > 30) {
        riskLevel = 'medium';
      }
      

      let harassmentScore = 0;
      let hateSpeechScore = 0;
      let profanityScore = 0;
      let threatScore = 0;
      let identityAttackScore = 0;
      let sexuallyExplicitScore = 0;
      

      const harassmentWords = [
        // Personal attacks and insults
        'idiot', 'stupid', 'dumb', 'moron', 'loser', 'pathetic', 'worthless', 'useless', 'ugly', 'disgusting', 'fat', 
        'smell bad', 'you smell', 'wo ho bɔn', 'wo bɔn', 'freak', 'weirdo', 'creep', 'psycho', 'lunatic',
        'failure', 'disappointment', 'mistake', 'burden', 'nobody', 'nothing', 'zero', 'weak', 'coward',
        'wimp', 'chicken', 'spineless', 'gutless', 'embarrassment', 'shame', 'disgrace', 'joke', 'clown',
        'buffoon', 'fool', 'dimwit', 'halfwit', 'nitwit', 'blockhead', 'bonehead', 'airhead', 'birdbrain',
        'pea brain', 'smooth brain', 'no brain', 'empty skull', 'hollow head', 'space cadet', 'vegetable',
        'cabbage', 'brick', 'rock', 'stone', 'doorknob', 'lightbulb', 'toaster', 'potato', 'turnip', 'carrot',
        'pig', 'dog', 'rat', 'snake', 'cockroach', 'parasite', 'cancer', 'disease', 'virus', 'infection',
        'plague', 'poison', 'venom', 'sewage', 'sewer', 'toilet', 'dumpster', 'landfill', 'trash', 'garbage',
        'scum', 'slime', 'bottom feeder', 'scumbag', 'dirtbag', 'sleazeball', 'cretin', 'lowlife'
      ];
      
      const hateSpeechWords = [
        // Racial and ethnic slurs
        'hate', 'nigger', 'nigga', 'chink', 'spic', 'kike', 'wetback', 'terrorist', 'nazi', 'racist', 'sexist',
        'gook', 'jap', 'beaner', 'coon', 'raghead', 'towelhead', 'camel jockey', 'sand nigger', 'mud people',
        'subhuman', 'primitive', 'savage', 'barbaric', 'uncivilized', 'inferior race', 'master race',
        'white supremacy', 'white power', 'blood and soil', 'pure blood', 'ethnic cleansing', 'final solution',
        'genocide', 'holocaust denier', 'hitler was right', 'gas chamber', 'concentration camp', 'deportation',
        'go back where you came from', 'not welcome here', 'invader', 'immigrant scum', 'foreign trash',
        'cultural marxism', 'great replacement', 'white genocide', 'race traitor', 'race mixing'
      ];
      
      const profanityWords = [
        // Swear words and vulgar language
        'fuck', 'shit', 'damn', 'hell', 'crap', 'ass', 'asshole', 'bitch', 'bastard', 'piss', 'pissed',
        'goddamn', 'jesus christ', 'holy shit', 'what the fuck', 'what the hell', 'son of a bitch',
        'motherfucker', 'fuck off', 'fuck you', 'go to hell', 'kiss my ass', 'suck it', 'blow me',
        'eat shit', 'piece of shit', 'bullshit', 'horseshit', 'chickenshit', 'dipshit', 'jackass',
        'smartass', 'dumbass', 'fatass', 'badass', 'hardass', 'tightass', 'pain in the ass',
        'full of shit', 'load of crap', 'bunch of bull', 'what a load', 'total bs', 'complete bs'
      ];
      
      const threatWords = [
        // Threats and violence
        'kill', 'die', 'murder', 'suicide', 'rape', 'shoot', 'stab', 'strangle', 'choke', 'suffocate',
        'drown', 'burn', 'torture', 'beat up', 'kick ass', 'destroy', 'annihilate', 'eliminate',
        'wipe out', 'erase', 'execute', 'assassinate', 'slaughter', 'massacre', 'butcher', 'lynch',
        'hang', 'crucify', 'bury alive', 'skin alive', 'cut up', 'slice', 'dice', 'hack', 'slash',
        'mutilate', 'dismember', 'decapitate', 'behead', 'guillotine', 'electrocute', 'poison',
        'overdose', 'jump off', 'hit by car', 'run over', 'crash into', 'blow up', 'bomb',
        'grenade', 'explosion', 'detonate', 'nuke', 'atomic bomb', 'chemical weapon', 'biological weapon',
        'i will kill you', 'you should die', 'kill yourself', 'kys', 'neck yourself', 'rope yourself',
        'end your life', 'do the world a favor', 'nobody will miss you', 'better off dead'
      ];
      
      const identityAttackWords = [
        // LGBTQ+ slurs and disability slurs
        'gay', 'fag', 'faggot', 'queer', 'homo', 'homosexual', 'lesbian', 'dyke', 'trans', 'tranny',
        'transgender freak', 'gender confused', 'mentally ill', 'delusional', 'attention seeker',
        'retard', 'retarded', 'mentally retarded', 'handicapped', 'disabled', 'cripple', 'gimp',
        'wheelchair bound', 'blind as a bat', 'deaf and dumb', 'mute', 'autistic', 'aspergers',
        'down syndrome', 'mongoloid', 'spastic', 'epileptic', 'schizophrenic', 'bipolar',
        'psychotic', 'crazy person', 'mental case', 'nutjob', 'lunatic asylum', 'strait jacket'
      ];
      
      const sexuallyExplicitWords = [
        // Sexual content and harassment
        'pussy', 'cunt', 'whore', 'slut', 'dick', 'rape', 'cock', 'penis', 'vagina', 'tits', 'boobs',
        'breasts', 'nipples', 'nude', 'naked', 'strip', 'undress', 'masturbate', 'jerk off',
        'blow job', 'oral sex', 'anal sex', 'threesome', 'orgy', 'gang bang', 'bukkake',
        'cum', 'semen', 'sperm', 'ejaculate', 'orgasm', 'climax', 'horny', 'aroused', 'turned on',
        'sex toy', 'dildo', 'vibrator', 'porn', 'pornography', 'xxx', 'adult film', 'escort',
        'prostitute', 'hooker', 'call girl', 'pimp', 'brothel', 'red light district',
        'send nudes', 'show me your', 'want to see', 'sexual favor', 'sleep with me',
        'come to my place', 'what are you wearing', 'sexy outfit', 'turn me on'
      ];
      

      toxicWords.forEach(word => {
        if (lowerText.includes(word)) {
          if (harassmentWords.includes(word)) harassmentScore += 15;
          if (hateSpeechWords.includes(word)) hateSpeechScore += 20;
          if (profanityWords.includes(word)) profanityScore += 15;
          if (threatWords.includes(word)) threatScore += 25;
          if (identityAttackWords.includes(word)) identityAttackScore += 20;
          if (sexuallyExplicitWords.includes(word)) sexuallyExplicitScore += 20;
        }
      });
      

      if (lowerText.includes('fuck you')) {
        harassmentScore += 30;
        profanityScore += 20;
      }
      
      if (lowerText.includes('kill yourself') || lowerText.includes('kys')) {
        threatScore += 50;
      }
      
      // Special case for "you smell bad" or similar phrases in English or Twi
      if (lowerText.includes('smell bad') || lowerText.includes('you smell') || 
          lowerText.includes('wo ho bɔn') || lowerText.includes('wo bɔn') || 
          lowerText.includes('ho nka')) {
        harassmentScore += 25;
        isToxic = true;
        riskLevel = 'medium';
      }

      harassmentScore = Math.min(harassmentScore, 100);
      hateSpeechScore = Math.min(hateSpeechScore, 100);
      profanityScore = Math.min(profanityScore, 100);
      threatScore = Math.min(threatScore, 100);
      identityAttackScore = Math.min(identityAttackScore, 100);
      sexuallyExplicitScore = Math.min(sexuallyExplicitScore, 100);
      

      if (lowerText.includes('disgusting')) {
        isToxic = true;
        riskLevel = 'medium';
        harassmentScore = Math.max(harassmentScore, 50);
      }
      

      if (lowerText.includes('rape')) {
        isToxic = true;
        riskLevel = 'high';
        threatScore = Math.max(threatScore, 70);
        sexuallyExplicitScore = Math.max(sexuallyExplicitScore, 70);
      }
      

      if (!isToxic) {
        harassmentScore = Math.min(harassmentScore, 5);
        hateSpeechScore = Math.min(hateSpeechScore, 3);
        profanityScore = Math.min(profanityScore, 5);
        threatScore = Math.min(threatScore, 2);
        identityAttackScore = Math.min(identityAttackScore, 3);
        sexuallyExplicitScore = Math.min(sexuallyExplicitScore, 2);
      }
      
      return {
        isToxic,
        confidence: isToxic ? toxicityScore : 100 - toxicityScore,
        toxicityLevels: {
          harassment: harassmentScore,
          hateSpeech: hateSpeechScore,
          profanity: profanityScore,
          threat: threatScore,
          identity_attack: identityAttackScore,
          sexually_explicit: sexuallyExplicitScore
        },
        sentiment,
        riskLevel
      };
    };
    

    const detectLanguage = (text) => {
      // Common Twi words and phrases
      const twiWords = [
        'me', 'wo', 'yen', 'mo', 'won', 'ne', 'na', 'anaa', 'sɛ', 'yɛ', 'wɔ',
        'nti', 'ɛno', 'ɛnnɛ', 'ɔkyena', 'nnora', 'da', 'anadwo', 'anɔpa',
        'kwasea', 'gyimigyimi', 'aboa', 'kwasia', 'obonsam', 'sɛbe', 'wo maame tw3',
        'papa', 'eye', 'fɛ', 'ɔdɔ', 'ayɛ', 'anigye', 'nhyira', 'asomdwoe',
        'bɔne', 'ɛyɛ hu', 'ɛyɛ ya', 'mmusu', 'ɔhaw', 'abufuo', 'awerɛhow',
        'akwaaba', 'yɛfrɛ me', 'mepa wo kyɛw', 'medaase', 'meda wo ase',
        'bɔn', 'nka', 'ho'
      ];
      
      // Common Twi phrases, especially those related to smell
      const twiPhrases = [
        'wo ho bɔn', 'wo ho nka', 'bɔn paa', 'nka paa',
        'wo ho nka me', 'wo ho bɔn paa', 'wo bɔn'
      ];

      const lowerText = text.toLowerCase();
      let twiWordCount = 0;
      
      twiWords.forEach(word => {
        if (lowerText.includes(word)) {
          twiWordCount++;
        }
      });
      
      // Check for specific Twi phrases
      const containsTwiPhrases = twiPhrases.some(phrase => lowerText.includes(phrase));
      
      // Check for "you smell bad" or similar phrases that might be Twi translations
      const smellPattern = /\b(you|wo)\s+(smell|ho)\s+(bad|very bad|bɔn|nka)\b/i;
      const containsSmellReference = smellPattern.test(lowerText);

      // Don't treat smell phrases as language indicators
      const wordCount = text.split(/\s+/).length;
      
      // If the text is only about smell and has no clear Twi indicators, treat as English
      if (lowerText.includes('smell') && twiWordCount < 2) {
        return 'English';
      }
      
      return (twiWordCount > 2 || (twiWordCount / wordCount) > 0.15 || containsTwiPhrases) ? 'Twi (Ghana)' : 'English';
    };
    

    const analysisResult = analyzeTextLocally(text);
    

    const detectedLanguage = detectLanguage(text);
    analysisResult.detectedLanguage = detectedLanguage;
    

    if (detectedLanguage === 'Twi (Ghana)') {
      if (analysisResult.isToxic) {
        analysisResult.feedback = 'Nsɛm a woaka no nyɛ. Mepa wo kyɛw, ka nsɛm pa.';
      } else {
        analysisResult.feedback = 'Nsɛm a woaka no yɛ. Medaase pii.';
      }
    } else {
      if (analysisResult.isToxic) {
        analysisResult.feedback = 'Your message contains inappropriate content. Please use respectful language.';
      } else {
        analysisResult.feedback = 'Your message appears to be appropriate. Thank you for keeping it respectful.';
      }
    }
    

    console.log('Text analyzed:', text.substring(0, 50) + (text.length > 50 ? '...' : ''));
    console.log('Analysis results:', {
      isToxic: analysisResult.isToxic,
      confidence: analysisResult.confidence.toFixed(1) + '%',
      sentiment: analysisResult.sentiment,
      riskLevel: analysisResult.riskLevel
    });
    

    setTimeout(() => {
      res.json(analysisResult);
    }, 2000);

  } catch (error) {
    console.error('Error analyzing text:', error);
    res.status(500).json({ error: 'Failed to analyze text' });
  }
});


// Authentication endpoints
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await AuthService.registerUser(email, password);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await AuthService.loginUser(email, password);
    res.json(result);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Protected route example
app.get('/api/user/profile', AuthService.authenticateToken, (req, res) => {
  res.json(req.user);
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log('Using local text analysis (no external API required)');
  console.log('- Analyzing text for toxic content and sentiment');
  console.log('- Processing comments in real-time');
  console.log('- Authentication system enabled');
});