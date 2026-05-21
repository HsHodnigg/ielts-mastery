import { ListeningSection } from "../types";

export const listeningSections: ListeningSection[] = [
  {
    id: "cam18_t1_s1",
    source: "Cambridge IELTS 18 Test 1",
    section: 1,
    title: "Language School Enquiry Conversation",
    audioFile: "mock_speech_synthesizer",
    transcript: `[Receptionist]: Good morning! Welcome to the Brighton Language College. How can I help you today?
[Student]: Hello! Yes, I'd like to get some information about your intensive general English courses. I want to register as soon as possible.
[Receptionist]: Wonderful! Let me take down your details first. Can I have your full name, please?
[Student]: Sure. My first name is Kenji, and my surname is Yamada.
[Receptionist]: Let me spell that: Y-A-M-A-D-A. Is that correct?
[Student]: Yes, Y-A-M-A-D-A, Kenji Yamada.
[Receptionist]: Great. And where are you from, Kenji?
[Student]: I'm from Japan.
[Receptionist]: Excellent. What is your current level of English? Have you taken any official exams?
[Student]: I took the IELTS last year and scored 5.5. I need a 6.5 or above to apply for my master's degree.
[Receptionist]: 5.5 is a solid foundation. Our intensive class will help. Now, we have two options for the course duration: 12 weeks or 24 weeks.
[Student]: I think I'll subscribe for the 12 weeks course first. If needed, I will extend it.
[Receptionist]: Understood. When would you like to start?
[Student]: I want to start on the 5th of June if possible.
[Receptionist]: Perfect. Let me check the schedule... Yes, we have a new intake cohort opening on the 5th of June. 
[Student]: Oh, that's great! And how much is the registration fee?
[Student]: I see. And does the course include any accommodation?
[Receptionist]: Yes, we can arrange homestay accommodation. It's 210 pounds per week including breakfast and dinner.
[Student]: That sounds very convenient. I would prefer homestay.
[Wait, let me input that. Oh, what's your email address?]
[Student]: It is kenji.yam88@gmail.com.
[Receptionist]: kenji.yam88@gmail.com. Okay! I will email you the registration form and brochure. Have a nice day!`,
    questions: [
      {
        id: 1,
        type: "fill_blank",
        question: "Student's family name: ___",
        answer: "Yamada",
        timestampHint: "0:25"
      },
      {
        id: 2,
        type: "fill_blank",
        question: "Student is originally from: ___",
        answer: "Japan",
        timestampHint: "0:45"
      },
      {
        id: 3,
        type: "fill_blank",
        question: "The current IELTS level of the student is: ___",
        answer: "5.5",
        timestampHint: "1:05"
      },
      {
        id: 4,
        type: "fill_blank",
        question: "The course duration selected is ___ weeks.",
        answer: "12",
        timestampHint: "1:22"
      },
      {
        id: 5,
        type: "fill_blank",
        question: "The starting date will be June ___th.",
        answer: "5",
        timestampHint: "1:40"
      },
      {
        id: 6,
        type: "fill_blank",
        question: "Selected accommodation: ___.",
        answer: "homestay",
        timestampHint: "2:10"
      },
      {
        id: 7,
        type: "fill_blank",
        question: "The student's email address is: ___.",
        answer: "kenji.yam88@gmail.com",
        timestampHint: "2:30"
      }
    ]
  },
  {
    id: "cam18_t1_s2",
    source: "Cambridge IELTS 18 Test 1",
    section: 2,
    title: "City Museum Tour Guide Introduction",
    audioFile: "mock_speech_synthesizer_2",
    transcript: `[Guide]: Hello everyone, and welcome to the Central National Museum. I'll be your guide for today. Our museum hosts over four thousand historical artifacts spanning from Egypt, Rome and early European history. Today we will focus on our newest exhibition hall, the Bronze Age Treasures.
Before we start, let me explain the visitor schedule. We are currently in the main lobby. To our right is the gift shop, and to our left is the temporary gallery. The Bronze Age Hall is directly straight ahead past the security gates. It was rebuilt in 2024 to install state-of-the-art temperature controls.
We will spend one hour in the Bronze Age Hall, after which you have 30 minutes of free time. Please meet back at the front doors at exactly twelve-thirty.
As for museum guidelines, please note that photography is allowed, but you must switch off your flash. Flash lights can degrade the historical organic dyes inside ancient manuscripts. Also, backpack bags must be deposited in the cloakroom.`,
    questions: [
      {
        id: 1,
        type: "fill_blank",
        question: "The tour focus today is the ___ Age Treasures exhibition.",
        answer: "Bronze",
        timestampHint: "0:30"
      },
      {
        id: 2,
        type: "fill_blank",
        question: "The Bronze Age Hall was recently renovated in the year ___.",
        answer: "2024",
        timestampHint: "1:05"
      },
      {
        id: 3,
        type: "fill_blank",
        question: "Everyone must gather back at the entrance doors at ___ PM.",
        answer: "12:30",
        timestampHint: "1:35"
      },
      {
        id: 4,
        type: "multiple_choice",
        question: "Why is taking photographs with flash prohibited in the museum?",
        options: [
          "A. It distracts security systems.",
          "B. Flash lights degrade organic dyes inside ancient manuscripts.",
          "C. The public needs silence.",
          "D. Cameras require a special permit fee."
        ],
        answer: "B",
        timestampHint: "2:02"
      }
    ]
  }
];
