/** Pesos simulados. Custos são frações de um mês de salário. */
export const LIFE_BALANCE={
 reserveSalary:2500, maxHistory:72, maxEventHistory:96, maxTrainingPerSeason:3,
 starting:{mental:68,morale:62,condition:76,form:58,discipline:65,friendships:56,family:70,image:45,adaptation:76,coach:50,training:50,fans:50,fame:0},
 traitGate:3, formCarry:.55, relationshipCarry:.9,
 performance:{moral:.021,mental:.014,condition:.017,discipline:.014,adaptation:.010,max:1.1},
 trust:{mental:.07,discipline:.14,condition:.06,max:11},
 injury:{mental:.005,discipline:.007,condition:.009,max:1.9,min:.65},
 offers:{discipline:.08,adaptation:.035,agent:.065,debtorLeverage:3,max:9}, transfer:{adapt:19,mental:7,family:7,localAdapt:5,fame:2},
 training:{
  fisico:{cost:0,effects:{training:6,condition:-5,discipline:3}},
  tecnico:{cost:0,effects:{training:5,form:3,friendships:-3}},
  tatico:{cost:0,effects:{training:4,coach:4,condition:-3}},
  mental:{cost:0,effects:{mental:6,morale:4,training:-2}},
  descanso:{cost:0,effects:{condition:10,mental:3,training:-4,form:-2}},
  extra:{cost:.035,effects:{training:9,condition:-8,family:-4,coach:4}},
  fisioterapia:{cost:.06,effects:{condition:11,mental:3,training:-4}},
  nutricionista:{cost:.045,effects:{condition:7,discipline:4,friendships:-2}},
  psicologo:{cost:.04,effects:{mental:10,morale:5,training:-2}},
 },
} as const
