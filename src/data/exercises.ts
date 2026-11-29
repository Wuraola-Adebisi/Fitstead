export interface Exercise { id:string; name:string; muscle:string; equipment:string; location:string[]; level:string; description:string }
export const exercises:Exercise[] = [
{id:'goblet-squat',name:'Goblet squat',muscle:'Quads & glutes',equipment:'Dumbbell',location:['Gym','Home'],level:'Beginner',description:'A squat variation that builds lower-body strength while keeping the load in front of your body.'},
{id:'push-up',name:'Push-up',muscle:'Chest & triceps',equipment:'Bodyweight',location:['Gym','Home'],level:'Beginner',description:'A foundational horizontal push that trains the chest, shoulders and triceps.'},
{id:'db-row',name:'Single-arm dumbbell row',muscle:'Back',equipment:'Dumbbell',location:['Gym','Home'],level:'Beginner',description:'A unilateral pull that develops upper-back strength and control.'},
{id:'rdl',name:'Romanian deadlift',muscle:'Hamstrings & glutes',equipment:'Dumbbell or barbell',location:['Gym','Home'],level:'Intermediate',description:'A hip hinge focused on the posterior chain. Keep the load close and spine neutral.'},
{id:'reverse-lunge',name:'Reverse lunge',muscle:'Quads & glutes',equipment:'Bodyweight or dumbbells',location:['Gym','Home'],level:'Beginner',description:'A single-leg pattern that challenges balance and lower-body control.'},
{id:'plank',name:'Forearm plank',muscle:'Core',equipment:'Bodyweight',location:['Gym','Home'],level:'Beginner',description:'An anti-extension core exercise. Maintain a straight line from shoulders to heels.'},
{id:'lat-pulldown',name:'Lat pulldown',muscle:'Back',equipment:'Cable machine',location:['Gym'],level:'Beginner',description:'A vertical pull that trains the lats and upper back.'},
{id:'bench-press',name:'Bench press',muscle:'Chest',equipment:'Barbell and bench',location:['Gym'],level:'Intermediate',description:'A compound horizontal press. Use a controlled range and secure setup.'},
{id:'shoulder-press',name:'Dumbbell shoulder press',muscle:'Shoulders',equipment:'Dumbbells',location:['Gym','Home'],level:'Intermediate',description:'A vertical press that develops shoulder strength and stability.'},
{id:'glute-bridge',name:'Glute bridge',muscle:'Glutes',equipment:'Bodyweight',location:['Gym','Home'],level:'Beginner',description:'A hip-extension movement that trains the glutes with minimal equipment.'},
{id:'dead-bug',name:'Dead bug',muscle:'Core',equipment:'Bodyweight',location:['Gym','Home'],level:'Beginner',description:'A controlled core drill that builds trunk stability while the limbs move.'},
{id:'calf-raise',name:'Standing calf raise',muscle:'Calves',equipment:'Bodyweight or dumbbells',location:['Gym','Home'],level:'Beginner',description:'A simple plantar-flexion movement for the calf muscles.'}
]