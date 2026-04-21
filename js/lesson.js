export const lesson = {
  userName: "Somsak",
  questions: [
    {
      id: "q1",
      context: [
        { who: "A", text: "Excuse me—does this train stop at Siam?" },
        { who: "B", text: "Yes. Next stop." },
        { who: "A", text: "Thank you." },
      ],
      prompt: "What does “Next stop” mean here?",
      choices: [
        { id: "c1", label: "The train is arriving soon", correct: true, mastered: "Next stop" },
        { id: "c2", label: "The train is full", correct: false },
        { id: "c3", label: "You should change trains", correct: false },
      ],
    },
    {
      id: "q2",
      context: [
        { who: "A", text: "Sorry, is this seat taken?" },
        { who: "B", text: "No—please." },
        { who: "A", text: "Thanks!" },
      ],
      prompt: "“Please” in this context means…",
      choices: [
        { id: "c1", label: "You may sit down", correct: true, mastered: "Please (inviting)" },
        { id: "c2", label: "Please speak louder", correct: false },
        { id: "c3", label: "Please wait outside", correct: false },
      ],
    },
    {
      id: "q3",
      context: [
        { who: "A", text: "Where should I get off?" },
        { who: "B", text: "Get off at Asok." },
        { who: "A", text: "Got it." },
      ],
      prompt: "“Get off” means…",
      choices: [
        { id: "c1", label: "Leave the train", correct: true, mastered: "Get off" },
        { id: "c2", label: "Get on the train", correct: false },
        { id: "c3", label: "Sit down", correct: false },
      ],
    },
  ],
};

