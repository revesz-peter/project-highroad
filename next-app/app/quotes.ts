// Every line is quoted word for word from a translation in the public domain:
// Marcus Aurelius by George Long, Epictetus by Elizabeth Carter, Seneca by
// Richard M. Gummere. Never add text from a modern translation. The order
// decides which day gets which quote.
const marcus = (book: number, text: string) => ({
  author: "Marcus Aurelius",
  source: "Meditations, book " + book,
  text,
})
const epictetus = (chapter: number, text: string) => ({
  author: "Epictetus",
  source: "Enchiridion, " + chapter,
  text,
})
const seneca = (letter: number, text: string) => ({
  author: "Seneca",
  source: "Letters to Lucilius, " + letter,
  text,
})
export type Quote = ReturnType<typeof marcus>

export const quotes: Quote[] = [
  marcus(
    2,
    "Give thyself time to learn something new and good, and cease to be whirled around."
  ),
  seneca(
    1,
    "Lay hold of to-day’s task, and you will not need to depend so much upon to-morrow’s."
  ),
  epictetus(
    5,
    "Men are disturbed, not by things, but by the principles and notions which they form concerning things."
  ),
  marcus(
    12,
    "Practise thyself even in the things which thou despairest of accomplishing."
  ),
  seneca(
    18,
    "If you would not have a man flinch when the crisis comes, train him before it comes."
  ),
  epictetus(14, "Exercise, therefore, what is in your control."),
  marcus(
    7,
    "Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig."
  ),
  seneca(20, "Prove your words by your deeds."),
  epictetus(
    8,
    "Don’t demand that things happen as you wish, but wish that they happen as they do happen, and you will go on well."
  ),
  marcus(
    4,
    "Let no act be done without a purpose, nor otherwise than according to the perfect principles of art."
  ),
  seneca(76, "As long as you live, keep learning how to live."),
  epictetus(
    10,
    "If you are in pain, you will find fortitude. If you hear unpleasant language, you will find patience."
  ),
  marcus(
    4,
    "Occupy thyself with few things, says the philosopher, if thou wouldst be tranquil."
  ),
  seneca(1, "Nothing, Lucilius, is ours, except time."),
  epictetus(
    50,
    "Let whatever appears to be the best be to you an inviolable law."
  ),
  marcus(
    7,
    "Be not ashamed to be helped; for it is thy business to do thy duty like a soldier in the assault on a town."
  ),
  seneca(
    23,
    "Above all, my dear Lucilius, make this your business: learn how to feel joy."
  ),
  epictetus(
    46,
    "Never call yourself a philosopher, nor talk a great deal among the unlearned about theorems, but act conformably to them."
  ),
  marcus(4, "The universe is transformation: life is opinion."),
  seneca(80, "All that goes to make you a good man lies within yourself."),
  epictetus(
    10,
    "With every accident, ask yourself what abilities you have for making a proper use of it."
  ),
  marcus(
    8,
    "Nothing will stand in the way of thy acting justly and soberly and considerately."
  ),
  seneca(101, "The point is, not how long you live, but how nobly you live."),
  marcus(9, "Loss is nothing else than change."),
  seneca(96, "And yet life, Lucilius, is really a battle."),
  epictetus(
    48,
    "The condition and characteristic of a philosopher is, that he expects all hurt and benefit from himself."
  ),
  marcus(
    7,
    "Love that only which happens to thee and is spun with the thread of thy destiny."
  ),
  seneca(107, "We must see to it that nothing shall come upon us unforeseen."),
  marcus(
    2,
    "Since it is possible that thou mayest depart from life this very moment, regulate every act and thought accordingly."
  ),
  seneca(7, "Withdraw into yourself, as far as you can."),
  marcus(12, "Cast away opinion: thou art saved."),
]

// One quote for each date, the same on every device. It returns after 31 days.
export function quoteOf(date: string) {
  const day = Math.round(Date.parse(date + "T00:00:00Z") / 86400000)
  return quotes[day % quotes.length]
}
