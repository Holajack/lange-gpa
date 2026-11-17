import type { LangCode } from "@/lib/types";

/**
 * Words for the /koshka landing page, in the two languages its visitors read.
 *
 *   ru — for Russian speakers; the lesson it starts is English
 *   en — for English speakers; the lesson it starts is Russian
 *
 * WORDING RULES (the owner's, 2026-11-17) — keep them when editing:
 *   • The claim is: people start speaking in the first month by saying
 *     certain words. Never promise that someone "will speak the language".
 *   • Say only what the app does today: the first lesson is 30 minutes with
 *     about twelve picture cards, it is free, and it needs an account.
 *   • No cat or mouse artwork until the owner supplies the files. The series
 *     is named in text only.
 */

export type Hl = "ru" | "en";

export interface KoshkaCopy {
  /** the language the first lesson teaches */
  learn: LangCode;
  /** this page and the other-language page */
  path: string;
  otherPath: string;
  otherLabel: string;
  otherAria: string;
  themeAria: string;
  metaTitle: string;
  metaDescription: string;

  eyebrow: string;
  /** headline: plain first line, highlighted second line */
  h1a: string;
  h1b: string;
  lead: string;

  tasteTitle: string;
  tasteMeet: string;
  tasteAsk: string;
  tasteWrong: string;
  tasteDone: string;
  tasteAgain: string;
  tasteCard: string;

  go: string;
  goNote: string;
  /** shown only inside TikTok's, Instagram's or Facebook's own browser */
  inAppNote: string;

  expectTitle: string;
  steps: { when: string; what: string }[];
  plain: string;

  howTitle: string;
  facts: { title: string; body: string }[];

  priceTitle: string;
  priceLead: string;
  priceBody: string;

  lastTitle: string;
  otherLang: string;

  age: string;
  privacy: string;
  terms: string;
  legalNote: string;
  contact: string;
}

export const COPY: Record<Hl, KoshkaCopy> = {
  ru: {
    learn: "en",
    path: "/koshka",
    otherPath: "/koshka/en",
    otherLabel: "EN",
    otherAria: "Read this page in English",
    themeAria: "Светлая или тёмная тема",
    metaTitle: "Английский без перевода",
    metaDescription:
      "Nuri учит английскому по картинкам и на слух, без перевода. Первый урок занимает 30 минут и ничего не стоит.",

    eyebrow: "Для зрителей «Кошки и Мышки»",
    h1a: "Английский",
    h1b: "без перевода",
    lead: "Ты слышишь слово, видишь картинку и показываешь на неё. Перевода и правил нет: сначала учишься понимать на слух.",

    tasteTitle: "Попробуй здесь",
    tasteMeet: "Нажми на каждую картинку и послушай слово.",
    tasteAsk: "Теперь слушай и показывай.",
    tasteWrong: "Не эта. Послушай ещё раз.",
    tasteDone: "Три слова на слух и ни одного перевода. В первом уроке таких картинок около двенадцати.",
    tasteAgain: "Ещё раз",
    tasteCard: "Картинка",

    go: "Начать первый урок",
    goNote: "Бесплатно, карта не нужна. Понадобится аккаунт: почта или Google.",
    inAppNote: "В браузере TikTok и Instagram вход через Google может не открыться. Тогда выбери почту.",

    expectTitle: "Честно о сроках",
    steps: [
      {
        when: "Первый урок",
        what: "30 минут и около двенадцати картинок. Говорить не нужно: слушаешь и показываешь.",
      },
      {
        when: "Первый месяц",
        what: "Начинаешь говорить: произносишь отдельные слова, которые уже узнаёшь на слух.",
      },
      {
        when: "Дальше",
        what: "Слов становится больше, из них складываются фразы. На это уходят месяцы занятий, а не недели.",
      },
    ],
    plain:
      "Мы не обещаем, что через месяц ты заговоришь по-английски. В первый месяц появляются первые слова, а язык растёт дольше.",

    howTitle: "Как устроен Nuri",
    facts: [
      { title: "Без перевода", body: "Что значит слово, показывает картинка, а не русская подпись." },
      {
        title: "Сначала слушать",
        body: "Говорить никто не заставляет. Сначала понимаешь на слух, потом начинаешь говорить.",
      },
      { title: "В телефоне", body: "Открывается в браузере. Устанавливать ничего не нужно." },
    ],

    priceTitle: "Сколько это стоит",
    priceLead: "Сейчас нисколько.",
    priceBody: "В Nuri пока нет ничего платного, и карту нигде не спросят.",

    lastTitle: "Первый урок занимает 30 минут",
    otherLang: "Нужен не английский? Выбери другой язык",

    age: "Nuri можно пользоваться с 13 лет.",
    privacy: "Конфиденциальность",
    terms: "Условия",
    legalNote: "Документы на английском.",
    contact: "Вопросы:",
  },

  en: {
    learn: "ru",
    path: "/koshka/en",
    otherPath: "/koshka",
    otherLabel: "RU",
    otherAria: "Читать эту страницу по-русски",
    themeAria: "Light or dark theme",
    metaTitle: "Russian without translation",
    metaDescription:
      "Nuri teaches Russian through pictures and listening, with no translation. The first lesson takes 30 minutes and costs nothing.",

    eyebrow: "For Koshka & Myshka viewers",
    h1a: "Russian,",
    h1b: "no translation",
    lead: "You hear a word, see a picture, and point to it. There is no translation and no grammar: you learn to understand by ear first.",

    tasteTitle: "Try it here",
    tasteMeet: "Tap each picture and listen to the word.",
    tasteAsk: "Now listen and point.",
    tasteWrong: "Not that one. Listen again.",
    tasteDone: "Three Russian words by ear and not one translation. Your first lesson has about twelve pictures like these.",
    tasteAgain: "Again",
    tasteCard: "Picture",

    go: "Start the first lesson",
    goNote: "Free, and no card needed. You will need an account: email or Google.",
    inAppNote: "Inside TikTok or Instagram, Google sign-in may not open. If so, choose email.",

    expectTitle: "What to expect, honestly",
    steps: [
      {
        when: "First lesson",
        what: "30 minutes and about twelve pictures. You don't have to speak: you listen and point.",
      },
      {
        when: "First month",
        what: "You start speaking: you say single words you already recognise by ear.",
      },
      {
        when: "After that",
        what: "More words, and then phrases made from them. That takes months of practice, not weeks.",
      },
    ],
    plain:
      "We don't promise you will speak Russian in a month. Your first words come in the first month, and the language takes longer to grow.",

    howTitle: "How Nuri works",
    facts: [
      { title: "No translation", body: "The picture tells you what a word means, not an English caption." },
      {
        title: "Listening first",
        body: "Nobody makes you speak. You understand by ear first, then start saying words yourself.",
      },
      { title: "On your phone", body: "It opens in the browser. There is nothing to install." },
    ],

    priceTitle: "What it costs",
    priceLead: "Right now, nothing.",
    priceBody: "Nuri has nothing paid yet, and nobody will ask for a card.",

    lastTitle: "The first lesson takes 30 minutes",
    otherLang: "Not Russian? Pick another language",

    age: "Nuri is for ages 13 and up.",
    privacy: "Privacy",
    terms: "Terms",
    legalNote: "",
    contact: "Questions:",
  },
};
