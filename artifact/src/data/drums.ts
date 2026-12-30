import { D, Q, track } from './kit';
const { list, add } = track('drums', 'd');
const H8 = 'x-x-x-x-x-x-x-x-', BACK = '----x-------x---', ONE3 = 'x-------x-------';
/* ---------- Beginner ---------- */
add(1,'Understanding the drum kit','Name each part and know its job.',
 ['The kick is the low pulse, played with your foot. The snare is the sharp backbeat. The hi-hat keeps time. Together they make almost every groove.','Toms are for fills and colour. The ride is an alternative timekeeper. The crash marks big moments.'],
 [D('Meet the core three',60,{kick:'x---------------',snare:'----x-----------',hhc:'--------x---x---'})],
 [Q('Which drum normally plays the backbeat?','Snare',['Kick','Crash','Floor tom'],'It lands on 2 and 4.')],'notes');
add(1,'Holding the sticks','Find the balance point and let the stick bounce.',
 ['Pinch the stick between thumb and the first joint of the index finger, about a third of the way up. The other fingers wrap loosely.','Drop the stick on a pad. It should bounce several times. If it stops dead, you are squeezing.','Palms face down, with the sticks forming a V over the drum.'],
 [D('Free strokes, right hand',60,{snare:'x---x---x---x---'},{st:'R',tip:'Let the stick come back by itself.'}),D('Free strokes, left hand',60,{snare:'x---x---x---x---'},{st:'L'})],
 [Q('Where does most control come from?','Thumb and index finger',['A tight fist','The shoulder'],'This pinch is the fulcrum.')],'technique');
add(1,'Sitting position','Set up the stool and kit around your body.',
 ['Thighs should slope slightly down, with knees a little wider than hips. Sit on the front half of the stool with a tall back.','Put the snare just above thigh height. You should reach every drum without leaning.'],
 [D('Reach test',56,{snare:'x---------------',tom1:'----x-----------',floor:'--------x-------',hhc:'------------x---'})],
 [Q('Your thighs should be…','Sloping slightly downward',['Pointing up','Perfectly flat and tight'],'It frees the hip for pedal work.')],'technique');
add(1,'Hand positioning','Strike the same spot at the same height.',
 ['Aim for the centre of the snare. Start each stroke from the same height, around 20 cm, so the volume matches.','Even spacing between hands matters more than speed. The camera can track each hand separately here.'],
 [D('Alternating singles',60,{snare:'x---x---x---x---'},{st:'RLRL'}),D('Alternating eighths',60,{snare:H8},{st:'RLRL'})],
 [Q('What makes two strokes equally loud?','Equal stick height',['Equal grip pressure','Closing your eyes'],'Height controls speed at impact.')],'technique');
add(1,'Quarter notes','Lock four even hits to the click.',
 ['One hit for each beat, four to a bar. The aim is to make the click disappear underneath your stroke.','If you hear a double sound, you are early or late. SONARA tells you which.'],
 [D('Quarters on snare',70,{snare:'x---x---x---x---'},{st:'RLRL'}),D('Quarters on hi-hat',80,{hhc:'x---x---x---x---'})],
 [Q('How many quarter notes fill a 4/4 bar?','4',['8','2','16'],'Four beats, one quarter each.')],'rhythm');
add(1,'Counting beats','Count aloud while you play.',
 ['Say "1 and 2 and 3 and 4 and". Numbers are the beats; "and" is exactly halfway.','Counting aloud feels awkward, then it becomes automatic. It is how you always know where you are.'],
 [D('Count and clap the numbers',66,{snare:'x---x---x---x---'}),D('Only the "ands"',60,{snare:'--x---x---x---x-'},{tip:'Say the numbers and play the "ands".'})],
 [Q('The "and" of 2 falls…','Halfway between 2 and 3',['On beat 2','Just before 2'],'It splits the beat in two.')],'rhythm');
add(1,'Bass drum technique','Play clean, even kicks.',
 ['Heel-down gives control at low volume; heel-up gives power by using the whole leg. Learn heel-down first.','Let the beater rebound. Pressing it into the head chokes the sound.'],
 [D('Kick on 1 and 3',70,{kick:ONE3}),D('Four on the floor',80,{kick:'x---x---x---x---'})],
 [Q('What usually chokes a kick sound?','Burying the beater in the head',['Playing on the beat','Wearing shoes'],'Let it bounce back.')],'technique');
add(1,'The snare backbeat','Put a confident hit on 2 and 4.',
 ['Beats 2 and 4 are where people clap. Hit the centre, and let the rim ring only when you want a crack.'],
 [D('Backbeat alone',72,{snare:BACK}),D('Kick and snare',76,{kick:ONE3,snare:BACK})],
 [Q('The backbeat falls on…','2 and 4',['1 and 3','Every beat'],'It answers the kick.')],'groove');
add(1,'Hi-hat timekeeping','Keep steady eighths.',
 ['Play the hat with the tip of the stick and keep the pedal closed. Cross your right hand over the left if you play right-handed.','Let the numbers be slightly stronger than the "ands". It breathes better.'],
 [D('Eighths on the hat',72,{hhc:H8}),D('Hat and snare',72,{hhc:H8,snare:BACK})],
 [Q('How many eighth notes in a 4/4 bar?','8',['4','16','12'],'Two for each beat.')],'rhythm');
add(1,'Eighth-note patterns','Vary kick placement under steady hats.',
 ['Keep the hat going whatever happens. Add the kick on different "ands" and notice how the feel changes.'],
 [D('Kick on the "and" of 3',72,{hhc:H8,snare:BACK,kick:'x-------x-x-----'}),D('Kick on the "and" of 2',72,{hhc:H8,snare:BACK,kick:'x-----x-x-------'})],
 [Q('What must not change when the kick moves?','The hi-hat',['The crash','The tempo of the snare fill'],'It holds the time.')],'groove');
add(1,'Basic coordination','Combine limbs one at a time.',
 ['Build a groove in layers: hat, then snare, then kick. Add a layer only when the one before it runs by itself.'],
 [D('Layer 1 and 2',66,{hhc:H8,snare:BACK}),D('All three layers',66,{hhc:H8,snare:BACK,kick:ONE3})],
 [Q('When do you add the next layer?','When the current one is automatic',['Straight away','After speeding up'],'Your attention is limited.')],'coordination');
add(1,'Simple grooves','Play three beats that fit hundreds of songs.',
 ['This is the rock beat you have been building. Four bars without stopping is worth more than one perfect bar.'],
 [D('Rock beat',80,{hhc:H8,snare:BACK,kick:ONE3},{rep:4}),D('Four-on-the-floor',100,{hhc:'--x---x---x---x-',snare:BACK,kick:'x---x---x---x---'},{rep:4}),D('Half-time',76,{hhc:H8,snare:'--------x-------',kick:'x-----x---------'},{rep:4})],
 [Q('In half-time the snare is on…','3',['2 and 4','1'],'It makes the bar feel twice as long.')],'groove');
/* ---------- Intermediate ---------- */
add(2,'Sixteenth notes','Divide each beat in four.',
 ['Count "1 e and a". Alternate hands: the right plays numbers and "ands", the left plays "e" and "a".'],
 [D('Straight sixteenths',60,{snare:'xxxxxxxxxxxxxxxx'},{st:'RLRL'}),D('Sixteenth hats',66,{hhc:'xxxx-xxxxxxx-xxx',snare:BACK,kick:ONE3},{tip:'The right hand leaves the hat to play the snare.'})],
 [Q('The syllables of a sixteenth-note beat?','1 e and a',['1 and','1 trip let'],'Four even parts.')],'rhythm');
add(2,'Ghost notes','Add quiet notes that make a groove roll.',
 ['A ghost note starts 2 to 3 cm above the drum. It should be felt more than heard.','The contrast matters. Keep the backbeat full and the ghosts tiny.'],
 [D('Ghosts around the backbeat',66,{hhc:H8,snare:'---oX--o-o--X--o',kick:'x-------x-------'})],
 [Q('Ghost notes start from…','Very low',['Shoulder height','The rim'],'Low height means low volume.')],'technique');
add(2,'Accents','Control two stick heights.',
 ['High for accents, low for taps. After an accent the stick must stop low, ready for the tap: this is a down stroke.'],
 [D('Accent every four',66,{snare:'XxxxXxxxXxxxXxxx'},{st:'RLRL'}),D('Moving accent',60,{snare:'XxxxxXxxxxXxxxxX'},{st:'RLRL'})],
 [Q('A down stroke begins high and ends…','Low',['High','On the rim'],'It prepares a quiet note.')],'technique');
add(2,'Rudiments','Learn the vocabulary of drumming.',
 ['Rudiments are sticking patterns. Singles are RLRL, doubles RRLL, and paradiddles mix the two. Everything else grows from these.'],
 [D('Single stroke roll',72,{snare:'xxxxxxxxxxxxxxxx'},{st:'RLRL'}),D('Single stroke four',63,{snare:'xxxx--xxxx--'},{st:'RLRL',per:3,rep:2,tip:'Four quick notes, then rest.'})],
 [Q('RRLL is a…','Double stroke',['Paradiddle','Flam'],'Two hits for each hand.')],'technique');
add(2,'Double strokes','Get two even notes from one motion.',
 ['The first note is a throw, the second a catch: the fingers push it so it matches the first.','Play slowly enough to hear whether the second note is weaker. It usually is.'],
 [D('Doubles',58,{snare:'xxxxxxxxxxxxxxxx'},{st:'RRLL'})],
 [Q('Which note of a double tends to be weak?','The second',['The first'],'It relies on the fingers.')],'technique');
add(2,'Paradiddles','Combine singles and doubles.',
 ['RLRR LRLL. The lead hand swaps every beat, and the accent on the first note moves with it.','Move the right hand to the hat and the left to the snare: instant funk groove.'],
 [D('Single paradiddle',60,{snare:'XxxxXxxxXxxxXxxx'},{st:'RLRRLRLL'}),D('Paradiddle groove',60,{hhc:'x-xx-x--x-xx-x--',snare:'-o--X-oo-o--X-oo',kick:'x-------x-------'})],
 [Q('A single paradiddle is…','R L R R L R L L',['R R L L R R L L','R L R L R L R L'],'Two singles and a double.')],'technique');
add(2,'Drum fills','Move around the kit and come home on 1.',
 ['A fill is a bridge between sections. Its most important note is the crash after it, on beat 1.','Start with four sixteenths on each drum. Keep counting right through.'],
 [D('One-bar fill',66,{snare:'xxxx------------',tom1:'----xxxx--------',tom2:'--------xxxx----',floor:'------------xxxx'},{st:'RLRL',rep:2}),D('Groove into fill',72,{hhc:'x-x-x-x-x-x-x-x-x-x-x-x---------',snare:'----x-------x-------x---xxxx----',floor:'----------------------------xxxx',kick:'x-------x-------x-------x-------'},{rep:1})],
 [Q('The most important note of a fill?','The 1 after it',['The first tom','The loudest'],'It returns everyone to the groove.')],'groove');
add(2,'Hi-hat variations','Open, close and accent for shape.',
 ['Open the hat just before a hit and close it on the next beat. The "and" of 4 is the classic spot.'],
 [D('Open on the "and" of 4',76,{hhc:'x-x-x-x-x-x-x---',hho:'--------------x-',snare:BACK,kick:ONE3}),D('Disco hats',108,{hhc:'x---x---x---x---',hho:'--x---x---x---x-',snare:BACK,kick:'x---x---x---x---'})],
 [Q('Disco opens the hat on…','Every "and"',['Every beat','Beat 1'],'It answers each kick.')],'groove');
add(2,'Kick and snare coordination','Place kicks between the hands.',
 ['Find where the kick lands without a hat hit. Those lone sixteenths need attention: practise just that beat in a loop.'],
 [D('Kick on the "a"',66,{hhc:H8,snare:BACK,kick:'x--x----x-x-----'}),D('Syncopated kick',66,{hhc:H8,snare:BACK,kick:'x--x--x---x--x--'})],
 [Q('Hardest kicks to place?','Those between hat notes',['Those on beat 1','Those with the snare'],'Nothing else marks that moment.')],'coordination');
add(2,'Groove consistency','Hold one beat, unchanged, for eight bars.',
 ['Professional time is boring in the best way. Watch the consistency score, not only the timing score: always 15 ms late is a feel; random is a problem.'],
 [D('Eight bars, no changes',84,{hhc:H8,snare:BACK,kick:'x-----x-x-------'},{rep:8})],
 [Q('Being always slightly late, evenly, is…','A feel',['An error in consistency','Impossible'],'Consistency is about variation.')],'groove');
add(2,'Tempo control','Play slow, medium and fast without drifting.',
 ['Slow tempos are harder because the gaps are bigger. Subdivide in your head to fill them.','Fills tend to rush. Practise the groove-fill-groove change with the click on.'],
 [D('Slow groove',54,{hhc:H8,snare:BACK,kick:ONE3}),D('Fast groove',120,{hhc:H8,snare:BACK,kick:ONE3},{rep:4})],
 [Q('How do you steady a slow tempo?','Subdivide mentally',['Play louder','Watch your hands'],'Smaller units are easier to judge.')],'rhythm');
/* ---------- Advanced ---------- */
add(3,'Polyrhythms','Layer three against two and four against three.',
 ['A polyrhythm is two even pulses sharing one cycle. For 3:2 the combined rhythm is "not dif-fi-cult". For 4:3 try "pass the gold-en but-ter".','Feel one side as home and the other as visitor. Then swap.'],
 [D('Three over two',60,{ride:'x-x-x-',snare:'x--x--'},{per:3,rep:4}),D('Four over three',50,{ride:'x--x--x--x--',kick:'x---x---x---'},{rep:3,bar:3})],
 [Q('In 4:3, how many combined hits per cycle?','6',['7','12','4'],'4 + 3 − 1 shared.')],'coordination');
add(3,'Syncopation','Accent the weak places on purpose.',
 ['Syncopation works against a clear pulse, so keep the hat or foot steady. Read a rhythm line with the kick while the hands hold time.'],
 [D('Displaced backbeat',76,{hhc:H8,snare:'----x----x--x---',kick:'x-x-----x-x-----'}),D('Pushes',80,{hhc:H8,snare:BACK,kick:'x-----x---x---x-'})],
 [Q('Syncopation needs…','A steady pulse to push against',['A faster tempo','No hi-hat'],'Without the pulse it is just a different beat.')],'rhythm');
add(3,'Advanced rudiments','Flams, drags and paradiddle-diddles.',
 ['A flam is a quiet grace note just before a main note: low hand, high hand, dropped together. Notated here as a single hit.','The paradiddle-diddle, RLRRLL, stays on one lead hand and flies at speed.'],
 [D('Paradiddle-diddle',66,{snare:'XxxxxxXxxxxx'},{st:'RLRRLL',per:3,rep:2}),D('Six-stroke roll',60,{snare:'XxxxxXXxxxxX'},{st:'RLLRRL',per:3,rep:2})],
 [Q('Paradiddle-diddle sticking?','R L R R L L',['R L R R L R','R R L R L L'],'One paradiddle and an extra double.')],'technique');
add(3,'Independence','Free each limb from the others.',
 ['Hold an ostinato, a repeating pattern, in three limbs. Play simple rhythms with the fourth. Move on only when the ostinato does not flinch.'],
 [D('Snare against ride',60,{ride:'x---x-x-x---x-x-',hhc:'----x-------x---',snare:'--x-------x-----'}),D('Kick reads, hands hold',60,{ride:H8,snare:BACK,kick:'x--x--x-x-x---x-'})],
 [Q('An ostinato is…','A repeating pattern',['A fill','A loud accent'],'It is the anchor for independence.')],'coordination');
add(3,'Gospel drumming','Big dynamics, quick chops, deep pocket.',
 ['Gospel drummers serve the song first: soft verses, rising choruses, then short, fast fills called chops.','Learn chops as small linear cells such as R L K K. Repeat and move them round the kit.'],
 [D('Shout beat',138,{hhc:'x-x-x-x-x-x-x-x-',snare:'--x---x---x---x-',kick:'x---x---x---x---'},{rep:4}),D('R L K K chop',66,{tom1:'x---x---x---x---',snare:'-x---x---x---x--',kick:'--xx--xx--xx--xx'})],
 [Q('A gospel "chop" is…','A short, fast fill phrase',['A cymbal type','A slow ballad'],'Built from small cells.')],'groove');
add(3,'Jazz drumming','Swing the ride and comp around it.',
 ['The ride carries the time: ding, ding-a-ding. The hat closes on 2 and 4. The kick is feathered, almost inaudible.','Swing eighths fall in triplets: the "and" moves to the third part of the beat.'],
 [D('Swing ride',100,{ride:'x--x-xx--x-x',hhc:'---x-----x--'},{per:3,rep:4}),D('With snare comping',96,{ride:'x--x-xx--x-x',hhc:'---x-----x--',snare:'-----o---o--'},{per:3,rep:4})],
 [Q('In swing the hi-hat foot plays…','2 and 4',['1 and 3','All eighths'],'It gives the lift.')],'groove');
add(3,'Funk grooves','Build a pocket from ghosts and space.',
 ['Funk centres on the 1. Everything else dances around it. Sixteenth-note ghosts link the backbeats.'],
 [D('Sixteenth funk',88,{hhc:H8,snare:'----X--o-o--X--o',kick:'x-x-------xx----'},{rep:4}),D('Broken hats',84,{hhc:'x-xxx-x-x-xxx-x-',snare:'----X--o-o--X---',kick:'x--x--x---x-----'},{rep:4})],
 [Q('Funk puts most weight on…','The 1',['The "and" of 2','Beat 3'],'Everyone meets there.')],'groove');
add(3,'Linear drumming','Never play two limbs at once.',
 ['In a linear groove every hit stands alone. It sounds busy, yet each limb does little.','Say the limbs aloud: "hat snare kick hat". Speech exposes hesitation.'],
 [D('Linear groove',72,{hhc:'x-x--xx-x-x--xx-',snare:'-o--X--o-o--X--o',kick:'---x-------x----'},{rep:4})],
 [Q('Linear means…','No two limbs together',['Only quarter notes','Snare only'],'One sound at a time.')],'coordination');
add(3,'Advanced fills','Phrase across the barline.',
 ['Group sixteenths in threes or fives so accents drift against the beat. Resolve on 1.','Orchestrate the same sticking three ways before learning a new one.'],
 [D('Groups of three',69,{tom1:'x-----x-----x---',snare:'-xx-xx-xx-xx-xx-',floor:'---x-----x-----x'},{st:'RLL',rep:2}),D('Six-note fill',63,{snare:'xxxx-----xxx',tom1:'----xx------',floor:'------xxx---'},{per:6,rep:2,bar:2})],
 [Q('Sixteen sixteenths in groups of three leave over…','1',['0','2','4'],'5 × 3 = 15.')],'groove');
add(3,'Dynamic control','Play the same groove at four volumes.',
 ['Change stick height, not tempo. Quiet playing tends to slow; loud playing tends to rush. Watch the tempo reading.'],
 [D('Soft groove',80,{hhc:H8,snare:'----o-------o---',kick:ONE3},{rep:4,tip:'As quiet as you can while staying even.'}),D('Loud groove',80,{hhc:H8,snare:'----X-------X---',kick:ONE3},{rep:4})],
 [Q('Playing louder tends to make drummers…','Speed up',['Slow down','Stop'],'Energy leaks into tempo.')],'technique');
add(3,'Drum improvisation','Trade fours with yourself.',
 ['Play four bars of time, then four bars of ideas. Take one rhythm, repeat it, move it to another drum, then change its ending.','Silence is a legitimate idea.'],
 [D('Motif and variation',84,{snare:'x--x--x---------',kick:'----------x-x---'},{rep:2}),D('Motif on the toms',84,{tom1:'x--x------------',floor:'------x---------',snare:'----------x-x---'},{rep:2})],
 [Q('A good solo starts with…','One clear idea, developed',['Every fill you know','Maximum speed'],'Repetition lets listeners follow.')],'improvisation');
export default list;
