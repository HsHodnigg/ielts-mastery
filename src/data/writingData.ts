export interface WritingQuestion {
  id: string;
  taskType: "task1" | "task2";
  title: string;
  prompt: string;
  charts?: string; // HTML-styled descriptions of charts/diagram tabular data
  suggestedPoints: string[];
  referenceEssay: string;
}

export const writingQuestions: WritingQuestion[] = [
  {
    id: "wr_t1_01",
    taskType: "task1",
    title: "Global Energy Consumption Patterns",
    prompt: "The table below shows the percentage of energy consumption from different fuel sources in a major European country from 1995 to 2015, with projections for 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
    charts: `Fuel Sources Energy Consumption percentages (1995 - 2025 Projected):
• Coal: 1995 (29.8%), 2005 (30.9%), 2015 (15.2%), 2025 (10.0%)
• Heavy Petroleum: 1995 (28.3%), 2005 (24.1%), 2015 (18.1%), 2025 (12.5%)
• Natural Gas: 1995 (21.2%), 2005 (25.1%), 2015 (29.9%), 2025 (32.0%)
• Renewable Energy (Wind/Solar): 1995 (4.5%), 2005 (6.2%), 2015 (21.1%), 2025 (28.5%)
• Nuclear Fission: 1995 (16.2%), 2005 (13.7%), 2015 (15.7%), 2025 (17.0%)`,
    suggestedPoints: [
      "Highlight the dramatic fall of Coal and Heavy Petroleum from 1995 towards 2025.",
      "Highlight the corresponding meteoric climb of Natural Gas and especially Renewable Energy.",
      "Summarize that fossil fuels are being phased out in preference to clean renewable sources over the 30-year span."
    ],
    referenceEssay: `The table outlines the transformation of energy consumption patterns in a European country from 1995 to 2015, with future projections leading to 2025.

Overall, the country experiences a massive transition away from carbon-intensive fossil fuels like coal and oil towards cleaner alternatives, particularly natural gas and renewable sources, while nuclear power remains stable.

In 1995, Coal and Heavy Petroleum were the primary energy sources, accounting for 29.8% and 28.3% respectively. However, both have steadily decreased. By 2015, Coal consumption had halved to 15.2%, and is projected to fall further to a mere 10% in 2025. Similarly, Heavy Petroleum dropped to 18.1% in 2015 and is slated to reach 12.5% in 2025.

In stark contrast, Natural Gas and Renewable Energy have seen significant growth. Natural Gas started at 21.2% in 1995, overtook coal by 2005, and is predicted to lead all sources at 32.0% in 2025. Renewable sources (Wind/Solar) experienced the most dramatic expansion, skyrocketing from 4.5% in 1995 to 21.1% in 2015, and is anticipated to account for 28.5% of total consumption by 2025. Nuclear fission maintained a narrow range, hovering stable between 13.7% and 17.0% across the period.`
  },
  {
    id: "wr_t2_01",
    taskType: "task2",
    title: "Artificial Intelligence and Employment",
    prompt: "In many countries, artificial intelligence and automated systems are rapidly taking over tasks previously performed by humans. Some believe this will lead to catastrophic economic inequality, while others argue it will liberate humans and create higher-value occupations. Discuss both views and give your own opinion.",
    suggestedPoints: [
      "View 1: Fears of digital employment displacement, reduction of blue/white collar entry jobs, widening wealth gap between AI owners and displaced workers.",
      "View 2: Historic pattern of industrial revolutions creating better skilled jobs, relief from mundane dangerous work, expansion of digital arts and engineering.",
      "Your opinion: Balanced approach – AI will displace workers in short terms, hence governments must retrain and tax automation to distribute rewards fairly."
    ],
    referenceEssay: `The relentless advancement of artificial intelligence and automation has sparked a fierce global debate regarding the future of work. While a segment of the population fears a dystopian scenario of mass structural unemployment and unprecedented financial inequality, others envision a liberation from routine labor accompanied by the birth of superior, creative careers. I believe that while AI-driven task automated displacement is highly disruptive, proactive government educational retraining can turn it into an overall benefit for human society.

On the one hand, apprehensions about economic polarization are not unfounded. Unlike previous industrial shifts which replaced muscle power with machine power, AI targets cognitive functions, threatening both blue-collar manufacturing and white-collar professional sectors. Jobs in customer service, legal review, medical diagnostics, and freight transportation are prime candidates for full automation. This can create a fast division: a wealthy elite consisting of tech owners and shareholders, against a massive underemployed class whose labor has been devalued. Without immediate interventions, code-automation could severely erode the middle class.

On the other hand, proponents of AI optimization advocate that automation acts as an engine of historical progress. Throughout history, the elimination of obsolete jobs has consistently paved the way for new markets and elevated qualities of life. For instance, the agricultural tractor eliminated manual field hand jobs but facilitated global crop abundance and expanded service economies. AI can automate the repetitive, uninspiring components of administrative work, freeing human intellect to specialize in empathetic, complex, and highvalue operations such as system design, healthcare therapies, and artistic storytelling.

In my opinion, the critical variable is not whether AI will create jobs, but how rapidly displaced workers can adjust. The transition will not be automatic or painless. To mitigate catastrophic divisions, governments must take an active role. This involves implementing universal lifelong learning credits, restructuring secondary school curricula to prioritize critical thinking and soft skills over memorization, and potentially levying technical automation taxes to fund the social safety net during industrial transitions. 

In conclusion, although artificial intelligence presents a genuine threat of severe job displacement and income division in the immediate term, it holds the ultimate promise of liberating humans from dull tasks. Through systemic policy management, humanity can make certain that automation acts as a force for shared wealth rather than extreme division.`
  },
  {
    id: "wr_t2_02",
    taskType: "task2",
    title: "Children and Excessive Screen Time",
    prompt: "Excessive use of smartphones and digital tablets by young youngsters is believed by some psychologists to have severe negative impacts on social skills, concentration levels, and physical health. Others argue these devices are phenomenal interactive educational tools. Discuss both perspectives and present your balanced opinion.",
    suggestedPoints: [
      "Drawbacks: Attention degradation, short video addiction, lack of outdoor sports causing childhood health issues, lack of empathy from absent face-to-face talk.",
      "Benefits: Highly interactive multimedia learning apps (math, languages), instant access to global archives, early development of technological literacy.",
      "Opinion: Moderation is key – parents must strictly cap recreational screens while actively supervising productive educational interactions."
    ],
    referenceEssay: `The ubiquitous presence of smartphones and handheld tablets in the hands of toddler-age children has divided modern opinion on childhood development. Many clinical child psychologists warn of deep cognitive, physiological, and emotional impairments resulting from excessive screen use. Conversely, technology proponents emphasize the peerless interactive learning benefits offered by educational software. I believe that screen exposure is highly beneficial, provided that it is strictly limited in duration and geared exclusively toward active learning.

On the one hand, a major risk of unrestricted digital exposure is the threat to child development. High-dopamine, short-form visual content delivered by modern algorithms is designed to capture attention aggressively, potentially degrading a child's stamina for deep reading and concentration. Physiologically, prolonged sedentary screen use contributes to childhood obesity, poor posture, and sleep disturbances caused by blue light exposure. Furthermore, excessive isolation behind screens deprives children of crucial face-to-face playground games, which are critical for learning compromise, conflict resolution, and empathy.

On the other hand, digital devices when used correctly represent a revolutionary educational jump. Modern digital interfaces support multi-sensory interactive applications that can make abstract subjects like mathematics, vocabulary spelling, and foreign languages highly engaging. For instance, gamified apps provide immediate, personalized voice feedback, adapting to a child’s progress in ways a crowded classroom teacher cannot. This fosters independent discovery and curiosity, preparing youngsters with vital digital literacy required in a hardware-centric future world.

In my view, digital devices themselves are neither inherently harmful nor beneficial; they are merely amplifiers of the media with which we populate them. The responsibility lies with caregivers to establish healthy habits. An optimal compromise is of two fold: first, enforcing a strict boundary on daily screen hours (for example, maximum one hour), and second, shifting screen content away from passive algorithmic video scrolls towards active creative apps (such as coding blocks, drawing pads, or language puzzles) overseen by parental co-participation.

In conclusion, while unchecked smartphone and tablet utilization puts young children at risk of screen addictions, health concerns, and poor social skills, proper curation reveals their potential as phenomenal educational resources. Balanced parental moderation remains the key to unlocking technological benefits without sacrificing robust childhood health.`
  }
];
