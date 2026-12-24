// Every word in the game lives here, so it is easy to make it even more yours.

export const HER_NAME = 'Nahla'

export const LEVELS = ['The Garden of Love', 'How Well Do You Know Our Love?', '10 Reasons Why I Love You', 'A Love Letter', 'The Big Surprise']

export const INTRO = {
  teaser: 'Someone has a very special message for you...',
  greeting: 'To my beautiful Nahla ❤️',
  lines: [
    'If I could choose one person to make a thousand memories with, I would choose you, again and again.',
    'You are my favorite thought, my sweetest smile, and the most beautiful chapter of my life.',
    'Welcome to our little world of love. 🌹',
  ],
  button: 'Discover our love story ❤️',
}

// `effect` is what the rose does when it opens. Each one acts out its message.
export const ROSES = [
  { variety: 'scarlet', effect: 'sunrise', message: 'Your smile is my favorite sunrise.' },
  { variety: 'blush', effect: 'sparkle', message: 'You make ordinary moments extraordinary.' },
  { variety: 'crimson', effect: 'ripple', message: 'My favorite place is wherever you are.' },
  { variety: 'pink', effect: 'petals', message: 'You are the most beautiful part of my life.' },
  { variety: 'cream', effect: 'twoHearts', message: 'Every love story is beautiful, but ours is my favorite.' },
  { variety: 'burgundy', effect: 'wish', message: 'If I had one wish, it would be to see you smile every day.' },
  { variety: 'peach', effect: 'joy', message: 'You are my happiness in human form.' },
  { variety: 'rosewood', effect: 'fireflies', message: 'I fall in love with you in the smallest moments.' },
  { variety: 'pink', effect: 'clock', message: 'You are my today and all my tomorrows.' },
  { variety: 'scarlet', effect: 'heartbeat', message: 'My heart recognizes you as home.' },
  { variety: 'blush', effect: 'orbit', message: "I don't need a perfect world, I just need you in mine." },
  { variety: 'crimson', effect: 'rain', message: 'Nahla, you are my favorite person.' },
]

export const ANSWERS = [
  { id: 'nahla', label: 'Me, obviously' },
  { id: 'person', label: 'You, my love' },
  { id: 'both', label: 'Both of us' },
]

export const QUIZ = [
  {
    question: 'Who is more romantic?',
    reactions: {
      nahla: 'Correct. You walk into a room and it turns into a love song.',
      person: 'I did grow you an entire garden, so... thank you for noticing.',
      both: 'Two hopeless romantics. Poor everyone around us.',
    },
  },
  {
    question: 'Who says "I love you" more often?',
    reactions: {
      nahla: "And I will never get tired of hearing it. Say it again?",
      person: 'Guilty. I love you. See? It slipped out again.',
      both: "Then let's never settle the score.",
    },
  },
  {
    question: 'Who misses the other person first?',
    reactions: {
      nahla: 'Come here. Consider this screen a very long hug.',
      person: 'True. I usually start about four seconds after goodbye.',
      both: 'Same second, same ache, same smile when we meet again.',
    },
  },
  {
    question: 'Who is more likely to smile while reading a message?',
    reactions: {
      nahla: 'I hope you are doing it right now. It looks perfect on you.',
      person: 'One notification with your name and I am useless for an hour.',
      both: 'Two people grinning at their phones. We are adorable.',
    },
  },
  {
    question: 'Who loves the other person more?',
    // The first time she claims this one, the game playfully objects.
    objection: 'Nice try, Nahla. Would you like to think about that again?',
    reactions: {
      nahla: "Fine, I will let you win this one. But only because I love you more.",
      person: 'Finally, the right answer. I knew you were brilliant.',
      both: 'An infinite tie. My favorite kind of score.',
    },
  },
]

export const QUIZ_RESULT = {
  title: 'Final score: hopelessly in love',
  text: 'There were no wrong answers. Every single one of them ended with you and me.',
}

export const REASONS = [
  ['Your beautiful smile.', 'It undoes me every single time.'],
  ['Your personality.', 'There is nobody else like you.'],
  ['The way you make me happy.', 'You do it without even trying.'],
  ['Your beautiful heart.', 'Softer and stronger than you know.'],
  ['Your voice.', 'My favorite sound in any room.'],
  ['The way you make me feel special.', 'Like the luckiest person alive.'],
  ['Your kindness.', 'You leave people warmer than you found them.'],
  ['The happiness you bring into my life.', 'Everything is brighter with you in it.'],
  ['The little things you do.', 'I notice them. All of them.'],
  ['Simply because you are Nahla.', 'That was always reason enough.'],
]

export const LETTER = {
  greeting: 'My dearest Nahla,',
  paragraphs: [
    "Sometimes I wonder how one person can bring so much happiness into another person's life.",
    'Then I think about you.',
    'Thank you for being you. Thank you for every smile, every beautiful moment, and every memory.',
    'I may not always find the perfect words to describe what I feel, but one thing is certain: you are incredibly special to me.',
    'I want to keep creating memories with you, laughing with you, supporting you, and loving you.',
    'You deserve all the beautiful things this world can offer.',
  ],
  closing: 'With all my love,',
  signature: 'Your person ❤️',
}

export const FINALE = {
  name: 'NAHLA',
  line: 'Among billions of people, my heart found its favorite person.',
  question: 'Will you continue making beautiful memories with me?',
  answers: [
    {
      id: 'forever',
      label: 'FOREVER YES ❤️',
      title: 'Forever it is',
      text: 'Then here is my promise: I will keep choosing you, on the easy days and the hard ones, for every chapter we have left to write. I love you, Nahla.',
    },
    {
      id: 'love',
      label: 'I LOVE YOU TOO 🌹',
      title: 'And I love you, endlessly',
      text: 'Every rose in this garden was only ever trying to say one thing. I love you, Nahla. Today, tomorrow, and all the days after that.',
    },
  ],
}
