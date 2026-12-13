import {readFile,writeFile} from 'node:fs/promises'
import {analyze} from './analyze.mjs'
import {checkSender} from './sender.mjs'
const inputs=(await readFile('Detector Test.md','utf8')).split(/^## Offer [A-L].*$/m).slice(1).map(x=>x.trim())
const list=inputs.map((_,i)=>i)
const output=[]
async function worker(){
 while(list.length){
  const i=list.shift(),original=inputs[i]
  for(let n=0;n<3;n++){
   try{
    output[i]={...await analyze(original,checkSender(original)),original,example:String.fromCharCode(65+i),time:new Date().toISOString().slice(0,10),company:{status:'模拟机构，未查询企业登记'}}
    console.log(i,output[i].score)
    break
   }catch{console.warn('retry',i)}
  }
 }
}
await Promise.all([worker(),worker(),worker()])
if(output.filter(Boolean).length!==12)throw Error('Incomplete')
await writeFile('examples.json',JSON.stringify(output,null,2))
