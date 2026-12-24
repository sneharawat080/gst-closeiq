import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage()
 await p.goto('http://localhost:5173')
 for(const width of [1440,390,1280,768]){
 await p.setViewportSize({width,height:width===390?844:900})
 await p.getByText('Start Guided Demo').click()
 const button=p.getByText('Begin as Ananya')
 await button.waitFor()
 await p.evaluate(()=>document.fonts.ready)
 const rect=await p.locator('dialog').boundingBox()
 console.log(width,rect)
 assert.ok(rect.y>=0&&rect.y+rect.height<=900)
 await p.screenshot({path:'qa/welcome-'+width+'.png'})
 await button.click()
 await p.getByText('Find what’s holding up filing').waitFor()
 await p.getByText('Exit',{exact:true}).click()
 }
}finally{await b.close()}
