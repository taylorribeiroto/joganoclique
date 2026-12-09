export function readCareerChallenge(search:string):number|undefined {
 const value=new URLSearchParams(search).get('desafio')
 return value!==null&&/^(?:[5-9][0-9])$/.test(value)?Number(value):undefined
}
