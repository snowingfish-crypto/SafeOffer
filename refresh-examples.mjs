import {judge} from './judgment.mjs'
import {readFile,writeFile} from 'node:fs/promises'
const list=JSON.parse(await readFile('examples.json','utf8'))
let next=0
async function worker(){
 while(next<list.length){
 const i=next++,r=list[i]
 for(let n=0;n<3;n++){
 try{list[i]=await judge(r,r.original);console.log(r.example,list[i].score);break}
 catch(e){if(n===2)throw e}
 }
 }
}
await Promise.all([worker(),worker(),worker()])
await writeFile('examples.json',JSON.stringify(list,null,2))
