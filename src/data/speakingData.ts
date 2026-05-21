export interface SpeakingTopic {
  id: string;
  topic: string;
  category: string;
  questions: string[];
}

export interface SpeakingCueCard {
  id: string;
  topic: string;
  cueCardText: string;
  subQuestions: string[];
}

export interface SpeakingPart3Data {
  id: string;
  topicRef: string; // references part 2 cue card
  questions: string[];
}

export const speakingPart1Topics: SpeakingTopic[] = [
  {
    id: "p1_hometown",
    topic: "Hometown",
    category: "Personal Life",
    questions: [
      "Where is your hometown? Can you describe it?",
      "How long have you lived there?",
      "Do you prefer living in a big city or a small town, and why?",
      "What is the most interesting part of your hometown?"
    ]
  },
  {
    id: "p1_work_study",
    topic: "Work or Study",
    category: "Professional Life",
    questions: [
      "Do you work, or are you a student?",
      "What subject are you studying, or what is your job role?",
      "Why did you choose that particular field of study or career path?",
      "What do you enjoy most about your study or work?"
    ]
  },
  {
    id: "p1_technology",
    topic: "Technology in Daily Life",
    category: "Hobbies & Modern Life",
    questions: [
      "How often do you use technology or the internet?",
      "What is your favorite mobile app, and why do you use it?",
      "Do you think kids nowadays spend too much time on electronic devices?",
      "How has technology changed the way you study English?"
    ]
  }
];

export const speakingCueCards: SpeakingCueCard[] = [
  {
    id: "p2_travel",
    topic: "A Memorable Journey",
    cueCardText: "Describe a memorable journey or trip you have taken.",
    subQuestions: [
      "Where you went and who you went with",
      "Which transportation mode you used",
      "What interesting sights you saw or activities you did",
      "And explain why this journey was so memorable to you."
    ]
  },
  {
    id: "p2_person",
    topic: "An Influential Person",
    cueCardText: "Describe a person who has had a significant influence on your life.",
    subQuestions: [
      "Who this person is and how you know them",
      "What qualities or behaviors make them special",
      "What lessons or values they taught you",
      "And explain how they influenced your career or life choices."
    ]
  },
  {
    id: "p2_book",
    topic: "A Book that Changed Your Perspective",
    cueCardText: "Describe a book that has deeply changed your thinking or perspective.",
    subQuestions: [
      "What book it is and what genre it belongs to",
      "When and where you read it",
      "What the main storyline or thesis was",
      "And explain how it impacted your perspectives or decisions."
    ]
  }
];

export const speakingPart3Questions: SpeakingPart3Data[] = [
  {
    id: "p3_travel",
    topicRef: "p2_travel",
    questions: [
      "How has international tourism changed over the last two decades?",
      "What are the primary environmental effects of high volumes of tourist travel?",
      "Do you agree that traveling to other countries is the best way to understand new cultures?"
    ]
  },
  {
    id: "p3_person",
    topicRef: "p2_person",
    questions: [
      "What makes a person a good role model for children nowadays?",
      "Do public figures and celebrities have a responsibility to act as high-quality role models?",
      "How does the concept of peer pressure change when teenagers grow into adults?"
    ]
  },
  {
    id: "p3_book",
    topicRef: "p2_book",
    questions: [
      "Do physical printed paper books still hold a value in modern digital tablet era?",
      "How can primary schools encourage young children to read more books instead of watching short videos?",
      "How does fiction reading affect a person's empathy level compared to non-fiction reading?"
    ]
  }
];
