/**
 * Valores ajustáveis do Vida de Craque. As finanças são armazenadas em reais;
 * o câmbio abaixo é fixo para a simulação, não cotação de mercado.
 * Alterar estes parâmetros não reescreve temporadas e contratos já gravados.
 */
export const CAREER_BALANCE={
 evolution:{
 curve:{youthUntil:23,peakUntil:29,declineFrom:31,youthMin:2,youthMax:5,peakMax:1,peakGain:.59,peakDrop:.31,declineMin:1,declineMax:3,latePhysicalLoss:5},
 potential:{minimum:72,maximum:94,developUntil:26,baseSpread:6,gainThreshold:60,lossThreshold:37,carry:.72,carryLimit:1.65},
 production:{baselineOverall:55,baseGoalFactor:.54,goalSlope:.012,maximumGoalFactor:1.03,baseAssistFactor:.74,assistSlope:.007,maximumAssistFactor:1.05},
 state:{form:58,morale:62,condition:76,training:50,seasonCarry:.32},
 injury:{seasonBase:.035,choiceBase:.004,choiceRisk:.47,olderRiskPerYear:.085,lowConditionRisk:1.6,maxRisk:.34,gamesPerWeek:1.35,
  forecastBase:.055,forecastAge:.0038,forecastCondition:.0019,forecastStarter:.014,forecastMax:.19,forecastGrave:.57,
  maximumGames:24,maximumPenalty:12,
  severity:{leve:{muscular:[2,2],ankle:[3,3],knee:[4,3]},moderada:{muscular:[5,4],ankle:[8,5],knee:[11,6]},grave:{muscular:[12,7],ankle:[14,8],knee:[17,9]}},
  conservative:{baseRisk:.28,olderAdd:.08,lowFitnessAdd:.10,trainerReduction:.035,extraGames:5,extraPenalty:2},
  surgery:{extraGames:3,extraPenalty:1},
  muscular:{label:'Lesão muscular',games:4,overall:3,diagnosis:'Você sentiu a posterior da coxa numa arrancada.'},
  ankle:{label:'Lesão no tornozelo',games:7,overall:5,diagnosis:'Você virou o tornozelo ao disputar a bola.'},
  knee:{label:'Lesão no joelho',games:12,overall:7,diagnosis:'Você torceu o joelho ao mudar de direção.'},
 },
},
 market:{
 tiers:{
  1:{label:'Pequeno',overall:50,minutes:0},2:{label:'Pequeno',overall:53,minutes:0},
  3:{label:'Médio',overall:62,minutes:470},4:{label:'Grande',overall:73,minutes:850},
  5:{label:'Elite',overall:79,minutes:1_180},6:{label:'Elite mundial',overall:85,minutes:1_450},
 },
 scouting:{
  lowTrust:35,abroadFloor:61,abroadYouthFloor:57,abroadMinMinutes:420,youngPotential:77,
  youthSlack:2,youngUntil:22,seniorMinutes:1_900,potentialMaxBonus:3.5,
  dismissSlots:2,regularUpwardSlots:1,
 },
 contracts:{minimumClause:150_000, maximumClause:1_000_000_000, agencyPremium:1.13, seniorAge:19, veteranAge:32},
 trust:{
  starter:[60,79],rotation:[43,62],reserve:[34,49],
  sameClubGain:5, foreignAdjustment:3,
 },
 valuation:{
  floor:25_000,ceiling:420_000_000,reference:175_000,overallSlope:1.112,
  portugalStarterOverall:72,portugalStarterMinutes:1_500,portugalStarterFloor:12_000_000,
 },
 lifestyle:{houseMinSalary:25_000,houseMonths:20,carMonths:7,usedCarMonths:2.25,entryCashShare:.63},
 wages:{
  brazilB:{juniorScale:1.4,regularScale:5.5,monthlyFloor:5500,monthlyCeiling:135000,feeCeiling:27000000},
  brazilA:{juniorScale:1.7,regularScale:9.2,monthlyFloor:13000,monthlyCeiling:480000,feeCeiling:205000000},
  saudita:{juniorScale:1.2,regularScale:7.1,monthlyFloor:40000,monthlyCeiling:1350000,feeCeiling:470000000},
  catar:{juniorScale:1.2,regularScale:5.8,monthlyFloor:33000,monthlyCeiling:720000,feeCeiling:210000000},
  emirados:{juniorScale:1.2,regularScale:5.4,monthlyFloor:28000,monthlyCeiling:650000,feeCeiling:185000000},
  mlsDP:{juniorScale:1.2,regularScale:10.6,monthlyFloor:305000,monthlyCeiling:1750000,feeCeiling:175000000},
  mls:{juniorScale:1.2,regularScale:4.6,monthlyFloor:38000,monthlyCeiling:288000,feeCeiling:93000000},
  asia:{juniorScale:1.2,regularScale:4.1,monthlyFloor:23500,monthlyCeiling:355000,feeCeiling:116000000},
  england:{juniorScale:2,regularScale:16,monthlyFloor:90000,monthlyCeiling:2900000,feeCeiling:910000000},
  netherlands:{juniorScale:2,regularScale:7.8,monthlyFloor:33000,monthlyCeiling:680000,feeCeiling:290000000},
  portugal:{juniorScale:1.6,regularScale:7,monthlyFloor:26000,monthlyCeiling:700000,feeCeiling:320000000},
  argentina:{juniorScale:1.5,regularScale:5,monthlyFloor:11000,monthlyCeiling:185000,feeCeiling:89000000},
  europe:{juniorScale:1.25,regularScale:7.6,monthlyFloor:26000,monthlyCeiling:1700000,feeCeiling:900000000},
  europeEliteScale:10.2,
 },
 exposure:{
  maxEarnedPerSeason:9,maxRaw:150,minimumWorldStar:82,
  productionWeight:.32, contributionCap:4, trophyWeight:1.1,trophyCap:2.3,
 },
},
 competition:{
 league:{ relegationPlaces:4, attempts:9, minRounds:2,maxRounds:40,
  nominalScore:[.18,.31,.29,.14,.06,.02],tierEdge:.084,bigClubEdge:.045,
  championEdge:.30,relegatedEdge:-.28, protectedEdge:.07, athleteEdge:.16, athleteMaxEdge:.09, athleteAssistWeight:.65 },
 selection:{
  minAge:19,minMatches:12,minMinutes:820,minRating:6.3,fallbackOverall:68,
  minima:{Brasil:73,Argentina:73,França:75,Inglaterra:75,Espanha:74,Portugal:73,
   Alemanha:73,Itália:72,'Países Baixos':71,Canadá:66,'Estados Unidos':68,
   Japão:67,'Coreia do Sul':67,'Arábia Saudita':65,Catar:63,'Emirados Árabes Unidos':64},
  fameWindow:150, upperProbability:.94, worldCycle:4,worldPhase:1,
  continentalCycle:{europe:4,south:4,asia:4,north:2},continentalPhase:{europe:3,south:3,asia:2,north:0}
 }
},
 contracts:{
 salaryMax:10_000_000, bonusMax:10_000_000, releaseMax:1_000_000_000,
 minBump:100, round:100, minSeasons:1, maxSeasons:4,
 releaseSalaryMonths:18, releaseFeeRatio:1.5, protectedClauseBump:.12,
 familyLeverage:.75, independentLeverage:1, maxProfileBoost:1.35,
 salaryBump:.075, bonusCut:.2, bonusMonths:.45, shorterBonusCut:.28, cheaperClause:.18,
 loanPurchaseRatio:1.15, loanPurchaseWageMonths:16, loanWagePremium:.08,
 loanEligibleTrust:42, loanEligibleMinutesShare:.32, loanPurchaseTerm:2,
},
 chronology:{
 officialContractAge:18,
 legacySeniorAge:19,
 regularSeasons:17,
},
 exchange:{
 BRL:1, GBP:7, EUR:6, USD:5.25, CAD:3.8, ARS:.0037,
 SAR:1.4, QAR:1.44, AED:1.43, JPY:.035, KRW:.0036,
},
} as const
