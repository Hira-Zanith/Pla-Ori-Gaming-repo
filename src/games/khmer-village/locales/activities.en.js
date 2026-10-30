// English copy for the original learning activities. Keys retain the Khmer
// source text; activity IDs, answers and saved results are never translated.
import { RICE_STEPS, WRAP_STEPS } from '../activities.js'
import { INSTRUMENTS, PERFORMANCE_ROLES, STORY_PANELS } from '../heritageActivities.js'

const messages = {
  'ត្រឹមត្រូវ! អ្នកបានចងចាំកន្លែងកន្សែង។': 'Correct! You remembered where the scarf was.',
  'មិនមែនកន្លែងនេះទេ។ សាកម្តងទៀតបាន ដោយគ្មានការកាត់ពិន្ទុ។': 'Not this seat. Try again; there is no penalty.',
  'សាកសកម្មភាពនេះឡើងវិញ': 'Try this activity again',
  'ចាកចេញពីសកម្មភាព': 'Exit activity',
  'ចាំកន្លែងកន្សែង': 'Remember the scarf',
  'សកម្មភាពសង្កេត · ជុំទី': 'Observation activity · Round',
  'នេះជាសកម្មភាពសិក្សាសាមញ្ញដែលយកគំនិតពីល្បែងលាក់កន្សែង មិនមែនជាការលេងតាមច្បាប់ពេញលេញទេ។': 'This simple observation activity is inspired by Leak Kanseng, the scarf-hiding game. It does not reproduce the full rules.',
  'តើកន្សែងស្ថិតនៅក្រោយអ្នកអង្គុយលេខប៉ុន្មាន?': 'Which numbered seat was the scarf behind?',
  'មើលទីតាំងកន្សែង។ ពេលចងចាំរួច សូមចុច «លាក់កន្សែង»។ មិនមានការរាប់ថយក្រោយទេ។': 'Look at the scarf. When you remember its position, choose “Hide the scarf.” There is no countdown.',
  'អ្នកអង្គុយប្រាំមួយនាក់': 'Six seated players',
  'កន្លែងលេខ': 'Seat',
  'កន្សែង': 'Scarf',
  'មើល': 'Look',
  'ចងចាំ': 'Remember',
  'ជ្រើសរើស': 'Choose',
  'ចុចកន្លែង ឬប្រើគ្រាប់ចុច 1–6។': 'Choose a seat or use keys 1–6.',
  'កន្សែងជាក្រណាត់មានឆ្នូតពណ៌មាស។': 'The scarf is the cloth with gold stripes.',
  'លាក់កន្សែង': 'Hide the scarf',
  'បញ្ចប់ការលេងម្ដងទៀត': 'Finish replay',
  'ចូលរួមពិធីជាមួយអ្នកភូមិ': 'Join the village celebration',
  'ទៅជុំបន្ទាប់': 'Next round',
  'មើលទីតាំងម្តងទៀត': 'Look at the position again',
  'ជម្រាបសួរលោកតា! ខ្ញុំសូមសំពះ។': 'Hello, Grandfather! I greet you with a sampeah.',
  'ខ្ញុំប្រញាប់! ខ្ញុំមិនចង់ស្តាប់ទេ។': 'I am in a hurry! I do not want to listen.',
  'ក្រមា ជាក្រណាត់ប្រើបានច្រើនរបៀប; សំពត់ ជាសម្លៀកបំពាក់សម្រាប់ផ្នែកខាងក្រោម។': 'A krama is a cloth with many uses; a sampot is a garment worn around the lower body.',
  'ក្រមា និងសំពត់ ជាឈ្មោះដូចគ្នាសម្រាប់មួក។': 'Krama and sampot are two names for a hat.',
  'ជ្រើសរើសការស្វាគមន៍': 'Choose a greeting',
  'ផ្គូផ្គងក្រមា និងសំពត់': 'Match krama and sampot',
  'សាកល្បងចំណេះដឹង · អាចសាកឡើងវិញបាន': 'Try what you learned · Try again anytime',
  'អ្នកបានជួបលោកតានៅមុខផ្ទះ។ តើអ្នកនឹងស្វាគមន៍គាត់យ៉ាងដូចម្តេច?': 'You meet Grandfather outside his house. How will you greet him?',
  'គិតពីក្រណាត់ទាំងពីរដែលអ្នកបានមើលនៅតូប។ តើការពណ៌នាណាត្រឹមត្រូវ?': 'Think about the two textiles you saw at the stall. Which description is correct?',
  'ត្រឹមត្រូវ! អរគុណដែលបានស្តាប់ដោយយកចិត្តទុកដាក់។': 'Correct! Thank you for listening carefully.',
  'សូមគិតម្តងទៀត។ យើងអាចរៀនដោយសាកល្បងបាន។': 'Have another think. Trying again is part of learning.',
  'បន្តដំណើរ': 'Continue journey',
  'ពីស្រូវទៅអង្ករ': 'From paddy to rice',
  'ស្គាល់ការត្បាញក្រមា': 'Discover krama weaving',
  'ស្គាល់នំអន្សមចេក': 'Discover banana ansom',
  'សិប្បកម្មដីឥដ្ឋ': 'Everyday pottery',
  'ឆ្នាំង': 'Pot',
  'ក្អម': 'Water jar',
  'គំរូ': ' sample',
  'លំនាំ': 'pattern',
  'បានរៀប': 'Arranged',
  'ជំហាន': 'steps',
  'លំដាប់ដែលបានជ្រើស': 'Your chosen sequence',
  'ជំពូកទី 2 · សកម្មភាពកែសម្រួលសម្រាប់សិក្សា': 'Chapter 2 · Adapted learning activity',
  'លេងម្ដងទៀត៖ បេសកកម្ម និងស្នាដៃដើមនៅដដែល។ ចាកចេញមុនបញ្ចប់មិនកត់ត្រា Replay ទេ។': 'Replay: your quests and original creations stay the same. Leaving early does not count as a completed replay.',
  'ប្រើប៊ូតុង ឬ Tab និង Enter។ មិនកំណត់ពេល ហើយអាចសាកឡើងវិញបាន។ ចាកចេញមុនបញ្ចប់មិនផ្តល់រង្វាន់ទេ។': 'Use the buttons or Tab and Enter. Take your time and try again anytime. Leaving early does not give a completion reward.',
  'លាក់គំរូ និងការណែនាំ': 'Hide example and instructions',
  'មើលគំរូម្ដងទៀត': 'Show the example again',
  'គំរូសាមញ្ញរបស់យើង៖': 'Our simplified example:',
  'ជីវិតពិតមានដំណាក់កាលលម្អិតផ្សេងទៀត។ ម៉ាស៊ីនខ្លះច្រូត និងបោកបែនក្នុងពេលតែមួយ ហើយវិធីសម្ងួតអាចខុសគ្នា។': 'Real rice farming involves more steps. Some machines harvest and thresh together, and drying methods vary.',
  'ខ្សែបណ្តោយ និងខ្សែទទឹងកាត់គ្នា។ គំរូបំពេញក្រឡាក្នុងហ្គេម៖': 'Lengthwise and crosswise threads cross each other. Here is the game’s grid pattern:',
  'សញ្ញាបូក ការ៉េ សញ្ញាបូក': 'Plus, square, plus',
  'សញ្ញាបូក → ការ៉េ → សញ្ញាបូក។ នេះជាលំនាំសិក្សាដែលបង្កើតថ្មី មិនមែនបច្ចេកទេសត្បាញពេញលេញទេ។': 'Plus → square → plus. This is a new pattern made for learning, not a complete weaving technique.',
  'យើងស្គាល់គ្រឿងសំខាន់ 3 មុខ៖ អង្ករដំណើប ចេកទុំ និងសាច់ដូងកោស។ រូបមន្តខ្លះក៏មានសណ្តែក។ នេះមិនមែនជាបញ្ជីរូបមន្តពេញលេញទេ។': 'Meet three key ingredients: sticky rice, ripe banana and grated coconut. Some recipes also use beans. This is not a complete recipe.',
  'អ្នកមីងបានរៀបចំគ្រឿង និងនឹងចម្អិនក្នុងរឿងនេះ។ រូបមន្តអាចខុសគ្នាតាមគ្រួសារ។': 'Auntie has prepared the ingredients and will cook them in our story. Recipes vary between families.',
  'គំរូក្នុងហ្គេម៖ ឆ្នាំង → ចម្អិន; ក្អម → ដាក់ទឹក។ ជ្រើសមួយ រួចផ្គូផ្គង និងតុបតែង។': 'In this game: pot → cooking; water jar → storing water. Choose an object, match its use, then decorate it.',
  'ត្រីកោណ បន្ទាត់ និងចំណុចជាលំនាំថ្មីក្នុងហ្គេម។ យើងមិនបង្ហាញបច្ចេកទេសដុតដីឥដ្ឋពេញលេញ ឬចម្លងវត្ថុសាសនាទេ។': 'The triangle, line and dot patterns are original game designs. This activity does not teach the full pottery-firing process or copy sacred objects.',
  'ជ្រើសដំណាក់កាលបន្ទាប់តាមលំដាប់។': 'Choose the next step in order.',
  'រៀបដំណាក់កាលស្រូវ': 'Put the rice stages in order',
  'ជ្រើសពណ៌ក្រមាគំរូ': 'Choose colors for your krama sample',
  'គំរូក្រមា បំពេញបាន': 'Krama sample: completed',
  'ក្នុង 3 ជួរ': 'of 3 rows',
  'បំពេញក្រឡា': 'Pattern progress',
  'ស្គាល់គ្រឿងសំខាន់': 'Ingredients identified',
  'មុខ': 'ingredients',
  'គ្រឿងត្រៀមរួច។ រៀបជំហានវេចសាមញ្ញពីដំបូងទៅចុង។': 'The ingredients are ready. Arrange the simplified wrapping steps from start to finish.',
  'រៀបជំហានវេចនំ': 'Put the wrapping steps in order',
  'អ្នកមីងបានចម្អិននំក្នុងរឿងរួចហើយ។ ចុចខាងក្រោមដើម្បីចែកនំជាមួយអ្នកភូមិ។': 'Auntie has finished cooking in our story. Choose the button below to share the cakes with the villagers.',
  'ជ្រើសវត្ថុធម្មតាមួយ': 'Choose an everyday object',
  'តើគំរូ': 'What is this sample ',
  'នេះប្រើសម្រាប់អ្វី?': ' used for?',
  'ចម្អិន': 'Cooking',
  'ដាក់ទឹក': 'Storing water',
  'តុបតែងដោយលំនាំថ្មី': 'Decorate with an original pattern',
  'ចែកនំជាមួយអ្នកភូមិ': 'Share cakes with the villagers',
  'ដាក់ស្នាដៃក្នុងទីជួបជុំ': 'Display your creation at the gathering',
  'រក្សាក្រមាគំរូ': 'Save your krama sample',
  'បញ្ចប់ការស្គាល់ស្រូវ': 'Finish learning about rice',
  'ដាំ និងថែស្រូវ': 'Plant and care for rice',
  'ដាំស្រូវ ហើយថែវារហូតដល់ទុំ។ វិធីដាំ និងថែអាចខុសគ្នា។': 'Plant rice and care for it until it ripens. Planting and care methods vary.',
  'ច្រូតស្រូវទុំ': 'Harvest ripe rice',
  'ប្រមូលស្រូវដែលទុំ។ ការច្រូតអាចធ្វើដោយដៃ ឬម៉ាស៊ីន។': 'Gather the ripe rice. Harvesting can be done by hand or by machine.',
  'បោកបែនស្រូវ': 'Thresh the rice',
  'បំបែកគ្រាប់ស្រូវពីកួរ។ ម៉ាស៊ីនខ្លះអាចច្រូត និងបោកបែនក្នុងពេលតែមួយ។': 'Separate the grains from the stalks. Some machines harvest and thresh at the same time.',
  'សម្អាត និងសម្ងួត': 'Clean and dry the grain',
  'សម្អាត និងសម្ងួតគ្រាប់ស្រូវ ដើម្បីត្រៀមទុក ឬកិន។': 'Clean and dry the grain before storing or milling it.',
  'កិនស្រូវយកអង្ករ': 'Mill the rice',
  'ដកសំបកស្រូវចេញបានអង្ករសំរូប។ ការកិនបន្តអាចបានអង្ករស។': 'Removing the husk produces brown rice. Further milling can produce white rice.',
  'រៀបស្លឹកចេក': 'Lay out the banana leaf',
  'ដាក់ស្លឹកដែលបានរៀបចំរួច ជាមូលដ្ឋានសម្រាប់វេច។': 'Lay out the prepared leaf as the base for the wrapping.',
  'រាយអង្ករដំណើបលាយដូង': 'Spread the sticky rice and coconut',
  'រាយគ្រឿងអង្ករដំណើបដែលអ្នកមីងបានរៀបចំរួចលើស្លឹក។': 'Spread Auntie’s prepared sticky rice mixture over the leaf.',
  'ដាក់ស្នូលចេកទុំ': 'Add the ripe banana filling',
  'ដាក់ចេកជាស្នូលកណ្ដាល។ យើងកំពុងស្គាល់អន្សមចេក។': 'Place banana in the center as the filling. We are learning about banana ansom.',
  'បិទគ្រឿង និងវេចស្លឹក': 'Cover the filling and fold the leaf',
  'បិទគ្រឿងជុំវិញស្នូល ហើយរុំស្លឹកឱ្យជិត។': 'Cover the filling with the mixture, then wrap the leaf around it.',
  'ចងនំដែលវេចរួច': 'Tie the wrapped cake',
  'ចងនំ។ ក្នុងរឿងនេះ អ្នកមីងនឹងចម្អិនឱ្យរួចដោយមិនបង្ខំឱ្យរង់ចាំ។': 'Tie the cake. In this story, Auntie finishes the cooking without making you wait.',
  'អង្ករដំណើប': 'Sticky rice',
  'ចេកទុំ': 'Ripe banana',
  'សាច់ដូងកោស': 'Grated coconut',
  'សាច់ជ្រូក': 'Pork',
  'មាស និងបៃតង': 'Gold and green',
  'ខៀវ និងក្រែម': 'Indigo and cream',
  'ក្រហមដី និងក្រែម': 'Coral and cream',
  'ត្រីកោណ': 'Triangles',
  'បន្ទាត់': 'Lines',
  'ចំណុច': 'Dots',
  'សញ្ញាបូក': 'Plus',
  'ការ៉េ': 'Square',
  'រង្វង់': 'Circle',
  'មិនទាន់ដល់ជំហាននេះទេ។': 'That step comes later.',
  'ត្រឹមត្រូវ!': 'Correct!',
  'សាច់ជ្រូកជាស្នូលសម្រាប់អន្សមមួយប្រភេទផ្សេង។ គំរូនេះជាអន្សមចេក ដូច្នេះសូមរកចេកទុំ។': 'Pork is used in another kind of ansom. This example is banana ansom, so look for ripe banana.',
  'បានជ្រើស': 'Selected: ',
  'មើលគំរូម្ដងទៀត៖ សញ្ញាបូក → ការ៉េ → សញ្ញាបូក។ ពណ៌មិនមែនជាសញ្ញាតែមួយទេ។': 'Look at the example again: plus → square → plus. The shapes give clues as well as the colors.',
  'ត្រឹមត្រូវ! បំពេញបាន': 'Correct! Completed',
  'ជំហាន។': 'steps.',
  'គំរូឆ្នាំងនេះមានមាត់ទូលាយ សម្រាប់ចម្អិន។ សាកជ្រើសការប្រើប្រាស់នេះ។': 'This pot has a wide opening for cooking. Try choosing that use.',
  'គំរូក្អមនេះសម្រាប់ដាក់ទឹក។ មើលរូប និងសាកម្ដងទៀត។': 'This jar is for storing water. Look at the picture and try again.',
  'ត្រឹមត្រូវ! ឥឡូវជ្រើសលំនាំធរណីមាត្រសម្រាប់គំរូរបស់អ្នក។': 'Correct! Now choose a geometric pattern for your sample.',
  'រូបគំរូ': 'Illustration of ',
  'ឆាកគំរូ មានតួនាទីត្រឹមត្រូវ': 'Sample stage: correctly matched roles',
  'ក្នុង 3': 'of 3',
  'គំនូរស្រមោលប្រឌិត៖': 'Original shadow illustration:',
  'បក្សី': 'Bird',
  'ឆ្មា': 'Cat',
  'ត្រៀមនិទាន': 'Ready to tell the story',
  'ទូកនៅ': 'Boat in the ',
  'បានដល់ទីជួបជុំ': 'Arrived at the gathering',
  'គោលដៅបន្ទាប់នៅ': 'Next target in the ',
  'ជំពូកទី 3 · សកម្មភាពកែសម្រួលសម្រាប់សិក្សា': 'Chapter 3 · Adapted learning activity',
  'ប្រើ Mouse ឬ Tab / Enter និងប៊ូតុងទូរសព្ទ។ មិនកំណត់ពេល។ ចាកចេញមុនបញ្ចប់មិនផ្តល់ Quest ទេ។': 'Use your mouse, Tab / Enter, or the touch controls. There is no time limit. Leaving early does not complete the quest.',
  'រនាតឯក → គោះដោយអន្លូង។ ស្រឡៃ → ផ្លុំ។ ឈឹង → វាយប៉ះគ្នា។': 'Roneat ek → strike with mallets. Sralai → blow. Chhing → strike together.',
  'នេះជាគំរូរូបសម្រាប់សង្កេត មិនមែនមេរៀនភ្លេង ឬសំឡេងឧបករណ៍ពិតទេ។': 'These illustrations are for observation. They are not music lessons or recordings of the real instruments.',
  'អ្នករាំ → កាយវិការ និងទឹកមុខ។ អ្នកច្រៀង → ពាក្យច្រៀង។ អ្នកភ្លេង → ភ្លេងអម។': 'Dancer → gestures and expressions. Singer → sung words. Musician → accompaniment.',
  'កាត និងទីតាំងលើឆាកជាគំរូប្រឌិត។ របាំព្រះរាជទ្រព្យពិតមានចំណេះដឹង និងបរិបទដែលត្រូវរៀនជាមួយគ្រូ។': 'The cards and stage positions are fictional examples. The Royal Ballet of Cambodia has knowledge and context that should be learned with a teacher.',
  'ជ្រើសបក្សី ឬឆ្មា។ រៀប៖ មកដល់សួន → ភ្លៀងធ្លាក់ → មិត្តចែករំលែកម្លប់។': 'Choose a bird or cat. Arrange the story: arrive at the garden → rain falls → a friend shares shelter.',
  'នេះជារឿងប្រឌិតថ្មី។ វាមិនមែនជាស្បែកធំ ឬរឿងរាមកេរ្តិ៍ទេ។ ស្បែកធំមានបរិបទសិល្បៈ និងពិធីផ្ទាល់ខ្លួន។': 'This is an original fictional story, not Sbek Thom or the Reamker. Sbek Thom has its own artistic and ceremonial context.',
  'មើលទីតាំងដែលមានព្រួញ។ ប្រើប៊ូតុងឆ្វេង/ស្ដាំ រួចចុច «អុំរួមគ្នា»។ ឆ្លងគោលដៅ 6 ដោយមិនប្រញាប់។': 'Look for the arrow. Use the left and right buttons, then choose “Row together.” Pass all six targets at your own pace.',
  'ផ្លូវនេះជាគំរូហ្គេមអំពីការសហការ មិនមែនក្បួនប្រណាំងទូក ឬការណែនាំចុះទឹកពិតទេ។': 'This route is a game about cooperation. It does not teach boat-racing rules or real water safety.',
  'បានស្គាល់': 'Identified',
  'ឧបករណ៍': 'instruments',
  'តើឧបករណ៍នេះលេងដោយវិធីណា?': 'How is this instrument played?',
  'តួនាទី': 'roles',
  'ជ្រើសមិត្តតូចក្នុងរឿង': 'Choose the little friend in your story',
  'ឈុត': 'scenes',
  'បានឆ្លង': 'Passed',
  'គោលដៅ': 'targets',
  'ក្រុមទូកបានមកដល់ទីជួបជុំ!': 'The boat team has reached the gathering!',
  'គោលដៅទី': 'Target',
  'ទៅឆ្វេង': 'Move left',
  'អុំរួមគ្នា': 'Row together',
  'ទៅស្ដាំ': 'Move right',
  '។ ប៊ូតុងមួយជាការបញ្ជាក្រុមទាំងមូលក្នុងគំរូនេះ។': '. Each button directs the whole team in this example.',
  'ចូលរួមជួបជុំជាមួយភូមិ': 'Join the village gathering',
  'រក្សាកំណត់ត្រាចំណេះដឹង': 'Save what you learned',
  'ស្គាល់ឧបករណ៍ភ្លេងខ្មែរ': 'Discover Khmer instruments',
  'ជួបអ្នកភ្លេងនៅជ្រុងតន្ត្រីខាងត្បូងផ្ទះ ហើយសង្កេតឧបករណ៍ភ្លេង 3 ប្រភេទ។': 'Meet the musician at the music corner south of the houses and observe three instruments.',
  'របាំ និងអ្នកនៅលើឆាក': 'Dance and the people on stage',
  'ទៅឆាកហាត់ខាងត្បូងភូមិ។ ស្គាល់តួនាទីអ្នករាំ អ្នកច្រៀង និងអ្នកភ្លេង។': 'Visit the practice stage in the south of the village. Discover the roles of dancers, singers and musicians.',
  'ស្រមោល និងការនិទានរឿង': 'Shadows and storytelling',
  'ទៅជួបអ្នកនិទានរឿងខាងត្បូងស្រះ។ ស្គាល់ស្បែកធំ រួចរៀបរឿងស្រមោលប្រឌិតខ្លីមួយ។': 'Meet the storyteller south of the pond. Learn about Sbek Thom, then arrange a short, original shadow story.',
  'ទូក និងការសហការ': 'Boats and cooperation',
  'ជួបអ្នកណែនាំទូកនៅច្រាំងខាងកើតស្រះ។ សាកល្បែងទូកគំរូដោយមិនចូលក្នុងទឹក។': 'Meet the boat guide on the eastern bank of the pond. Try a model boat game while staying on dry land.',
  'រនាតឯក': 'Roneat ek',
  'រនាតឯកមានរនាំងដែលគេគោះដោយអន្លូង។ រូបនេះបង្ហាញតែទម្រង់សាមញ្ញ។': 'The roneat ek has bars that are struck with mallets. This picture shows a simplified form.',
  'ស្រឡៃ': 'Sralai',
  'ស្រឡៃជាឧបករណ៍ផ្លុំ។ ការបង្កើតសំឡេងពិតត្រូវការការហាត់ជាមួយគ្រូ។': 'The sralai is a wind instrument. Learning to produce its sound takes practice with a teacher.',
  'ឈឹង': 'Chhing',
  'ឈឹងជាឧបករណ៍ពីរផ្នែកតូចៗ ដែលគេវាយប៉ះគ្នា។': 'Chhing are a pair of small cymbals played by striking them together.',
  'ផ្លុំ': 'Blow',
  'គោះដោយអន្លូង': 'Strike with mallets',
  'វាយប៉ះគ្នា': 'Strike together',
  'កាយវិការ និងទឹកមុខ': 'Gestures and expressions',
  'អ្នករាំបង្ហាញអារម្មណ៍ និងរឿងរ៉ាវតាមកាយវិការ។': 'Dancers express feelings and stories through movement.',
  'ពាក្យច្រៀង': 'Sung words',
  'អ្នកច្រៀងរួមចំណែកបង្ហាញអត្ថន័យក្នុងការសម្ដែង។': 'Singers help express meaning in a performance.',
  'ភ្លេងអមការសម្ដែង': 'Musical accompaniment',
  'អ្នកភ្លេងលេងភ្លេងអម។ ការសម្ដែងកើតពីការងាររួមគ្នា។': 'Musicians provide accompaniment. A performance comes from working together.',
  'អ្នកភ្លេង': 'Musician',
  'អ្នករាំ': 'Dancer',
  'អ្នកច្រៀង': 'Singer',
  'មិត្តតូចមកដល់សួន': 'The little friend arrives at the garden',
  'ចាប់ផ្ដើមដោយណែនាំតួ និងទីកន្លែង។': 'Start by introducing the character and the place.',
  'ភ្លៀងចាប់ផ្ដើមធ្លាក់': 'Rain begins to fall',
  'បន្ទាប់មកមានបញ្ហា៖ មិត្តតូចត្រូវការកន្លែងជ្រក។': 'Then a problem appears: the little friend needs shelter.',
  'មិត្តភក្តិចែករំលែកម្លប់': 'Friends share shelter',
  'បញ្ចប់ដោយការជួយគ្នា។ រឿងនេះបង្កើតថ្មីសម្រាប់ហ្គេម។': 'End with friends helping each other. This story was created for the game.',
  'ខាងឆ្វេង': 'left lane',
  'កណ្ដាល': 'middle lane',
  'ខាងស្ដាំ': 'right lane',
  'សាកម្ដងទៀត។': 'Try again.',
  'សាករៀបម្តងទៀត។': 'Try arranging the story again.',
  'មើលសញ្ញាទិស។ ប្ដូរទៅ': 'Look at the arrow. Move to the ',
  'សិន រួចចុចអុំរួមគ្នា។': ' first, then choose “Row together.”',
  'ក្រុមបានឆ្លងចំណុចនេះរួមគ្នា។ មើលគោលដៅបន្ទាប់បាន ដោយមិនប្រញាប់។': 'The team passed this point together. Look for the next target and take your time.',
}

// Small, finite dynamic labels keep complete sentences and accessible labels
// grammatical without translating answer IDs or altering the game reducers.
for (let round = 1; round <= 3; round += 1) messages[`សកម្មភាពសង្កេត · ជុំទី ${round} / 3`] = `Observation activity · Round ${round} / 3`
for (let seat = 1; seat <= 6; seat += 1) messages[`កន្លែងលេខ ${seat}`] = `Seat ${seat}`
for (let count = 0; count <= 3; count += 1) {
  messages[`គំរូក្រមា បំពេញបាន ${count} ក្នុង 3 ជួរ`] = `Krama sample: ${count} of 3 rows complete`
  messages[`ឆាកគំរូ មានតួនាទីត្រឹមត្រូវ ${count} ក្នុង 3`] = `Sample stage: ${count} of 3 roles correctly matched`
  messages[`ត្រឹមត្រូវ! បំពេញបាន ${count}/3 ជំហាន។`] = `Correct! ${count}/3 steps complete.`
  messages[`បំពេញក្រឡា ${count}/3 ជំហាន`] = `Pattern progress: ${count}/3 steps`
  messages[`ស្គាល់គ្រឿងសំខាន់ ${count}/3 មុខ`] = `Ingredients identified: ${count}/3`
  messages[`បានស្គាល់ ${count}/3 ឧបករណ៍`] = `Instruments identified: ${count}/3`
  messages[`បានរៀប ${count}/3 តួនាទី`] = `Roles matched: ${count}/3`
  messages[`បានរៀប ${count}/3 ឈុត`] = `Scenes arranged: ${count}/3`
}
for (let count = 0; count <= 5; count += 1) messages[`បានរៀប ${count}/5 ជំហាន`] = `Steps arranged: ${count}/5`
for (let count = 0; count <= 6; count += 1) messages[`បានឆ្លង ${count}/6 គោលដៅ`] = `Targets passed: ${count}/6`
for (const { detail } of [...RICE_STEPS, ...WRAP_STEPS, ...INSTRUMENTS, ...PERFORMANCE_ROLES, ...STORY_PANELS]) {
  messages[`ត្រឹមត្រូវ! ${detail}`] = `Correct! ${messages[detail]}`
  messages[`សាកម្ដងទៀត។ ${detail}`] = `Try again. ${messages[detail]}`
  messages[`សាករៀបម្តងទៀត។ ${detail}`] = `Try arranging the story again. ${messages[detail]}`
  messages[`មិនទាន់ដល់ជំហាននេះទេ។ ${detail}`] = `That step comes later. ${messages[detail]}`
}
for (const ingredient of ['អង្ករដំណើប', 'ចេកទុំ', 'សាច់ដូងកោស']) messages[`បានជ្រើស${ingredient}។`] = `Selected: ${messages[ingredient]}.`
for (const instrument of ['រនាតឯក', 'ស្រឡៃ', 'ឈឹង']) messages[`រូបគំរូ${instrument}`] = `Illustration of ${messages[instrument]}`
for (const shape of ['ឆ្នាំង', 'ក្អម']) {
  messages[`${shape}គំរូ`] = `Sample ${messages[shape].toLowerCase()}`
  messages[`តើគំរូ${shape}នេះប្រើសម្រាប់អ្វី?`] = `What is this sample ${messages[shape].toLowerCase()} used for?`
  for (const pattern of ['ត្រីកោណ', 'បន្ទាត់', 'ចំណុច']) messages[`${shape}គំរូ លំនាំ${pattern}`] = `Sample ${messages[shape].toLowerCase()} with ${messages[pattern].toLowerCase()}`
}
for (const hero of ['បក្សី', 'ឆ្មា']) {
  for (const phase of ['ត្រៀមនិទាន', 'មិត្តតូចមកដល់សួន', 'ភ្លៀងចាប់ផ្ដើមធ្លាក់', 'មិត្តភក្តិចែករំលែកម្លប់']) {
    messages[`គំនូរស្រមោលប្រឌិត៖ ${hero} · ${phase}`] = `Original shadow illustration: ${messages[hero]} · ${messages[phase]}`
  }
}
for (const lane of ['ខាងឆ្វេង', 'កណ្ដាល', 'ខាងស្ដាំ']) {
  messages[`ទូកនៅ${lane}។ បានដល់ទីជួបជុំ។`] = `Boat in the ${messages[lane]}. Arrived at the gathering.`
  messages[`ទូកនៅ${lane}។ ប៊ូតុងមួយជាការបញ្ជាក្រុមទាំងមូលក្នុងគំរូនេះ។`] = `Boat in the ${messages[lane]}. Each button directs the whole team in this example.`
  messages[`មើលសញ្ញាទិស។ ប្ដូរទៅ${lane}សិន រួចចុចអុំរួមគ្នា។`] = `Look at the arrow. Move to the ${messages[lane]} first, then choose “Row together.”`
  for (let gate = 1; gate <= 6; gate += 1) messages[`គោលដៅទី ${gate}៖ ${lane}`] = `Target ${gate}: ${messages[lane]}`
  for (const target of ['ខាងឆ្វេង', 'កណ្ដាល', 'ខាងស្ដាំ']) messages[`ទូកនៅ${lane}។ គោលដៅបន្ទាប់នៅ${target}។`] = `Boat in the ${messages[lane]}. Next target in the ${messages[target]}.`
}

export default messages
