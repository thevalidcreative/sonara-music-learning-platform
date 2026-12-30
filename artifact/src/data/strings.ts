import { scaleRun } from '../core/exercise';
import { N, Q, S, track } from './kit';
const B = track('bass', 'b'), G = track('lead', 'g'); let add = B.add;
/* ---------- Bass ---------- */
add(1,'String identification','Name the four strings and hear each one.',
 ['From thickest to thinnest: E, A, D, G. The thickest is nearest the ceiling when you play.','Each string is a fourth above the one before, five frets apart.'],
 [N('Open strings',60,'E1:2 A1:2 D2:2 G2:2'),N('Up and down',66,'E1 A1 D2 G2 G2 D2 A1 E1')],
 [Q('The thickest bass string is…','E',['G','A','D'],'E1, about 41 Hz.')],'notes');
add(1,'Standard tuning','Tune accurately before every session.',
 ['Open the tuner under Tools. Play a string, let it settle, and turn the peg until the needle sits in the centre. Come up to pitch from below; it holds better.','Laptop microphones hear low E weakly. If detection struggles, pluck nearer the bridge or use an audio interface.'],
 [N('Check each string',50,'E1:4 A1:4 D2:4 G2:4',{tip:'Aim to stay within 5 cents.'})],
 [Q('Tune to pitch from…','Below',['Above','Either, it makes no difference'],'It takes slack out of the string.')],'notes');
add(1,'Fretting','Get a clean note with little pressure.',
 ['Press just behind the fret, not on top of it. Use the fingertip and keep the thumb behind the neck.','One finger per fret: index, middle, ring, little cover four frets.'],
 [N('One finger per fret',60,'A1/1 A#1/2 B1/3 C2/4 B1/3 A#1/2 A1/1:2'),N('Same shape, next string',60,'D2 D#2 E2 F2 E2 D#2 D2:2')],
 [Q('Where should the finger press?','Just behind the fret',['On top of the fret','Midway between frets'],'Least pressure, least buzz.')],'technique');
add(1,'Fingerstyle','Alternate index and middle.',
 ['Rest the thumb on a pickup or the E string. Pull across the string and let the finger land on the next one.','Alternate strictly, i-m-i-m, even when you change string.'],
 [N('Eighths on one string',66,'A1:.5 A1:.5 A1:.5 A1:.5 A1:.5 A1:.5 A1:.5 A1:.5'),N('Changing string',66,'E1:.5 E1:.5 A1:.5 A1:.5 D2:.5 D2:.5 A1:.5 A1:.5')],
 [Q('Strict alternation means…','Never using the same finger twice in a row',['Always starting on the index','Using the thumb'],'It keeps your speed even.')],'technique');
add(1,'Picking','Use a pick for clarity and drive.',
 ['Hold the pick between thumb and the side of the index finger with only a little showing. Alternate down and up from the wrist.','Rest the side of your hand on the bridge for a tight, muted sound.'],
 [N('Alternate picking',80,'E1:.5 E1:.5 E1:.5 E1:.5 G1:.5 G1:.5 G1:.5 G1:.5 A1:.5 A1:.5 A1:.5 A1:.5 E1:2')],
 [Q('Pick motion should come from…','The wrist',['The shoulder','The thumb only'],'Small and relaxed.')],'technique');
add(1,'Root notes','Lock on to the root of each chord.',
 ['The root is the note a chord is named after. On beat 1 it is nearly always right.','Learn the names on the E and A strings up to fret 5, and you can play the roots of most songs.'],
 [N('Roots of C – G – Am – F',72,'C2:2 C2:2 G1:2 G1:2 A1:2 A1:2 F1:2 F1:2'),N('In eighths',76,'C2:.5 C2:.5 C2:.5 C2:.5 G1:.5 G1:.5 G1:.5 G1:.5 A1:.5 A1:.5 A1:.5 A1:.5 F1:.5 F1:.5 F1:.5 F1:.5')],
 [Q('Root of Am?','A',['C','E','M'],'The letter names the root.')],'groove');
add(1,'Playing with a metronome','Make the click feel like a bandmate.',
 ['Place your notes in the middle of the click. When that is easy, set the click to half speed and hear it as beats 2 and 4.'],
 [N('Quarter-note pulse',70,'A1 A1 A1 A1 D2 D2 D2 D2 E2 E2 E2 E2 A1:4')],
 [Q('A harder way to use a click is…','Hearing it on 2 and 4',['Turning it up','Playing without it'],'You must supply 1 and 3.')],'rhythm');
add(2,'Bass scales','Play major and minor in one position.',
 ['Start a major scale with your middle finger and the whole octave fits under four fingers with no shift. Start minor with the index finger.'],
 [S('G major',72,scaleRun('G1','Major')),S('A natural minor',72,scaleRun('A1','Natural minor')),S('A minor pentatonic',76,scaleRun('A1','Minor pentatonic'))],
 [Q('Start a one-position major scale with the…','Middle finger',['Index','Little finger'],'The index then reaches the fret below.')],'scales');
add(2,'Musical intervals','Learn fret shapes for the intervals you use most.',
 ['Fifth: up one string, up two frets. Octave: up two strings, up two frets. Fourth: up one string, same fret.','The shapes never change on a bass in standard tuning.'],
 [N('Root and fifth',76,'A1 E2 A1 E2 D2 A2 D2 A2'),N('Root, third, fifth',72,'C2 E2 G2 E2 C2:4')],
 [Q('Same fret, next higher string gives a…','Fourth',['Fifth','Third','Octave'],'Strings are tuned in fourths.')],'notes');
add(2,'Chord tones','Outline chords with 1, 3, 5 and 7.',
 ['Chord tones always fit. Put them on strong beats and use other notes to connect them.'],
 [N('Arpeggiate C – Am – F – G',72,'C2 E2 G2 E2 A1 C2 E2 C2 F1 A1 C2 A1 G1 B1 D2 B1')],
 [Q('Chord tones of G major?','G B D',['G A B','G C D'],'Root, third, fifth.')],'chords');
add(2,'Octaves','Use octave jumps for energy.',
 ['Fret the root with the index and the octave with the little finger, two strings up and two frets along. Mute the string between.'],
 [N('Disco octaves',104,'A1:.5 A2:.5 A1:.5 A2:.5 A1:.5 A2:.5 A1:.5 A2:.5 F1:.5 F2:.5 F1:.5 F2:.5 G1:.5 G2:.5 G1:.5 G2:.5')],
 [Q('The octave shape spans…','Two strings and two frets',['One string, two frets','Three strings'],'Up two, along two.')],'technique');
add(2,'Groove','Control where notes stop as well as start.',
 ['Note length is half of groove. Mute with either hand to make a clear gap before the snare.','Play fewer notes and place them better.'],
 [N('Leave the snare room',84,'E1:.5 r:.5 r:.5 E1:.5 G1:.5 r:.5 A1:1 E1:.5 r:.5 r:.5 E1:.5 D2:.5 r:.5 B1:1')],
 [Q('Groove depends on…','Note starts and note ends',['Only fast notes','Volume alone'],'Silence is part of the rhythm.')],'groove');
add(2,'Basslines','Turn roots into a line that leads.',
 ['Use a root on beat 1, chord tones after, and an approach note just before the next root, a step or half step away.'],
 [N('Approach notes',80,'C2 C2 G1 G#1 A1 A1 E2 E1 F1 F1 A1 F#1 G1 G1 B1 B1'),N('Riff in E',92,'E1:.5 E1:.5 G1:.5 A1:1 G1:.5 E1:.5 D2:.5 E1:.5 E1:.5 G1:.5 A1:1 A#1:.5 B1:1')],
 [Q('An approach note sits…','A step or half step from the next root',['An octave away','On beat 1'],'It makes arrival feel inevitable.')],'groove');
add(3,'Walking bass','Walk quarter notes through a progression.',
 ['Four quarters per bar. Root on 1, approach note on 4, chord or scale notes between.','Sing the line first. If you can sing it, it probably walks.'],
 [N('Walk a ii – V – I',92,'D2 F2 A2 G#2 G2 F2 D2 B1 C2 E2 G2 E2 C2:4'),N('Twelve-bar opening in A',96,'A1 C#2 E2 F#2 G2 F#2 E2 C#2 D2 F#2 A2 F#2 E2 D2 C#2 B1 A1:4')],
 [Q('Beat 4 usually holds…','An approach note',['A rest','The root'],'It pulls into the next bar.')],'melody');
add(3,'Playing with drums','Join the kick drum.',
 ['Listen for the kick and match it. Bass and kick together sound like one instrument with pitch.','Practise with the drum part in the Song Studio: mute the bass track and take its place.'],
 [N('Lock to a syncopated kick',84,'E1:.75 E1:.75 E1:.5 r:.5 E1:.5 G1:.5 A1:.5 E1:.75 E1:.75 E1:.5 r:.5 D2:.5 B1:.5 A1:.5')],
 [Q('Which drum does bass lock to first?','Kick',['Crash','Hi-hat'],'They share the low end.')],'groove');
/* ---------- Lead guitar ---------- */
add = G.add;
add(1,'String identification','Name the six strings.',
 ['Low to high: E A D G B E. Players number them from the thinnest, so high E is string 1.','Between strings the distance is five frets, except G to B, which is four.'],
 [N('Open strings up',60,'E2 A2 D3 G3 B3 E4:3'),N('Open strings down',60,'E4 B3 G3 D3 A2 E2:3')],
 [Q('Which pair is four frets apart?','G and B',['E and A','D and G','B and E'],'That is why shapes shift there.')],'notes');
add(1,'Standard tuning','Tune quickly and check by ear.',
 ['Use the tuner under Tools, one string at a time, muting the others. Then play fret 5 of one string against the next open string: they should match, or fret 4 for G to B.'],
 [N('Slow tuning check',50,'E2:2 A2:2 D3:2 G3:2 B3:2 E4:2')],
 [Q('Which fret on G matches open B?','4',['5','7','3'],'G to B is a major third.')],'notes');
add(1,'Basic picking','Strike one string at a time, down and up.',
 ['Hold the pick lightly with a few millimetres showing. Pick from the wrist and barely pass the string.','Alternate picking is a habit: down on the beat, up on the "and".'],
 [N('Alternate on one string',72,'E4:.5 E4:.5 E4:.5 E4:.5 E4:.5 E4:.5 E4:.5 E4:.5'),N('Crossing strings',63,'G3:.5 G3:.5 B3:.5 B3:.5 E4:.5 E4:.5 B3:.5 B3:.5 G3:2')],
 [Q('On the "and" you pick…','Up',['Down','Twice'],'The hand keeps moving evenly.')],'technique');
add(1,'Fretting','Play clean notes with a light touch.',
 ['Press just behind the fret with the tip of the finger. Find the least pressure that still rings clearly; most people use far too much.'],
 [N('Spider on the high E',60,'F4 F#4 G4 G#4 G4 F#4 F4:2'),N('First-position tune',69,'E4 G4 E4 D4 C4 D4 E4:2')],
 [Q('A buzzing note usually means…','You are too far from the fret',['The pick is too thin','The string is too new'],'Move closer to it before pressing harder.')],'technique');
add(1,'Pentatonic scales','Learn the shape most solos start from.',
 ['The minor pentatonic has five notes and no half steps, so every note is usable. At fret 5 it is A minor: 5-8, 5-7, 5-7, 5-7, 5-8, 5-8.','Learn it up, down, then in small pieces. Music lives in the pieces.'],
 [S('A minor pentatonic',66,scaleRun('A2','Minor pentatonic',1)),N('Top-string phrase',66,'A4 C5 A4 G4 E4 G4 A4:2')],
 [Q('How many notes in a pentatonic scale?','5',['7','6','8'],'Penta means five.')],'scales');
add(2,'Major and minor scales','Play both and know how they relate.',
 ['C major and A minor share the same notes. The home note, the one that feels like rest, tells you which you are in.'],
 [S('C major',72,scaleRun('C3','Major')),S('A natural minor',72,scaleRun('A2','Natural minor')),S('G major in eighths',66,scaleRun('G3','Major',.5))],
 [Q('E minor shares its notes with…','G major',['C major','D major'],'G is three half steps above E.')],'scales');
add(2,'Scale fluency','Move through scales in patterns, not just in order.',
 ['Practise in thirds and in groups of four. Real melodies skip and turn back.'],
 [N('Thirds in C',63,'C4:.5 E4:.5 D4:.5 F4:.5 E4:.5 G4:.5 F4:.5 A4:.5 G4:.5 B4:.5 A4:.5 C5:.5 B4:1 C5:1'),N('Groups of four',60,'A3:.5 C4:.5 D4:.5 E4:.5 C4:.5 D4:.5 E4:.5 G4:.5 D4:.5 E4:.5 G4:.5 A4:.5 A4:2')],
 [Q('Why practise patterns?','Melodies rarely run straight up a scale',['They are easier','To avoid the metronome'],'Patterns teach musical movement.')],'scales');
add(2,'Bending','Bend to an exact pitch.',
 ['Support the bending finger with the ones behind it and turn the wrist. Do not push with one finger alone.','Play the target note first, then bend to match it. SONARA shows cents, so you can see whether you arrived. Bends are heard as a pitch change, so timing on them is approximate.'],
 [N('Hear the target, then bend to it',50,'E4:2 D4:1 E4:3 r:2',{tip:'Bend D up a whole step to match E.'}),N('Half and whole',50,'G4:1 G#4:2 r:1 G4:1 A4:2 r:1')],
 [Q('A whole-step bend raises the note by…','2 frets',['1 fret','3 frets'],'Two half steps.')],'technique');
add(2,'Slides','Connect notes without picking again.',
 ['Keep pressure on while you move. Look at the destination fret, not at your finger.'],
 [N('Slides in pairs',60,'A4 B4:2 r E4 G4:2 r'),N('Phrase with slides',66,'C5:.5 D5:1.5 C5 A4 G4:.5 A4:1.5 r:2')],
 [Q('While sliding, look at…','The destination',['The picking hand','The headstock'],'Your hand follows your eyes.')],'technique');
add(2,'Hammer-ons','Sound a note with the fretting hand.',
 ['Pick once, then bring the next finger down fast and close to the fret. Speed of the finger makes the volume, not force.'],
 [N('Open to fretted',60,'E4:.5 G4:.5 E4:.5 G4:.5 B3:.5 D4:.5 B3:.5 D4:.5'),N('In the pentatonic',60,'A3:.5 C4:.5 D4:.5 E4:.5 G4:.5 A4:.5 A4:1',{tip:'Pick the first of each pair.'})],
 [Q('A louder hammer-on needs…','A faster finger',['A harder squeeze','A heavier pick'],'Impact speed sets the string moving.')],'technique');
add(2,'Pull-offs','Sound a lower note by flicking the finger away.',
 ['Have the lower note already fretted. Pull slightly down as you release so the finger plucks the string.'],
 [N('Pull to open',60,'G4:.5 E4:.5 G4:.5 E4:.5 D4:.5 B3:.5 D4:.5 B3:.5'),N('Hammer and pull',56,'E4:.5 G4:.5 E4:1 A4:.5 C5:.5 A4:1')],
 [Q('Before a pull-off, the lower note should be…','Already fretted',['Open always','Picked'],'It must be ready to sound.')],'technique');
add(3,'Vibrato','Make held notes sing.',
 ['Rock the string gently, returning to pitch each time. Keep it even: slow and wide or quick and narrow, but regular.','The pitch display shows the wobble. Aim for equal swings on every cycle.'],
 [N('Held notes',56,'A4:4 E4:4 G4:4 A4:4')],
 [Q('Good vibrato is above all…','Even',['Very fast','As wide as possible'],'Regularity sounds intentional.')],'technique');
add(3,'Melodic phrasing','Play sentences, not scales.',
 ['A phrase has a start, a point and a breath. Sing before you play, and stop where you would inhale.','Ask a question that ends away from home. Answer it by landing on the root.'],
 [N('Question and answer',76,'A4:.5 C5:.5 D5 C5:1.5 r:.5 A4:.5 G4:.5 E4 G4 A4:1.5 r:.5'),N('Space',72,'E4:.5 G4:.5 A4:1 r:2 C5:.5 A4:.5 G4:1 r:2')],
 [Q('An "answer" phrase typically ends on…','The root',['Any bend','The 7th'],'It feels like arrival.')],'melody');
add(3,'Improvisation','Solo with intention over a backing.',
 ['Set a rule: three notes only, or only one string. Limits produce ideas.','Target the 3rd of each chord as it arrives. Use the Song Studio with the melody muted as your backing track.'],
 [N('Target the thirds',76,'E4:.5 G4:.5 A4 C5:2 B4:.5 A4:.5 G4 B4:2 C5:.5 D5:.5 E5 C5:2 A4:4',{tip:'Over Am – G – C – F.'})],
 [Q('A useful limit when improvising?','Use only three notes',['Use every scale you know','Never repeat'],'Constraint forces rhythm and phrasing.')],'improvisation');
export const bass = B.list, lead = G.list;
