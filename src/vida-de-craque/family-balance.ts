/** Escala e prazos fictícios, em temporadas e frações do caixa/salário em reais. */
export const FAMILY_BALANCE={
 firstAdultAge:18,
 romance:{earlyThrough:23,middleThrough:32,casualGap:1},
 minimumAge:{dating:18,engagement:19,wedding:20,planning:21,birth:21},
 minimumRelation:{engagement:57,wedding:60,planning:58,repair:62,crisis:43},
 stageGap:1, datingSeasons:[2,3], secondChildGap:3, maxPlannedChildren:2, birthGap:1, legacyDelay:1, maxChildren:9, schoolAge:5, mansionFame:50,
 eligibleHouseCashMonths:{propria:8,mansao:24},
 divorce:{cashShare:.1,propertyShare:.24,investmentShare:.18,minimumMonths:.12},
 abroad:{partner:-5,parents:-3},
 missedTime:{partyDelta:2,relationshipDelta:-6,maxRelationshipDrop:18,scandalDelta:2,crisisPartyDelta:4,minFamily:55},
 housing:{propria:1.42,mansao:2.3},
} as const
