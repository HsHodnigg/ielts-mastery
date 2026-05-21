import { ReadingPassage } from "../types";

export const readingPassages: ReadingPassage[] = [
  {
    id: "cam18_t1_p1",
    source: "Cambridge IELTS 18 Test 1",
    passageNumber: 1,
    title: "Urban Farming: The Green Future of Cities",
    passage: `[Paragraph 1] Urban farming is not a modern innovation. Historically, ancient civilizations in Mesopotamia and Egypt grew crops inside fortified city walls to withstand long sieges. However, the contemporary urban agriculture movement is a direct response to 21st-century issues: rapid global urbanization, supply chain vulnerabilities, and the massive carbon footprint of transporting produce across oceans and continents. Today, rooftops, vacant lots, and obsolete shipping containers are being transformed into high-productivity farms.

[Paragraph 2] Key among the benefits is the dramatic reduction in 'food miles'—the distance food travels from farm to table. Traditional agricultural models rely on shipping produce thousands of miles, leading to nutritional degradation and environmental harm. Urban farms, by definition, deliver crops harvested on the same day within a five-mile radius. Moreover, many utilize hydroponics, a method of growing plants without soil in water solutions rich in minerals. Hydroponics uses up to 90% less water than industrial farming, making it exceptionally sustainable in drought-prone areas.

[Paragraph 3] Vertical farming, a closely related phenomenon, stacks crops in climate-controlled indoor towers. By regulating LED lighting spectrums, temperature, and carbon dioxide levels, growers can achieve year-round cultivation regardless of external weather patterns. While highly efficient, this model is not without critics. The energy requirement for maintaining artificial conditions is substantial, meaning vertical farms in regions reliant on fossil fuels can actually produce more greenhouse gas emissions than rural farms.

[Paragraph 4] Additionally, urban agriculture has a powerful social dimension. Community gardens on rooftops or abandoned school yards offer valuable green spaces in crowded districts. They foster community resilience, provide educational workshops for children, and supply fresh greens to 'food deserts'—neighborhoods with zero access to fresh, affordable nutrition. Some projects even integrate soil-free horizontal farms directly on top of commercial buildings, utilizing thermal energy expelled from the building's air conditioning system to keep crops warm during harsh winters.`,
    questions: [
      {
        id: 1,
        type: "tfng",
        statement: "Urban agriculture is a completely new concept invented in the 21st century.",
        answer: "FALSE",
        explanation: "Paragraph 1 states that 'Urban farming is not a modern innovation' and references ancient civilizations in Mesopotamia and Egypt growing crops inside fortified walls.",
        paragraphRef: 1
      },
      {
        id: 2,
        type: "tfng",
        statement: "Hydroponic farming systems require significantly less water than conventional agricultural models.",
        answer: "TRUE",
        explanation: "Paragraph 2 states that 'Hydroponics uses up to 90% less water than industrial farming'.",
        paragraphRef: 2
      },
      {
        id: 3,
        type: "tfng",
        statement: "Vertical farms always have a smaller carbon footprint than traditional country farms.",
        answer: "FALSE",
        explanation: "Paragraph 3 notes that the energy requirement is substantial, and in regions reliant on fossil fuels, vertical farms can actually produce more greenhouse gas emissions than rural farms.",
        paragraphRef: 3
      },
      {
        id: 4,
        type: "tfng",
        statement: "Thermal energy from air conditioning units can be harnessed to maintain crop temperatures.",
        answer: "TRUE",
        explanation: "Paragraph 4 states that some projects 'utilize thermal energy expelled from the building's air conditioning system to keep crops warm during harsh winters'.",
        paragraphRef: 4
      },
      {
        id: 5,
        type: "fill_blank",
        question: "Traditional agricultural transportation causes both environmental damage and ___.",
        answer: "nutritional degradation",
        explanation: "Paragraph 2 connects traditional shipping with ‘nutritional degradation and environmental harm’.",
        paragraphRef: 2
      },
      {
        id: 6,
        type: "fill_blank",
        question: "Areas that have no affordable access to fresh food are described as ___ in Paragraph 4.",
        answer: "food deserts",
        explanation: "Paragraph 4 explains that these are 'food deserts—neighborhoods with zero access to fresh, affordable nutrition.'",
        paragraphRef: 4
      },
      {
        id: 7,
        type: "multiple_choice",
        question: "According to Paragraph 3, what is the primary critical concern regarding vertical farming?",
        options: [
          "A. Over-reliance on pesticide chemicals.",
          "B. The high electricity cost and fossil fuel emissions.",
          "C. Inability to grow multiple crop types.",
          "D. Limited physical space in modern cities."
        ],
        answer: "B",
        explanation: "Paragraph 3 specifies that the 'energy requirement for maintaining artificial conditions is substantial' and can cause vertical farms to produce more greenhouse gas emissions in fossil-fuel zones.",
        paragraphRef: 3
      }
    ]
  },
  {
    id: "cam18_t1_p2",
    source: "Cambridge IELTS 18 Test 1",
    passageNumber: 2,
    title: "The Birth of Film and Cinema",
    passage: `[Paragraph 1] Cinema did not emerge overnight; it was the evolutionary outcome of multiple photographic and optical experiments throughout the 19th century. Early devices like the Zoetrope and the Phenakistoscope relied on persistence of vision to trick the human eye into perceiving static drawings as rolling action. However, the birth of modern film is widely accredited to Thomas Edison in the USA and the Lumière brothers in France. Edison’s laboratory created the Kinetoscope, a peep-show cabinet designed for solo onlookers. 

[Paragraph 2] The Lumière brothers took cinema a step further by invention of the Cinématographe, a compact, combined camera and projector in 1895. Crucially, their device cast moving images onto a large screen for a shared, ticket-paying public audience. Their first commercial screening in a Paris café basement is regarded as the first true cinematic show. The early reels were simple 'actuality' films—brief, unstaged recordings of workers leaving a factory or a train pulling into a station. Audiences screamed and ducked, believing the train would burst through the wall and hit them.

[Paragraph 3] As the medium matured, filmmakers realized film could do more than record reality—it could tell stories. Georges Méliès, a French illusionist, pioneered special effects like overlapping exposures, stop-motion, and dissolves. His 1902 classic 'A Trip to the Moon' introduced science fiction to cinema. Meanwhile, in America, Edwin S. Porter developed parallel editing in 'The Great Train Robbery' (1903), cross-cutting between two simultaneous actions to build intense suspense. By the 1910s, Hollywood became the epicenter of film production, thanks to year-round sunshine and diverse landscapes.`,
    questions: [
      {
        id: 1,
        type: "tfng",
        statement: "The Kinetoscope allowed multiple people to watch a movie simultaneously.",
        answer: "FALSE",
        explanation: "Paragraph 1 states that the Kinetoscope was a peep-show cabinet designed 'for solo onlookers'.",
        paragraphRef: 1
      },
      {
        id: 2,
        type: "tfng",
        statement: "The Lumière brothers was the first to offer cinematic projection for a paying audience.",
        answer: "TRUE",
        explanation: "Paragraph 2 states that their Cinématographe was designed to 'cast moving images onto a large screen for a shared, ticket-paying public audience'.",
        paragraphRef: 2
      },
      {
        id: 3,
        type: "tfng",
        statement: "Georges Méliès was originally a professional magician before turning to film editing.",
        answer: "NOT GIVEN",
        explanation: "Paragraph 3 notes Georges Méliès was a French 'illusionist', but it does not specify whether he was a 'professional magician' beforehand.",
        paragraphRef: 3
      },
      {
        id: 4,
        type: "fill_blank",
        question: "Early short films showing unscripted real work or events were called ___.",
        answer: "actuality",
        explanation: "Paragraph 2 states: 'The early reels were simple 'actuality' films—brief, unstaged recordings...'",
        paragraphRef: 2
      },
      {
        id: 5,
        type: "multiple_choice",
        question: "Which editing innovation did Edwin S. Porter introduce in 'The Great Train Robbery'?",
        options: [
          "A. Stop-motion special effects.",
          "B. Overlapping color exposures.",
          "C. Parallel editing and cross-cutting.",
          "D. Solo peep-show cabinet projections."
        ],
        answer: "C",
        explanation: "Paragraph 3 notes Edwin S. Porter developed parallel editing, cross-cutting between simultaneous actions, in 'The Great Train Robbery'.",
        paragraphRef: 3
      }
    ]
  }
];
