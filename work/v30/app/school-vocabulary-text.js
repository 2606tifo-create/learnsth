// Versioned school learning text; raw words remain immutable journal identities.
function createSchoolVocabularyTextRules(){
  const records=[
  [
    "unit-1-6",
    "to be home to sb. / sth.",
    "Heimat für jdn. / etwas sein",
    "Heimat für jemanden / etwas sein"
  ],
  [
    "unit-3-24",
    "to support sb.",
    "jdn. unterstützen",
    "jemanden unterstützen"
  ],
  [
    "unit-3-25",
    "to bother sb.",
    "jdn. beunruhigen, stören",
    "jemanden beunruhigen, stören"
  ],
  [
    "unit-3-39",
    "to have an impact on sth. / sb.",
    "Auswirkungen oder Einfluss auf etwas / jdn. haben",
    "Auswirkungen oder Einfluss auf etwas / jemanden haben"
  ],
  [
    "unit-3-pages-1",
    "to forbid sb. from doing sth.",
    "jdm. etwas verbieten, untersagen",
    "jemandem etwas verbieten, untersagen"
  ],
  [
    "story-1-10",
    "to draw somebody's attention to sb. / sth.",
    "jemandes Aufmerksamkeit auf jdn. oder etwas lenken",
    "jemandes Aufmerksamkeit auf jemanden oder etwas lenken"
  ],
  [
    "unit-4-31",
    "to recognise sb. / sth.",
    "jdn. oder etwas erkennen",
    "jemanden oder etwas erkennen"
  ],
  [
    "unit-4-32",
    "to deal with sb. / sth.",
    "mit jdm. oder etwas umgehen",
    "mit jemandem oder etwas umgehen"
  ],
  [
    "unit-4-pages-3",
    "to chat with sb.",
    "sich mit jdm. unterhalten, mit jdm. plaudern",
    "sich mit jemandem unterhalten, mit jemandem plaudern"
  ],
  [
    "unit-5-5",
    "to meet regularly with sb.",
    "sich regelmäßig mit jdm. treffen",
    "sich regelmäßig mit jemandem treffen"
  ],
  [
    "unit-5-pages-8",
    "to encourage sb. to do sth.",
    "jdn. ermutigen, etwas zu tun",
    "jemanden ermutigen, etwas zu tun"
  ],
  [
    "unit-6-5",
    "to convince sb.",
    "jdn. überzeugen",
    "jemanden überzeugen"
  ],
  [
    "unit-6-26",
    "to harm sb. / sth.",
    "jdn. oder etwas schädigen",
    "jemanden oder etwas schädigen"
  ],
  [
    "unit-7-4",
    "to want sb. (not) to do sth.",
    "wollen, dass jmd. etwas (nicht) tut",
    "wollen, dass jemand etwas (nicht) tut"
  ],
  [
    "unit-7-5",
    "to tell sb. (not) to do sth.",
    "jdm. sagen, dass er etwas (nicht) tun soll",
    "jemandem sagen, dass er etwas (nicht) tun soll"
  ],
  [
    "unit-7-6",
    "to ask sb. (not) to do sth.",
    "jdn. bitten, etwas (nicht) zu tun",
    "jemanden bitten, etwas (nicht) zu tun"
  ],
  [
    "unit-7-8",
    "to be accepted by sb.",
    "von jdm. akzeptiert werden",
    "von jemandem akzeptiert werden"
  ],
  [
    "unit-7-15",
    "to imitate sb.",
    "jdn. nachmachen, kopieren",
    "jemanden nachmachen, kopieren"
  ],
  [
    "unit-7-24",
    "to advise sb. (not) to do sth.",
    "jdm. raten oder empfehlen, etwas (nicht) zu tun",
    "jemandem raten oder empfehlen, etwas (nicht) zu tun"
  ],
  [
    "unit-7-31",
    "to beg sb. (not) to do sth.",
    "jdn. anflehen, etwas (nicht) zu tun",
    "jemanden anflehen, etwas (nicht) zu tun"
  ],
  [
    "unit-8-7",
    "to feel sorry for sb.",
    "Mitgefühl mit jdm. haben",
    "Mitgefühl mit jemandem haben"
  ],
  [
    "unit-9-0",
    "to hug sb.",
    "jdn. umarmen",
    "jemanden umarmen"
  ],
  [
    "unit-9-6",
    "to care about sth. / sb.",
    "sich für etwas oder jdn. interessieren, sich etwas oder jdn. zu Herzen nehmen",
    "sich für etwas oder jemanden interessieren, sich etwas oder jemanden zu Herzen nehmen"
  ],
  [
    "unit-9-7",
    "to admire sb.",
    "jdn. bewundern",
    "jemanden bewundern"
  ],
  [
    "unit-9-13",
    "to be attracted to sb.",
    "sich zu jdm. hingezogen fühlen",
    "sich zu jemandem hingezogen fühlen"
  ],
  [
    "unit-9-18",
    "to come out to sb.",
    "sich jdm. outen",
    "sich jemandem outen"
  ],
  [
    "unit-9-28",
    "to value sth. / sb.",
    "etwas oder jdn. wertschätzen",
    "etwas oder jemanden wertschätzen"
  ],
  [
    "unit-9-31",
    "to care for sb.",
    "sich um jdn. kümmern",
    "sich um jemanden kümmern"
  ],
  [
    "unit-9-pages-4",
    "to represent sb. / sth.",
    "jdn. oder etwas repräsentieren, für jdn. oder etwas stehen",
    "jemanden oder etwas repräsentieren, für jemanden oder etwas stehen"
  ],
  [
    "unit-10-4",
    "to welcome sb.",
    "jdn. begrüßen, willkommen heißen",
    "jemanden begrüßen, willkommen heißen"
  ],
  [
    "unit-10-11",
    "to leave (sth. / sb.) behind",
    "etwas oder jdn. zurücklassen",
    "etwas oder jemanden zurücklassen"
  ],
  [
    "unit-10-16",
    "to exclude sb.",
    "jdn. ausgrenzen, ausschließen",
    "jemanden ausgrenzen, ausschließen"
  ],
  [
    "unit-10-20",
    "to shake hands (with sb.) / to shake sb.'s hand",
    "jdm. die Hand schütteln",
    "jemandem die Hand schütteln"
  ],
  [
    "unit-10-21",
    "to give sb. a hug",
    "jdn. umarmen",
    "jemanden umarmen"
  ],
  [
    "unit-10-22",
    "to pat sb. on the back",
    "jdm. auf die Schulter klopfen",
    "jemandem auf die Schulter klopfen"
  ],
  [
    "unit-10-pages-5",
    "to remind sb. of sth.",
    "jdn. an etwas erinnern",
    "jemanden an etwas erinnern"
  ],
  [
    "unit-11-41",
    "to freak sb. out",
    "jdn. zum Ausflippen bringen",
    "jemanden zum Ausflippen bringen"
  ],
  [
    "unit-12-13",
    "to miss sb. / sth.",
    "jdn. oder etwas vermissen",
    "jemanden oder etwas vermissen"
  ],
  [
    "unit-12-27",
    "to amaze sb.",
    "jdn. erstaunen, verblüffen",
    "jemanden erstaunen, verblüffen"
  ],
  [
    "unit-12-30",
    "to attract sb. / to appeal to sb.",
    "jdn. anziehen",
    "jemanden anziehen"
  ],
  [
    "culture-australia-20",
    "to be taken from sb.",
    "jdm. weggenommen werden",
    "jemandem weggenommen werden"
  ],
  [
    "culture-australia-23",
    "to keep sb.'s memory alive",
    "die Erinnerung an jdn. bewahren",
    "die Erinnerung an jemanden bewahren"
  ],
  [
    "culture-new-zealand-14",
    "to offend sb.",
    "jdn. beleidigen, kränken",
    "jemanden beleidigen, kränken"
  ],
  [
    "culture-new-zealand-16",
    "to compliment sb. on sth.",
    "jdm. ein Kompliment für etwas machen",
    "jemandem ein Kompliment für etwas machen"
  ],
  [
    "culture-new-zealand-18",
    "to connect with sb.",
    "eine Verbindung zu jdm. aufbauen",
    "eine Verbindung zu jemandem aufbauen"
  ],
  [
    "story-3-1",
    "to wink at sb.",
    "jdm. zuzwinkern",
    "jemandem zuzwinkern"
  ]
];
  const byId=new Map(records.map(row=>[row[0],Object.freeze(row)]));
  function german(card){
    const raw=card?.german,record=byId.get(card?.id||card?.cardId);
    return record&&record[1]===(card.english??card.expected)&&record[2]===raw?record[3]:raw;
  }
  return Object.freeze({german});
}
