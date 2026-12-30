export const chatData = {
  heading: "Ask about me",
  lead: "An assistant that knows Deepak's resume, production experience and tech stack.",
  assistantName: "DeepakGPT",
  assistantSubtitle: "Answers from the facts on this page",
  greeting:
    "Hello! Ask me anything about Deepak's frontend and Next.js experience, work at Qloudin, projects, tech stack, or availability.",
  placeholder: "Ask about experience, projects or availability",
  starterChips: [
    "What tech stack do you use?",
    "Tell me about your role at Qloudin.",
    "What full-stack projects have you built?",
    "What is your educational background?",
  ],
  fallbackReply:
    "I only know what is on this page, so I can't answer that one. Try his tech stack, projects or education, or write to him with the contact form below.",
};

const CHAT_RULES = [
  {
    pattern: /stack|tech|tool|skill|language|react|next|css|database/,
    reply:
      "React.js, Next.js and JavaScript (ES6+) on the front end, styled with Tailwind CSS and Bootstrap. Node.js, Express.js, PHP, MongoDB and MySQL on the back end. Git, GitHub and Vercel to ship it.",
  },
  {
    pattern: /qloudin|role|job|work|company|experience/,
    reply:
      "Deepak has been a Web Developer at Qloudin Technologies in Lucknow since June 2024. He builds and maintains production web apps for hospital, educational, institutional and hosting/e-commerce platforms with React.js, Next.js and PHP.",
  },
  {
    pattern: /project|built|portfolio|e-?commerce|task|bhandara/,
    reply:
      "Three to start with: a full-stack e-commerce platform with PayPal and Cloudinary, a task management system with JWT auth, and the BSS Bhandara institutional portal in Next.js.",
  },
  {
    pattern: /educat|degree|study|college|universit|mca|b\.?sc/,
    reply:
      "An M.C.A. from the University of Lucknow (2021 to 2023) and a B.Sc. in Information Technology from Shri Ramswaroop Memorial University (2016 to 2019).",
  },
  {
    pattern: /avail|hire|contact|email|phone|reach|budget|price|cost/,
    reply:
      "Send the details through the contact form below, or email deepaksingh451181@gmail.com. Deepak usually replies within a few hours.",
  },
];

export function getChatReply(question) {
  const normalized = question.toLowerCase();
  const matched = CHAT_RULES.find((rule) => rule.pattern.test(normalized));
  return matched ? matched.reply : chatData.fallbackReply;
}
