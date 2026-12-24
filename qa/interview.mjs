import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1440,height:960}})
const click=t=>p.getByText(t,{exact:true}).first().click()
const nav=t=>p.getByTitle(t,{exact:true}).click()
const errs=[]
p.on('pageerror',e=>errs.push(e.message))
p.setDefaultTimeout(12000)
await p.goto('http://localhost:5173/')
await p.getByRole('button',{name:'Gujarat',exact:true}).click()
await p.getByText('Vadodara fabrication plant',{exact:true}).waitFor()
assert.equal(await p.locator('dialog tbody tr').count(),9)
await click('Six-month readiness history')
await p.screenshot({path:'qa/gujarat.png',timeout:30000})
await p.keyboard.press('Escape')
await nav('AI Assistant')
await click('What needs review in Gujarat?')
await p.getByText(/Casting receipts matched/).waitFor()
await nav('Reports')
for (const [name,n] of [['Purchase register',41],['Monthly readiness history',72],['Audit evidence package',33]]){
 await click(name)
 const [dl]=await Promise.all([p.waitForEvent('download'),click('Download JSON')])
 const rows=JSON.parse(await readFile(await dl.path(),'utf8'))
 console.log(name,rows.length)
 assert.equal(rows.length,n)
}
console.log('Gujarat and reports passed',errs)
assert.deepEqual(errs,[])
}finally{await b.close()}

