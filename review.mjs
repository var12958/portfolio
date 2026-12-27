import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1080,height:640},reducedMotion:'reduce'})
p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.text().slice(0,300))})
p.on('pageerror',console.log)
await p.goto('http://localhost:5173')
await p.waitForTimeout(2500)
for(const i of [2,3,0,1,4,2]){
await p.locator('.locations button').nth(i).click()
await p.waitForTimeout(650)
console.log(i,await p.locator('canvas').getAttribute('data-calls'))
await p.screenshot({path:'docs/pass'+i+'.jpg'})}
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(900);await p.screenshot({path:'docs/mobile.jpg'})
await b.close()
