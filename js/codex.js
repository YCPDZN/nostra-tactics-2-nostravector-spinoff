'use strict';
/* Codex entries. Canon sources: the ORION prequel (the war, 2080-2095) and NOSTRAVECTOR Remastered (what came after).
   Canon ending of the war: the Siege of Harbin, with Orion Chaotic Good and Thomas Lawful Good.
   Each page is facts (label, value) or paragraphs. Keep a text page under about 95 words so it fits the screen. */
const CODEX=[
{who:'orion',name:'ORION MASCAR',rank:'Commander of British Command',
 brief:'The man who ended the Third World War by letting his enemy live.',
 pages:[
 {h:'PROFILE',facts:[['Born','London, 2069 AD'],['Alignment','Chaotic Good'],['Service','Commander, British Command'],['Weapon','Thermal sabre'],['Battles','New London, Dover, Normandy, Kaliningrad, Harbin'],['Family','Talina, and their son Croxian']],
  q:'Ten years of war won’t end tonight, Tom. But tonight, London breathes.'},
 {h:'THE YOUNGEST COMMANDER',p:['Orion was eleven when the Third World War began in 2080. He joined British Command the day he was old enough, and became the youngest commander it ever had.',
  'In November 2090 the Sino-Russian Pact took London in a single night. Shot down short of the line, Orion and his apprentice, Thomas Hawthorne, fought through the ruins on foot and destroyed the Iron Warden in the cathedral plaza. Orion was twenty-one.']},
 {h:'THE EYE AND THE HAND',p:['At Dover Castle he beat Talina Alvarez, an officer who had gone over to the Pact. On one knee, she took his left eye. He let her go, and told her he’d had a crush on her since the academy.',
  'At Normandy in 2091 he beat her again, and held out his hand instead of his sword. She took it. Their son, Croxian, was born in a besieged field hospital at Kaliningrad in the winter of 2094.']},
 {h:'THE SIEGE OF HARBIN',p:['The Third World War ended here, in spring 2095. Orion and Thomas led the Allies into the city where the Pact was signed, and brought Marshal Yi Liang to his knees in the square before Saint Sophia.',
  'Yi Liang offered his whole army for his life. Thomas, Lawful Good, said it was Orion’s call. Orion, Chaotic Good, let him live, and fifteen years of war were over.',
  'New London carved both their names inside its rebuilt cathedral.']},
 {h:'AFTER THE WAR',p:['Orion spent the next thirty years helping people rebuild, rarely asking permission. He settled outside Ad-Nostra, an African harbour town where humans and xenos share the same streets.',
  'His son joined the army against his wishes and became a general under Hawthorne. They have not spoken in years.',
  'When a stranger collapsed on the road in 2125, Orion carried them home and asked no questions.']}]},
{who:'thomas',name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia',
 brief:'He bled for the peace. Then he watched the stars come down to enjoy it.',
 pages:[
 {h:'PROFILE',facts:[['Born','2074 AD'],['In the war','Lawful Good'],['Now','Lawful Evil'],['Service','Apprentice to Commander Mascar, British Command'],['Since','Head of Government, Human Federation of Sol'],['Rival','President Darius Ancin']],
  q:'We dug our children out of the rubble with our bare hands, and not one xeno came to help.'},
 {h:'THE APPRENTICE',p:['Thomas was six when the war began, and grew up in the shelters beneath a Britain under siege. At sixteen he was too young for the front, so British Command made him Orion Mascar’s apprentice. They were the closest thing to family either of them had.',
  'He was Lawful Good. He believed in the rules: protect the people who can’t protect themselves, and never shoot a man with his hands up.']},
 {h:'HE BLED FOR COMMAND',p:['At Dover, with Orion missing, Thomas fought up the beach alone and destroyed the Tidebreaker so the American fleet could land. He fought at Normandy, and through the snow at Kaliningrad.',
  'The war ended at the Siege of Harbin in 2095. He stood beside Orion as Marshal Yi Liang surrendered. “Then it’s over,” he said. “It’s actually over.”',
  'He had given the war his whole childhood.']},
 {h:'THE XENOS LAND',p:['Humanity met the Chompy Empire in 2100, and soon xenos were landing on Earth. Thomas was never comfortable with it.',
  'He had bled for British Command to win this peace. When London burned, no alien came. Now they walked the streets his dead had paid for, and enjoyed the life he had suffered to earn.',
  'Discomfort became resentment. In time he despised them.']},
 {h:'GRAND IMPERARCH',p:['He became Head of Government of the Human Federation of Sol, under a president, Darius Ancin, who made friends of every xeno he met. Thomas thought him weak.',
  'His answer was Terra Imperia: an army sworn to him and not to any vote.',
  'Orion came home and learned to take strangers in. Thomas came home and learned to lock the door. He still believes in rules. He has changed his mind about who they protect.']}]}];
