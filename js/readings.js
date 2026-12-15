/*
 * readings.js - what the stars say on scene 5, per sign and topic.
 *
 * Shown on screen once a visitor chooses love, work or friendship. Written to
 * match the traits the reveal scene pins to each sign (ZODIAC_TRAITS in app.js).
 *
 * Five signs also have a recorded reading (assets/sounds/topic_<sign>_<topic>.mp3)
 * that plays alongside. This text was written separately from those recordings,
 * so where wording matters, paste the recording's transcript over the entry here.
 *
 * Each entry: { title, text }. Loaded as a plain script, like data/catalog.js,
 * so it works from file:// too.
 */
window.TOPIC_READINGS = {
  Ari: {
    love: { title: 'A spark that does not wait',
      text: 'You love the way you do everything - first, and with your whole chest. You are drawn to people who can keep up, and you lose interest in games. The stars ask one thing of you here: slow down long enough to be known, not just admired.' },
    work: { title: 'Born to begin',
      text: 'You are at your best at the start of things, when there is no map yet and someone has to move first. Leading comes naturally. Finishing takes more effort, so keep one patient person close - they will carry your fire further than you could alone.' },
    friendship: { title: 'The friend who shows up',
      text: 'When a friend needs someone, you are already on your way. You are honest, loyal and fun to be around, and you defend the people you love without hesitation. Remember to listen as fast as you act.' },
  },
  Tau: {
    love: { title: 'Love that stays',
      text: 'You do not fall quickly, but when you do, you build something meant to last. Small comforts are your love language - a shared meal, a hand held, a promise kept. Trust that your steadiness is a gift, not a lack of romance.' },
    work: { title: 'Slow, sure and unshakable',
      text: 'You are the one who sees a project through. Patience, practical sense and an eye for quality make your work last longer than anyone else\'s. Your challenge is change: when the ground shifts, let yourself shift with it.' },
    friendship: { title: 'A friend for life',
      text: 'Your circle is small and your loyalty is deep. Friends come to you for calm, good food and the kind of advice that keeps their feet on the ground. You are the home they return to.' },
  },
  Gem: {
    love: { title: 'A meeting of minds',
      text: 'For you, love begins in conversation. You need someone who can surprise you, laugh with you and follow your thoughts wherever they wander. Let curiosity lead, but give the heart time to catch up with the head.' },
    work: { title: 'Ideas in every direction',
      text: 'You learn fast, talk well and connect people and ideas that no one else would put together. Variety keeps you sharp. Choose one thread to follow to the end, and your quick mind will turn into real mastery.' },
    friendship: { title: 'Everyone\'s favourite company',
      text: 'You bring the stories, the jokes and the invitation nobody expected. Your friends are many and varied, and you make each one feel interesting. Stay a little longer in the quiet moments too - they matter as much.' },
  },
  Cnc: {
    love: { title: 'A heart like home',
      text: 'You love with your whole being, and you remember everything - the first message, the small kindness, the song that was playing. You need to feel safe before you open up. When you do, your devotion is a shelter for two.' },
    work: { title: 'Care as a strength',
      text: 'You read people well and look after the ones around you, which makes you a natural at building teams that trust each other. Your intuition is often right. Speak up for yourself as clearly as you do for others.' },
    friendship: { title: 'The keeper of memories',
      text: 'You are the friend who checks in, who remembers birthdays and keeps the old photographs. You protect your people fiercely. Let them take care of you sometimes - it is how they show their love back.' },
  },
  Leo: {
    love: { title: 'Love in full light',
      text: 'You love generously and openly, and you want a romance worth telling stories about. You make your partner feel like the most important person in the room. In return you need to be seen - ask for it plainly, and you will receive it.' },
    work: { title: 'Made to lead the stage',
      text: 'Confidence, warmth and a sense of occasion make people want to follow you. You shine when your work is visible and your creativity is trusted. Share the spotlight freely, and your team will light up around you.' },
    friendship: { title: 'The warmest heart in the room',
      text: 'You are loyal, playful and the first to celebrate a friend\'s success. People gather around your warmth. Your friends know that you will always stand up for them - and that the party is better when you arrive.' },
  },
  Vir: {
    love: { title: 'Love in the details',
      text: 'You show love by noticing - the coffee made just right, the problem quietly solved before it was mentioned. You take your time to trust. Let your partner see the soft side behind the careful one; it is worth showing.' },
    work: { title: 'The mind that sees ahead',
      text: 'Precise, thoughtful and always prepared, you are the reason things work. You spot what others miss and improve everything you touch. Remember that good enough is sometimes exactly enough, and rest is part of the work.' },
    friendship: { title: 'A friend who truly helps',
      text: 'When something goes wrong, your friends call you first. You give practical help, honest advice and steady support. Be as gentle with yourself as you are attentive to the people you love.' },
  },
  Lib: {
    love: { title: 'In search of harmony',
      text: 'You are a romantic at heart, drawn to beauty, kindness and balance. You make love feel graceful and fair. The stars remind you not to keep the peace at the cost of your own voice - honest words make harmony real.' },
    work: { title: 'The natural diplomat',
      text: 'You bring people together, see every side of a question and find the solution that feels fair to all. Your sense of style lifts everything you make. When a choice must be made, trust your first instinct and decide.' },
    friendship: { title: 'The friend who brings peace',
      text: 'Charming and easy to be around, you are the one who smooths over arguments and makes everyone feel included. Your friends treasure your fairness. Let them see your own needs as clearly as you see theirs.' },
  },
  Sco: {
    love: { title: 'All or nothing',
      text: 'You do not love halfway. Your passion runs deep and your loyalty runs deeper, and you can sense what others leave unsaid. Trust is everything to you. Once it is earned, you offer a bond few people ever know.' },
    work: { title: 'Focus that does not break',
      text: 'Determined, perceptive and fearless with hard problems, you dig until you reach the truth. You work well in depth and in private. Let others into your plans a little sooner - allies make your intensity unstoppable.' },
    friendship: { title: 'Loyal to the end',
      text: 'Your friendships are few and profound. You keep every secret and defend your people without question. Those who know you well understand that behind your mystery is one of the most faithful hearts in the zodiac.' },
  },
  Sgr: {
    love: { title: 'Love as an adventure',
      text: 'You want a partner who is also a travel companion - in places, in ideas and in laughter. Freedom matters to you, and so does honesty. The right person will not hold you back; they will pack a bag and come along.' },
    work: { title: 'Aim for the horizon',
      text: 'Optimistic and big-thinking, you thrive where there is room to explore and learn. You inspire people with your vision. Your arrow flies furthest when you also take care of the small steps between here and there.' },
    friendship: { title: 'The friend with stories',
      text: 'Fun, generous and refreshingly honest, you make every gathering an adventure. Your friends come from everywhere. Remember that your honesty is a gift - offer it with a little gentleness, and it will always land well.' },
  },
  Cap: {
    love: { title: 'Love built to last',
      text: 'You take love seriously, and you show it through commitment and quiet acts of devotion. You may seem reserved at first, but beneath it is deep warmth and a dry sense of humour. Let yourself be playful - it is safe to.' },
    work: { title: 'The climb to the summit',
      text: 'Ambitious, disciplined and patient, you set long goals and reach them step by step. People trust you with responsibility because you deliver. Celebrate each peak before you look to the next one.' },
    friendship: { title: 'The rock your friends lean on',
      text: 'You are dependable in every season. Your friends know that your word is solid and your advice is wise. Make time for fun as well as duty - your laughter is one of your best-kept treasures.' },
  },
  Aqr: {
    love: { title: 'A love that is also a friendship',
      text: 'You need a partner who is first a friend - someone who respects your independence and shares your ideas about the world. You love in your own original way. Let the heart speak as freely as the mind.' },
    work: { title: 'Ahead of your time',
      text: 'Inventive and independent, you see possibilities others have not imagined yet. You do your best work where new ideas are welcome and rules can be questioned. Bring people along with you, and your vision becomes real.' },
    friendship: { title: 'Friend to everyone',
      text: 'You are open-minded, loyal to your causes and accepting of every kind of person. Your circle is wide and wonderfully unusual. Sometimes you seem a little apart - let your closest friends come nearer.' },
  },
  Psc: {
    love: { title: 'A dreamer\'s devotion',
      text: 'You love with empathy and imagination, sensing what your partner feels before they say it. Romance, music and tenderness move you deeply. Keep one foot on the ground, and choose someone who treasures your gentle heart.' },
    work: { title: 'Creativity without limits',
      text: 'Intuitive and imaginative, you shine in work that lets you create, heal or help. You understand people in a way that cannot be taught. Give your dreams a little structure, and they will become something the world can hold.' },
    friendship: { title: 'The one who understands',
      text: 'Kind, compassionate and endlessly supportive, you are the friend who listens without judging. People feel lighter around you. Protect your own energy too - even the ocean needs a calm tide.' },
  },
};
