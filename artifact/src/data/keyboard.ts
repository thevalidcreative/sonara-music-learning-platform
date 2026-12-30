import { scaleRun } from '../core/exercise';
import { N, Q, S, track } from './kit';
const { list, add } = track('keyboard', 'k');
const RH = [1,2,3,1,2,3,4,5], LH = [5,4,3,2,1,3,2,1];
/* ---------- Beginner ---------- */
add(1,'Understanding the keyboard','Find your way around: low to the left, high to the right, and a pattern that repeats.',
 ['Every key to the right sounds higher; every key to the left sounds lower. That is the whole layout.','Look at the black keys. They come in groups of two and three, over and over. That pattern is your map: it lets you find any note without counting from the end.','Sit so your elbows are level with the keys, facing the middle of the instrument.'],
 [N('Low, middle, high',60,'C3:2 C4:2 C5:2 r:2 C5:2 C4:2 C3:2',{tip:'Listen for the same note at three heights.'}),N('Steps to the right',60,'C4/1 D4/2 E4/3 r C4/1 D4/2 E4/3 r')],
 [Q('Which way do you move to play a higher note?','To the right',['To the left','Toward the lid'],'Pitch rises from left to right.'),Q('Black keys are arranged in groups of…','Two and three',['Two only','Three and four'],'Twos and threes alternate along the whole keyboard.')],'notes','C3 C4 C5');
add(1,'Identifying white keys','Use the black-key groups to name any white key.',
 ['The white key just left of a group of two black keys is C. The one between the two is D. The one to their right is E.','Around a group of three: F is just to the left, G and A sit between, and B is to the right.','Find C first, then F. Every other white key is next door to one of them.'],
 [N('Around the two blacks',60,'C4/1 D4/2 E4/3 D4/2 C4/1:4'),N('Around the three blacks',60,'F4/1 G4/2 A4/3 B4/4 A4/3 G4/2 F4/1:2')],
 [Q('Which white key sits between the two black keys?','D',['C','G','A'],'C, D, E surround the pair; D is in the middle.'),Q('What is just left of the three black keys?','F',['B','E','C'],'F begins the group of three.')],'notes','C4 D4 E4 F4 G4 A4 B4');
add(1,'Identifying black keys','Name the black keys as sharps and flats.',
 ['A sharp (#) means the very next key to the right. A flat (b) means the very next key to the left.','So the black key between C and D has two names: C# and Db. Same key, same sound. Which name you use depends on the key of the music.','There is no black key between E and F, or between B and C.'],
 [N('Group of two',60,'C#4/2 D#4/3 C#4/2 D#4/3:1 C#4/2:4'),N('Group of three',60,'F#4/2 G#4/3 A#4/4 G#4/3 F#4/2:4')],
 [Q('Another name for C# is…','Db',['Cb','D#','Bb'],'The key between C and D can be named from either side.'),Q('Which pair has no black key between them?','E and F',['F and G','A and B','C and D'],'E–F and B–C are neighbours.')],'notes','C#4 D#4 F#4 G#4 A#4');
add(1,'The seven letter names','Play and name C, D, E, F, G, A and B in and out of order.',
 ['Music uses only seven letters. After G it starts again at A.','Say each name aloud as you play it. Speaking joins the name, the place and the sound in your memory.'],
 [N('In order',60,'C4/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5'),N('Out of order',56,'C4 G4 E4 A4 D4 F4 B4 C5',{tip:'Look for the black-key group before each note.'})],
 [Q('Which letter follows G?','A',['H','B','C'],'The musical alphabet runs A to G and repeats.')],'notes','C4 D4 E4 F4 G4 A4 B4');
add(1,'Octaves','Hear and find the same note in different places.',
 ['An octave is the distance from one note to the next one with the same letter: twelve keys counting black and white.','The higher note vibrates exactly twice as fast, which is why the two sound like the same note at different heights.','Octaves are numbered. The number changes at C, so B3 is followed by C4.'],
 [N('C octaves',60,'C3:1 C4:1 C5:1 C4:1 C3:4'),N('G and A octaves',60,'G3 G4 G3 G4 A3 A4 A3 A4')],
 [Q('How many keys, black and white, make one octave step?','12',['7','8','10'],'Twelve half steps take you to the same letter.'),Q('What comes right after B3?','C4',['C3','B4','A4'],'The octave number goes up at C.')],'notes','C3 C4 C5');
add(1,'Middle C','Find middle C instantly and use it as home base.',
 ['Middle C is C4, the C nearest the centre of a full piano. On a 61-key keyboard it is the third C from the left; on 49 keys it is also the third; on 88 keys it is the fourth.','In written music it sits on its own short line between the two staves.'],
 [N('Leave and return',60,'C4/1 E4/3 C4/1 G4/5 C4/1 D4/2 C4/1:2'),N('Left hand to right hand',60,'r r r r C4/1 D4/2 E4/3 C4/1',{l:'C4/1 B3/2 A3/3 C4/1'})],
 [Q('Middle C is also called…','C4',['C3','C5','C1'],'In scientific pitch naming, middle C is C4.')],'notes','C4');
add(1,'Finger numbers','Use the right finger without thinking about it.',
 ['Both thumbs are 1, and you count outward to the little finger, 5. The hands mirror each other.','Good fingering is a plan made in advance: it means you never run out of fingers. Follow the numbers even when another finger seems easier.'],
 [N('Right hand 1 to 5',66,'C4/1 D4/2 E4/3 F4/4 G4/5 F4/4 E4/3 D4/2 C4/1:4'),N('Left hand 5 to 1',66,'',{l:'C3/5 D3/4 E3/3 F3/2 G3/1 F3/2 E3/3 D3/4 C3/5:4'})],
 [Q('Which finger is number 3?','Middle',['Index','Ring','Thumb'],'Thumb 1, index 2, middle 3, ring 4, little 5.')],'technique','C4 D4 E4 F4 G4');
add(1,'Hand position','Set up a relaxed, curved hand that can play for hours.',
 ['Let your arm hang, then bring the hand to the keys without changing its shape. That natural curve is your playing position.','Play on the pads near the fingertips. Keep the wrist level with the back of the hand, neither sagging nor arched.','If you feel tension in the forearm, stop, drop your arm, and start again. With the camera on, SONARA can point out very straight or bunched fingers. It cannot judge tension; only you can feel that.'],
 [N('Five-finger walk, slow',54,'C4/1 D4/2 E4/3 F4/4 G4/5 F4/4 E4/3 D4/2 C4/1:4',{tip:'Every note equally loud. Fingers 4 and 5 usually need more care.'})],
 [Q('Which part of the finger touches the key?','The pad near the tip',['The flat of the finger','The nail'],'The pad gives control without collapsing the joint.')],'technique');
add(1,'Right hand melodies','Play a phrase in five-finger position, evenly.',
 ['Rest five fingers on C, D, E, F and G. Each finger owns one key, so you can look at the music and not at your hand.','Release each note exactly as the next begins. That connected touch is called legato.'],
 [N('Skips and steps',66,'C4/1 E4/3 D4/2 F4/4 E4/3 G4/5 F4/4 D4/2 C4/1:4'),N('Quarter and half notes',72,'E4/3 E4/3 F4/4 G4/5 E4/3:2 D4/2:2 C4/1 D4/2 E4/3 D4/2 C4/1:4')],
 [Q('Legato means…','Smooth and connected',['Short and detached','Loud'],'Each note lasts until the next begins.')],'melody','C4 D4 E4 F4 G4');
add(1,'Left hand foundations','Build the same control in the left hand.',
 ['For most right-handed people the left hand lags behind. Short daily practice closes the gap faster than one long session.','Start with the little finger on C3. The thumb lands on G3.'],
 [N('Left hand steps',60,'',{l:'C3/5 D3/4 E3/3 F3/2 G3/1 F3/2 E3/3 D3/4 C3/5:4'}),N('Left hand roots',60,'',{l:'C3/5:2 G3/1:2 F3/2:2 G3/1:2 C3/5:4'})],
 [Q('In C position, which left-hand finger plays C?','5',['1','3','2'],'The left hand mirrors the right, so the little finger is lowest.')],'technique','C3 D3 E3 F3 G3');
add(1,'Your first scale','Play C major with one hand and pass the thumb under.',
 ['A scale has eight notes and you have five fingers. The thumb solves it: after E with finger 3, the thumb slides under to play F, and you have a fresh set of fingers.','Move the thumb early. It should already be waiting when finger 3 lets go.'],
 [N('The thumb crossing',56,'C4/1 D4/2 E4/3 F4/1 E4/3 F4/1 E4/3 D4/2 C4/1:4'),S('C major up and down',60,scaleRun('C4','Major',1,1,RH))],
 [Q('In a right-hand C scale, which finger plays F?','1',['4','2','3'],'The thumb passes under after finger 3.')],'scales','C4 D4 E4 F4 G4 A4 B4 C5');
add(1,'Major scales','Build a major scale from any note using whole and half steps.',
 ['Every major scale follows the same recipe: whole, whole, half, whole, whole, whole, half. A whole step skips one key; a half step skips none.','Start on G and follow the recipe: the seventh note must be F#, or the last half step is missing. That is why G major has one sharp.'],
 [S('G major, right hand',60,scaleRun('G4','Major',1,1,RH)),S('F major, right hand',60,scaleRun('F4','Major',1,1,[1,2,3,4,1,2,3,4])),S('C major, left hand',60,scaleRun('C3','Major',1,1,LH,'L'))],
 [Q('The pattern of a major scale is…','W W H W W W H',['W H W W H W W','W W W H W W H'],'Half steps fall between 3–4 and 7–8.'),Q('Which note does G major sharpen?','F',['C','G','B'],'F# makes the half step up to G.')],'scales','G4 A4 B4 C5 D5 E5 F#5 G5');
add(1,'Minor scales','Play natural and harmonic minor, and hear the difference.',
 ['A minor uses exactly the same keys as C major but starts and ends on A. Its pattern is whole, half, whole, whole, half, whole, whole.','Harmonic minor raises the seventh note, G to G#. That half step pulls strongly to A and makes the scale sound more dramatic.'],
 [S('A natural minor',60,scaleRun('A3','Natural minor',1,1,RH)),S('A harmonic minor',56,scaleRun('A3','Harmonic minor',1,1,RH),'Reach a little further for G#.')],
 [Q('The relative minor of C major is…','A minor',['C minor','E minor','G minor'],'It starts on the sixth note of the major scale.'),Q('Harmonic minor raises which note?','The 7th',['The 3rd','The 6th','The 2nd'],'It creates a leading note a half step under the root.')],'scales','A3 B3 C4 D4 E4 F4 G#4 A4');
add(1,'Basic intervals','Measure and recognise the distance between two notes.',
 ['Count letters, including both ends: C to E is a third, C to G is a fifth.','Major and minor thirds differ by a single half step, four against three. That tiny change is what makes a chord sound bright or dark.'],
 [N('From C upward',56,'C4/1 D4/2 C4/1 E4/3 C4/1 F4/4 C4/1 G4/5'),N('Thirds, fifths and octaves together',50,'[C4/1 E4/3]:2 [C4/1 G4/5]:2 [D4/1 F4/3]:2 [C4/1 C5/5]:2')],
 [Q('C up to G is a…','Fifth',['Fourth','Third','Sixth'],'C D E F G: five letters.'),Q('How many half steps in a major third?','4',['3','5','2'],'A minor third has 3, a major third has 4.')],'notes','C4 E4 G4');
add(1,'Basic triads','Stack three notes to make a chord.',
 ['A triad is three notes, each a third apart: play one, skip one, play one, skip one, play one.','The bottom note names the chord and is called the root. The others are the third and the fifth.','Drop your arm weight into all three keys together. Listen for one sound, not three.'],
 [N('Broken, then together',60,'C4/1 E4/3 G4/5 r [C4/1 E4/3 G4/5]:4'),N('Triads on C, F and G',54,'[C4/1 E4/3 G4/5]:2 [F4/1 A4/3 C5/5]:2 [G4/1 B4/3 D5/5]:2 [C4/1 E4/3 G4/5]:2')],
 [Q('The note a chord is named after is the…','Root',['Third','Fifth'],'C major is built on C.')],'chords','C4 E4 G4');
add(1,'Major chords','Play major chords from any root.',
 ['Major recipe: root, up four half steps, up three more. It works from every key, black or white.','C, F and G major use only white keys. D major needs F#, A major needs C# and E major needs G#.'],
 [N('White-key majors',56,'[C4 E4 G4]:2 [F4 A4 C5]:2 [G4 B4 D5]:2 [F4 A4 C5]:2'),N('Majors with one black key',50,'[D4 F#4 A4]:2 [E4 G#4 B4]:2 [A3 C#4 E4]:2 [D4 F#4 A4]:2')],
 [Q('Notes of D major?','D F# A',['D F A','D G A','D F# B'],'Four half steps above D is F#.')],'chords','D4 F#4 A4');
add(1,'Minor chords','Turn any major chord minor by moving one finger.',
 ['Lower the middle note of a major chord by one half step and it becomes minor. The outer notes stay where they are.','A minor, D minor and E minor use only white keys.'],
 [N('Major to minor',52,'[C4 E4 G4]:2 [C4 D#4 G4]:2 [D4 F#4 A4]:2 [D4 F4 A4]:2'),N('White-key minors',56,'[A3 C4 E4]:2 [D4 F4 A4]:2 [E4 G4 B4]:2 [A3 C4 E4]:2')],
 [Q('To make a major chord minor you lower the…','Third',['Root','Fifth'],'The third decides major or minor.')],'chords','A3 C4 E4');
add(1,'First chord progressions','Change between chords in time.',
 ['Songs are chords in a sequence. Musicians number them by scale position: in C, chord I is C, IV is F, V is G and vi is A minor.','I–V–vi–IV is one of the most used sequences in popular music. Look at the next chord while you are holding the current one.'],
 [N('I – IV – V – I',60,'[C4 E4 G4]:4 [F4 A4 C5]:4 [G4 B4 D5]:4 [C4 E4 G4]:4'),N('I – V – vi – IV',66,'[C4 E4 G4]:2 [G3 B3 D4]:2 [A3 C4 E4]:2 [F3 A3 C4]:2 [C4 E4 G4]:4')],
 [Q('In C major, chord V is…','G',['F','A minor','D minor'],'G is the fifth note of the scale.')],'chords','G3 B3 D4');
add(1,'Playing simple melodies','Play a complete tune with a left-hand note under it.',
 ['A melody needs shape. Lean gently toward the highest note of each phrase, then relax.','Add one held left-hand note per bar. Learn each hand alone until it is boring, then join them at half speed.'],
 [N('Morning Walk, melody',72,'E4 G4 E4 C4 D4 E4 D4:2 E4 G4 A4 G4 E4 D4 C4:2'),N('Morning Walk, both hands',60,'E4 G4 E4 C4 D4 E4 D4:2 E4 G4 A4 G4 E4 D4 C4:2',{l:'C3:4 G3:4 C3:4 G3:2 C3:2',tip:'An original SONARA study.'})],
 [Q('Best way to join two hands?','Learn each alone, then combine slowly',['Start together at full speed','Only ever practise together'],'Each hand must be automatic before you divide your attention.')],'melody');
/* ---------- Intermediate ---------- */
add(2,'Chord inversions','Rearrange a chord so the next one is close by.',
 ['A chord keeps its name whichever note is lowest. Root position has the root at the bottom, first inversion the third, second inversion the fifth.','Inversions let your hand stay almost still: C (C E G) to F becomes C F A, and only two fingers move.'],
 [N('C in three positions',60,'[C4/1 E4/3 G4/5]:2 [E4/1 G4/2 C5/5]:2 [G4/1 C5/3 E5/5]:2 [E4/1 G4/2 C5/5]:2'),N('Smooth I – IV – V – I',60,'[C4/1 E4/3 G4/5]:4 [C4/1 F4/3 A4/5]:4 [B3/1 D4/2 G4/5]:4 [C4/1 E4/3 G4/5]:4')],
 [Q('E G C is which form of C major?','First inversion',['Root position','Second inversion'],'The third, E, is at the bottom.')],'chords','E4 G4 C5');
add(2,'Seventh chords','Add the fourth note that makes harmony move.',
 ['Stack one more third on a triad. Major 7 is warm, dominant 7 is restless and wants to resolve, minor 7 is mellow.','In C, the ii–V–I is Dm7, G7, Cmaj7: the backbone of jazz, soul and gospel.'],
 [N('Three colours on C',56,'[C4 E4 G4 B4]:4 [C4 E4 G4 A#4]:4 [C4 D#4 G4 A#4]:4'),N('ii – V – I',60,'[D4 F4 A4 C5]:4 [D4 F4 G4 B4]:4 [C4 E4 G4 B4]:4',{l:'D3:4 G2:4 C3:4'})],
 [Q('Which chord wants to resolve to C?','G7',['Cmaj7','Dm7','Fmaj7'],'The B and F inside G7 pull to C and E.')],'chords','G3 B3 D4 F4');
add(2,'Extended chords','Colour chords with ninths, elevenths and thirteenths.',
 ['Keep stacking thirds past the seventh: 9, 11, 13. These are scale notes 2, 4 and 6, an octave up.','You need not play every note. Put root and seventh in the left hand; put the third and the extension in the right.'],
 [N('Ninths',54,'[E4 G4 B4 D5]:4 [F4 A4 C5 E5]:4 [F4 A4 B4 E5]:4 [E4 G4 B4 D5]:4',{l:'C3:4 D3:4 G2:4 C3:4',tip:'Cmaj9, Dm9, G13, Cmaj9.'})],
 [Q('The 9th of C is…','D',['B','E','F'],'It is the second scale note an octave higher.')],'chords','C3 E4 G4 B4 D5');
add(2,'Broken chords','Turn block chords into motion.',
 ['A broken chord plays the notes one after another in a pattern. The harmony is unchanged but the music moves.','Hold the shape in your hand the whole time. Prepare the next shape during the last note of the current one.'],
 [N('Up and back',72,'C4:.5 E4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:.5 E4:.5 A3:.5 C4:.5 E4:.5 C4:.5 A3:.5 C4:.5 E4:.5 C4:.5'),N('Low, high, middle, high',72,'',{l:'C3/5:.5 G3/1:.5 E3/3:.5 G3/1:.5 C3/5:.5 G3/1:.5 E3/3:.5 G3/1:.5 B2/5:.5 G3/1:.5 D3/3:.5 G3/1:.5 C3/5:2',tip:'This left-hand pattern is called an Alberti bass.'})],
 [Q('An Alberti bass goes…','Low, high, middle, high',['Low, middle, high, low','High, low, high, low'],'It keeps the harmony sounding while staying light.')],'chords');
add(2,'Arpeggios','Travel over an octave using only chord notes.',
 ['An arpeggio runs through a chord across octaves. The thumb passes under as in a scale but travels further, so guide it with a small sideways movement of the wrist.'],
 [N('C major, one octave',66,'C4/1:.5 E4/2:.5 G4/3:.5 C5/5:.5 G4/3:.5 E4/2:.5 C4/1:1'),N('C major, two octaves',56,'C4/1:.5 E4/2:.5 G4/3:.5 C5/1:.5 E5/2:.5 G5/3:.5 C6/5:.5 G5/3:.5 E5/2:.5 C5/1:.5 G4/3:.5 E4/2:.5 C4/1:2')],
 [Q('What leads the thumb in an arpeggio?','A sideways wrist movement',['Twisting the forearm hard','Lifting the shoulder'],'The wrist carries the hand to its new position.')],'technique','C4 E4 G4 C5');
add(2,'Left-hand accompaniment','Three patterns that work under most songs.',
 ['Root and fifth is solid. Root, fifth, octave is open and modern. Root then chord, the stride or "oom-pah", is lively.','Accompaniment sits underneath. If you cannot hear the melody clearly, the left hand is too loud.'],
 [N('Root – fifth – octave',72,'',{l:'C2:1 G2:1 C3:1 G2:1 F2:1 C3:1 F3:1 C3:1 G2:1 D3:1 G3:1 D3:1 C2:4'}),N('Bass then chord',72,'',{l:'C2 [E3 G3 C4] G2 [E3 G3 C4] F2 [F3 A3 C4] C3 [F3 A3 C4]'})],
 [Q('How loud should accompaniment be?','Quieter than the melody',['Equal','Louder'],'The listener should follow the tune.')],'coordination');
add(2,'Progressions that work','Learn four progressions you will meet everywhere.',
 ['I–V–vi–IV drives pop. ii–V–I drives jazz. I–vi–IV–V is the doo-wop sound. vi–IV–I–V gives the same chords a darker start.','Learn them as numbers and you can play them in any key.'],
 [N('I – vi – IV – V',72,'[C4 E4 G4]:4 [C4 E4 A4]:4 [C4 F4 A4]:4 [B3 D4 G4]:4',{l:'C3:4 A2:4 F2:4 G2:4'}),N('vi – IV – I – V',76,'[C4 E4 A4]:2 [C4 F4 A4]:2 [C4 E4 G4]:2 [B3 D4 G4]:2 [C4 E4 A4]:4',{l:'A2:2 F2:2 C3:2 G2:2 A2:4'})],
 [Q('In C, vi is…','A minor',['E minor','D minor','F'],'A is the sixth note and its triad is minor.')],'chords');
add(2,'Rhythm patterns','Move from held chords to a groove.',
 ['Count "1 and 2 and 3 and 4 and". Chords on the "and" are off the beat, and they are what makes music lift.','Keep a pulse going in your foot. The off-beats only make sense against something steady.'],
 [N('Pushed chords',76,'[C4 E4 G4]:1.5 [C4 E4 G4]:1.5 [C4 E4 G4]:1 [C4 F4 A4]:1.5 [C4 F4 A4]:1.5 [C4 F4 A4]:1',{tip:'3 + 3 + 2 eighth notes.'}),N('Off-beat answers',72,'r:.5 [C4 E4 G4]:.5 r:.5 [C4 E4 G4]:.5 r:.5 [C4 E4 G4]:.5 r:.5 [C4 E4 G4]:.5 r:.5 [B3 D4 G4]:.5 r:.5 [B3 D4 G4]:.5 r:.5 [B3 D4 G4]:.5 r:.5 [B3 D4 G4]:.5',{l:'C3 C3 C3 C3 G2 G2 G2 G2'})],
 [Q('An off-beat note falls…','Between the beats',['On beat 1','At random'],'It lands on the "and".')],'rhythm');
add(2,'Playing in different keys','Get comfortable away from C.',
 ['Keys differ only in where the recipe starts. Learn them in fifths: G has one sharp, D two, A three. In the other direction: F has one flat, Bb two, Eb three.','Black keys are easier to feel than white ones, so keys such as Eb and Ab suit the hand well.'],
 [S('D major scale',66,scaleRun('D4','Major',1,1,RH)),N('I – IV – V in D',60,'[D4 F#4 A4]:4 [D4 G4 B4]:4 [C#4 E4 A4]:4 [D4 F#4 A4]:4'),S('Bb major scale',56,scaleRun('A#3','Major',1,1,[2,1,2,3,1,2,3,4]))],
 [Q('How many sharps in D major?','2',['1','3','4'],'F# and C#.')],'scales','D4 E4 F#4 G4 A4 B4 C#5 D5');
add(2,'Transposition','Move a piece to a new key by thinking in numbers.',
 ['Name each note by its place in the scale. The tune 3-2-1-2-3-3-3 is E-D-C-D-E-E-E in C and B-A-G-A-B-B-B in G.','Singers need this all the time. Think "where is this in the key?", not "how many keys do I move?".'],
 [N('Tune in C',72,'E4 D4 C4 D4 E4 G4 E4:2'),N('Same tune in F',72,'A4 G4 F4 G4 A4 C5 A4:2'),N('Same tune in G',72,'B4 A4 G4 A4 B4 D5 B4:2')],
 [Q('5–3–1 in F major is…','C A F',['G E C','D B G','C G F'],'The fifth of F is C, the third is A.')],'melody');
add(2,'Two hands together','Give each hand its own job.',
 ['Work out where the hands meet. Notes that land together are your checkpoints; everything else hangs between them.','If you stumble, slow down until you do not. Practising mistakes teaches mistakes.'],
 [N('Contrary motion',60,'C4/1 D4/2 E4/3 F4/4 G4/5 F4/4 E4/3 D4/2 C4/1:4',{l:'C4/1 B3/2 A3/3 G3/4 F3/5 G3/4 A3/3 B3/2 C4/1:4',tip:'The hands mirror each other, so the finger numbers match.'}),N('Two against one',63,'C4:.5 D4:.5 E4:.5 F4:.5 G4:.5 F4:.5 E4:.5 D4:.5 E4:.5 F4:.5 G4:.5 E4:.5 C4:2',{l:'C3 G3 C3 G3 C3 G3 C3:2'})],
 [Q('What do you do at a stumble?','Slow down until it is clean',['Push through','Skip the bar'],'Accuracy first, speed later.')],'coordination');
add(2,'Voice leading','Make every note of a chord travel the shortest distance.',
 ['Treat a chord as three or four singers. Each singer moves to the nearest note of the next chord, and stays put if they can.','From C to Am only G moves, up to A. Good voice leading makes simple chords sound composed.'],
 [N('Nearest-note changes',60,'[C4 E4 G4]:2 [C4 E4 A4]:2 [C4 F4 A4]:2 [D4 F4 A4]:2 [D4 G4 B4]:2 [E4 G4 C5]:2'),N('Guide tones',56,'[F4 C5]:4 [F4 B4]:4 [E4 B4]:4',{l:'D3:4 G2:4 C3:4',tip:'The 3rds and 7ths of Dm7, G7 and Cmaj7. One voice moves at a time.'})],
 [Q('From C major to A minor, how many notes must move?','One',['Two','Three'],'C and E are shared.')],'chords');
add(2,'Musical dynamics','Shape volume on purpose.',
 ['Volume comes from the speed of the key going down, not from pressing hard afterwards.','p means soft, f means loud, and a wedge < or > means grow or fade. With MIDI, SONARA reads velocity exactly; with a microphone it judges only relative loudness.'],
 [N('Grow and fade',63,'C4 D4 E4 F4 G4 A4 G4 F4 E4 D4 C4:2',{tip:'Rise to the A, then fall away.'}),N('Melody over chords',60,'G4:1 E4:1 D4:1 C4:1 A4:2 G4:2',{l:'[C3 E3 G3]:4 [F3 A3 C4]:2 [C3 E3 G3]:2',tip:'Right hand firm, left hand gentle.'})],
 [Q('What makes a piano note louder?','A faster key strike',['Holding it longer','Pressing after the note'],'Hammer speed sets the volume.')],'technique');
add(2,'First improvisation','Make up music using five safe notes.',
 ['The C major pentatonic, C D E G A, has no clashing half steps, so nothing you play over C, Am, F or G will sound wrong for long.','Play a short idea. Leave space. Repeat it with one change. That is improvising.'],
 [N('Call and response',72,'E4:.5 G4:.5 A4 G4:2 E4:.5 G4:.5 A4 C5:2'),N('Learn the vocabulary',72,'C4:.5 D4:.5 E4:.5 G4:.5 A4:.5 G4:.5 E4:.5 D4:.5 C4:2')],
 [Q('Which notes does the pentatonic leave out of C major?','F and B',['C and G','D and A'],'Those two form the half steps.')],'improvisation','C4 D4 E4 G4 A4');
/* ---------- Advanced ---------- */
add(3,'Advanced harmony','Borrow, substitute and recolour chords.',
 ['Borrowed chords come from the parallel minor: in C, try Fm, Ab or Bb. IV to iv, F to Fm, is a moving example: A slides to Ab and then G.','A tritone substitute swaps a dominant for the one six half steps away. Db7 can replace G7 because both contain F and B.'],
 [N('IV to minor iv',56,'[C4 E4 G4]:4 [C4 F4 A4]:4 [C4 F4 G#4]:4 [C4 E4 G4]:4',{l:'C3:4 F2:4 F2:4 C3:4'}),N('Tritone substitution',56,'[F4 A4 C5]:4 [F4 G#4 B4]:4 [E4 G4 B4]:4',{l:'D3:4 C#3:4 C3:4'})],
 [Q('Which chord can substitute for G7?','Db7',['Ab7','D7','F7'],'They share the tritone F and B.')],'chords');
add(3,'Modal scales','Use the seven modes as seven moods.',
 ['Start the white-key scale on a different note and you get a mode. D to D is Dorian: minor with a bright sixth. G to G is Mixolydian: major with a flat seventh. F to F is Lydian: major with a raised fourth.','A mode is heard against its home chord. Hold the root in the left hand or the ear returns to C major.'],
 [N('D Dorian over a drone',63,'D4 E4 F4 G4 A4 B4 C5 D5',{l:'[D3 A3]:4 [D3 A3]:4'}),N('F Lydian over a drone',63,'F4 G4 A4 B4 C5 D5 E5 F5',{l:'[F2 C3]:4 [F2 C3]:4'}),S('G Mixolydian',72,scaleRun('G3','Mixolydian',1))],
 [Q('Mixolydian is major with…','A lowered 7th',['A raised 4th','A lowered 3rd'],'It is the natural scale of a dominant chord.')],'scales','D4 E4 F4 G4 A4 B4 C5 D5');
add(3,'Secondary dominants','Give any chord its own V.',
 ['Before a chord, play the dominant 7th a fifth above it. In C, A7 leads to Dm, D7 to G, E7 to Am, C7 to F.','The note outside the key does the work. In A7 it is C#, which rises to D.'],
 [N('V7 of ii',58,'[C4 E4 G4]:4 [C#4 E4 G4]:4 [D4 F4 A4]:4 [D4 F4 G4 B4]:4 [C4 E4 G4]:4',{l:'C3:4 A2:4 D3:4 G2:4 C3:4'}),N('Chain of dominants',60,'[D4 G#4 B4]:4 [C#4 G4 A4]:4 [C4 F#4 A4]:4 [B3 F4 G4]:4 [C4 E4 G4]:4',{l:'E3:4 A2:4 D3:4 G2:4 C3:4'})],
 [Q('The V7 of A minor is…','E7',['A7','B7','G7'],'E is a fifth above A.')],'chords','A3 C#4 E4 G4');
add(3,'Passing chords','Fill the gaps between chords with motion.',
 ['A diminished seventh a half step below the target slides neatly upward: C, C#dim7, Dm7, D#dim7, Em7.','Place passing chords on weak beats. Arrive on the real chord on the strong one.'],
 [N('Rising diminished',60,'[C4 E4 G4]:2 [C#4 E4 G4 A#4]:2 [D4 F4 A4 C5]:2 [D#4 F#4 A4 C5]:2 [E4 G4 C5]:4',{l:'C3:2 C#3:2 D3:2 D#3:2 E3:4'})],
 [Q('C#dim7 leads most naturally to…','D minor',['C minor','F major','B major'],'Its root rises a half step to D.')],'chords');
add(3,'Advanced voicings','Spread and layer chords for a professional sound.',
 ['Drop 2: take the second note from the top of a close chord and move it down an octave. The sound opens up.','Rootless voicings leave the root to the bass player: for Dm9 play F A C E; for G13 play F A B E. Only one note changes.','Quartal voicings stack fourths: D G C F.'],
 [N('Rootless ii – V – I',58,'',{l:'[F3 A3 C4 E4]:4 [F3 A3 B3 E4]:4 [E3 G3 B3 D4]:4'}),N('Quartal shapes',58,'[A3 D4 G4]:2 [B3 E4 A4]:2 [A3 D4 G4]:4',{l:'D3:4 D3:4'})],
 [Q('A rootless voicing leaves out…','The root',['The 3rd','The 7th'],'The bass supplies it. The 3rd and 7th define the chord.')],'chords','F3 A3 C4 E4');
add(3,'Gospel keyboard','Movement, walk-ups and rich dominants.',
 ['Gospel harmony rarely stands still. Walk the bass between chords, and use 1/3 and 4/5 chords to climb.','Try the classic climb to IV: C, C/E, F, F#dim7, C/G. Shake the top notes, and use 7#9 where the feeling peaks.'],
 [N('Climb to IV and home',58,'[C4 E4 G4]:2 [C4 G4 C5]:2 [C4 F4 A4]:2 [C4 D#4 A4]:2 [C4 E4 G4]:2 [B3 F4 G4]:2 [C4 E4 G4]:4',{l:'C3:2 E3:2 F3:2 F#3:2 G3:2 G2:2 C3:4'}),N('Turnaround in 12/8 feel',54,'[E4 G4 C5]:3 [E4 G4 C#5]:3 [F4 A4 D5]:3 [F4 B4 D5]:3',{l:'C3:3 A2:3 D3:3 G2:3',bar:3})],
 [Q('In the climb C – C/E – F – F#dim7 – C/G, the bass…','Walks up',['Stays on C','Walks down'],'C, E, F, F#, G.')],'chords');
add(3,'Jazz harmony','Comp through a ii–V–I with swing and colour.',
 ['Jazz comping is conversation: short chords, placed around the soloist. The rhythm called the Charleston, on 1 and the "and" of 2, is a good start.','Alter the dominant for tension: b9, #9, #11, b13. Release it into the major chord.'],
 [N('Charleston comping',88,'[F4 A4 C5 E5]:1.5 [F4 A4 C5 E5]:2.5 [F4 G#4 B4 E5]:1.5 [F4 G#4 B4 E5]:2.5 [E4 G4 B4 D5]:1.5 [E4 G4 B4 D5]:2.5',{l:'D3:4 G2:4 C3:4'})],
 [Q('The Charleston rhythm lands on…','1 and the "and" of 2',['2 and 4','1 and 3'],'A long-short push that swings.')],'chords');
add(3,'Improvisation over changes','Aim at chord tones to make lines tell a story.',
 ['Land on the 3rd or 7th of the new chord on beat 1 and the listener hears the harmony without any accompaniment.','Approach a target from a half step below, or enclose it from both sides.'],
 [N('Bebop line on ii – V – I',72,'D4:.5 F4:.5 A4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:2'),N('Enclosures',66,'F4:.5 D#4:.5 E4:1 A4:.5 F#4:.5 G4:1 C5:.5 A#4:.5 B4:1 D5:.5 B4:.5 C5:1')],
 [Q('Strongest notes to land on?','The 3rd and 7th',['The root only','Any scale note'],'They define the chord quality.')],'improvisation');
add(3,'Rhythmic independence','Let your hands disagree and stay in time.',
 ['Three against two: say "not dif-fi-cult". Together, right, left, right. Tap it on your knees before you play it.','Then try right-hand syncopation against a steady left-hand walk.'],
 [N('Three against two',54,'E4:.6667 F4:.6667 G4:.6667 E4:.6667 F4:.6667 G4:.6667 E4:.6667 F4:.6667 G4:.6667 C4:2',{l:'C3 G3 C3 G3 C3 G3 C3:2'}),N('Syncopation over a walk',69,'E4:1.5 G4:1.5 A4:1 G4:1.5 E4:1.5 D4:1',{l:'C3 D3 E3 G3 A3 G3 E3 D3'})],
 [Q('In 3 against 2, how often do the hands coincide?','Once per group',['Every note','Never'],'Only on the first note.')],'coordination');
add(3,'Complex progressions','Navigate changes that leave the key.',
 ['Major-third cycles move the key centre in equal steps, for example C to Ab to E. Coming back home feels like a surprise.','Mark each temporary key and its ii–V. A hard-looking chart is often three easy ones.'],
 [N('Three key centres',54,'[E4 G4 B4]:4 [G4 C#5 D#5]:4 [G4 C5 D#5]:4 [A4 D#5 F#5]:4 [G#4 B4 D#5]:4 [F4 A4 B4]:4 [E4 G4 B4]:4',{l:'C3:4 D#3:4 G#2:4 B2:4 E3:4 G2:4 C3:4'})],
 [Q('C, Ab and E are apart by…','Major thirds',['Fifths','Whole steps'],'Four half steps each, dividing the octave in three.')],'chords');
add(3,'Ear training at the keyboard','Play what you hear.',
 ['Sing a note, then find it. Next sing a phrase, then find it. The ear leads and the hand follows.','Listen to the bass first when working out a chord. Then ask: major or minor? Is there a seventh?','Use Challenge mode here, and the ear trainer under Tools.'],
 [N('Echo phrase one',69,'G4 E4 A4 G4:2 r E4 D4 C4:2'),N('Echo phrase two',66,'C4:.5 E4:.5 G4 A#4 A4 G4:.5 F4:.5 D4 C4:2')],
 [Q('What should you listen for first in a chord?','The bass note',['The loudest note','The highest note'],'It usually gives you the root.')],'melody');
add(3,'Advanced accompaniment','Support a singer or soloist without crowding them.',
 ['Fill when they breathe. Thin out when they are busy. Stay under their register.','Change texture between sections, not just volume: held chords, then broken chords, then full rhythm.'],
 [N('Ballad texture',63,'r [E4 G4] r [E4 G4] r [E4 A4] r [E4 A4] r [F4 A4] r [F4 A4] r [D4 G4] r [B3 F4]',{l:'C3:2 G3:2 A2:2 E3:2 F2:2 C3:2 G2:2 D3:2'})],
 [Q('When should an accompanist fill?','In the gaps between phrases',['During the busiest line','All the time'],'Leave room for the melody.')],'coordination');
add(3,'Musical interpretation','Turn correct notes into music.',
 ['Decide where each phrase is going. Choose one peak per phrase, and make everything lead to it or away from it.','Rubato borrows time and pays it back. Learn the passage strictly first. For this lesson, record a strict take, then a free one, and ask the instructor about the difference.'],
 [N('Evening Light',60,'E4:1.5 F4:.5 G4 C5 B4:1.5 A4:.5 G4:2 A4:1.5 G4:.5 E4 D4 C4:4',{l:'[C3 G3]:4 [E3 G3]:4 [F3 A3]:2 [G3 B3]:2 [C3 G3]:4',tip:'An original SONARA study. The peak is C5.'})],
 [Q('Rubato is…','Flexible time that is paid back',['Playing louder','Ignoring the beat'],'The underlying pulse survives.')],'melody');
export default list;
