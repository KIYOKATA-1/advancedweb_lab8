const entries = [
  [
    'Attention Is All You Need', 'Ashish Vaswani et al.', 'Computer science', 2017,
    'When a model translates a sentence, the meaning of one word often depends on a word much earlier in the text. The Transformer learns which words to connect and how strongly to weigh them when building a representation of the sentence.\n\nThe architecture uses several attention heads so that different relationships can be represented at once. Without a recurrent step between adjacent words, more of the training work can run in parallel. Translation experiments illustrate how this change affects both prediction quality and training time. The study also compares the effect of using different numbers of attention heads on translation scores.'
  ],
  [
    'Deep learning for healthcare: review, opportunities and challenges', 'Riccardo Miotto et al.', 'Medicine', 2018,
    'This review considers how researchers use clinical records, images and wearable measurements to build predictive models. It discusses how incomplete records and differences between hospitals affect the interpretation of results.'
  ],
  [
    'Highly accurate protein structure prediction with AlphaFold', 'John Jumper et al.', 'Biology', 2021,
    'The study examines how closely computational predictions can match experimentally measured protein shapes. Confidence estimates help readers identify which parts of a prediction carry the most uncertainty.'
  ],
  [
    'A survey of large language models', 'Wayne Xin Zhao et al.', 'Computer science', 2023,
    'This survey organizes research on training, adapting and evaluating large language models. It compares commonly reported measures with the demands of using a model across different tasks and languages.'
  ],
  [
    'The science of climate change: pathways to a resilient future', 'Elena Martínez et al.', 'Environmental science', 2024,
    'A regional comparison follows how coastal cities plan for heat, flooding and uncertain long-term forecasts. The examples relate adaptation choices to local infrastructure and the communities it serves.'
  ],
  [
    'Quantum computing in the NISQ era and beyond', 'John Preskill', 'Physics', 2018,
    'The article asks which questions a small, noisy quantum processor might help to answer. It considers the gap between laboratory demonstrations and computations that offer a practical advantage.'
  ],
  ['Measuring strain in pedestrian bridges', 'Maya Chen et al.', 'Engineering', 2020, 'Seasonal sensor readings reveal how a footbridge responds to ordinary use. Comparing nearby sensors helps separate changes in load from changes caused by temperature.'],
  ['Patterns in random walks on finite graphs', 'Amir Rahman', 'Mathematics', 2019, 'A comparison of small graphs shows how connectivity changes the time a random walk takes to explore a network. Simple examples connect observed travel times with the underlying graph structure.'],
  ['Household choices under variable energy prices', 'Sofia Novak et al.', 'Economics', 2022, 'A household survey examines how people shift electricity use over the course of a day. The analysis connects price changes with practical limits on when appliances can be used.'],
  ['Mapping urban shade with open imagery', 'Amina Yusuf et al.', 'Environmental science', 2023, 'Street-level images and canopy maps are used to estimate shade along walking routes. The comparison uncovers differences that disappear when shade is averaged across a whole neighborhood.'],
  ['Learning compact visual representations', 'Daniel Park et al.', 'Computer science', 2020, 'A set of image retrieval tasks illustrates the trade-off between compact representations and reliable matching. The study compares storage costs alongside the quality of retrieved examples.'],
  ['Patient perspectives on remote follow-up', 'Claire Dubois et al.', 'Medicine', 2021, 'Interviews after routine appointments document which parts of follow-up care patients find convenient to discuss remotely and where they prefer an in-person conversation.'],
  ['Seasonal rhythms in pollinator visits', 'Lina Santos et al.', 'Biology', 2019, 'Repeated garden observations link flower availability with the timing of pollinator visits. The field notes highlight differences between the start and peak of the flowering season.'],
  ['Light transport in layered materials', 'Noah Klein et al.', 'Physics', 2022, 'Measurements across thin material layers show how interfaces influence reflected light. A simple optical model is compared with observations at several viewing angles.'],
  ['Designing repairable sensor networks', 'Priya Nair et al.', 'Engineering', 2024, 'Field maintenance records inform a comparison of sensor housings and connectors. The design study asks how a technician can identify and replace a failed component on site.'],
  ['A geometric view of constrained optimization', 'Leila Haddad', 'Mathematics', 2017, 'Two-dimensional examples illustrate how a feasible region shapes the solution of an optimization problem. Diagrams connect boundary points and the direction of steepest improvement.'],
  ['Transit access and neighborhood employment', 'Mateo Silva et al.', 'Economics', 2020, 'Travel-time maps and employment surveys are compared before and after a bus network change. The analysis distinguishes access to nearby jobs from access to the wider labor market.'],
  ['Estimating uncertainty in rainfall records', 'Emma Laurent et al.', 'Environmental science', 2022, 'Neighboring weather stations offer different estimates of a single storm. The study describes how missing observations and the distance between gauges affect reported rainfall totals.'],
  ['Readable interfaces for scientific archives', 'Iris Tan et al.', 'Computer science', 2024, 'Readers complete search tasks in two versions of a small archive. Their navigation paths help explain how field labels and result summaries influence discovery.'],
  ['Sleep diaries and reported recovery', 'Owen Brooks et al.', 'Medicine', 2023, 'Volunteer diaries offer a view of how people describe sleep and daily recovery. The analysis compares trends within individuals while accounting for gaps in the diaries.'],
  ['Leaf traits across a forest canopy', 'Hana Ito et al.', 'Biology', 2018, 'Observations at different canopy heights compare leaf size and exposure to light. The results illustrate why measurements taken at ground level offer a partial view of a forest.'],
  ['Tracking vibrations in elastic plates', 'Luca Moretti et al.', 'Physics', 2021, 'A series of measurements maps vibration patterns in plates with different supports. The comparison links the position of the supports to changes in the observed modes.'],
  ['Low-energy cooling for shared buildings', 'Ada Mensah et al.', 'Engineering', 2023, 'Temperature logs and occupant surveys are used to compare ventilation schedules. The study examines when modest changes in timing improve comfort during warm afternoons.'],
  ['Counting paths in planar networks', 'Elias Weber', 'Mathematics', 2024, 'Small planar networks provide examples for counting routes subject to simple constraints. A recursive method is checked against manual counts to show how subproblems can be reused.']
];

export const demoPublications = entries.map(([title, author, category, year, abstract], index) => {
  const timestamp = new Date(Date.UTC(2025, 0, 24 - index)).toISOString();
  return { _id: 'demo-' + (index + 1), title, author, category, year, abstract, createdAt: timestamp, updatedAt: timestamp };
});
