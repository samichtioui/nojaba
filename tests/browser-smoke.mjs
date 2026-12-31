import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const context=await browser.newContext({viewport:{width:1366,height:900},acceptDownloads:true});
const errors=[];
const page=await context.newPage();
page.on('pageerror',e=>errors.push(e.message));
const base=process.env.MATH_ATLAS_URL||'http://127.0.0.1:8787';
try{
  await page.goto(base);
  await page.getByRole('heading',{name:'Mission : atlas des nombres'}).waitFor();
  await page.getByRole('link',{name:'Commencer à explorer'}).click();
  await page.locator('#answer').fill('bad');await page.getByRole('button',{name:'Vérifier'}).click();await page.getByText('Écris un nombre valide.').waitFor();
  await page.locator('#answer').fill('1');await page.getByRole('button',{name:'Vérifier'}).click();
  await page.getByRole('button',{name:'Un indice'}).click();
  await page.locator('#answer').fill('٠٫٧');await page.getByRole('button',{name:'Vérifier'}).click();
  await page.getByText('✓ Bravo, bonne réponse !').waitFor();
  await page.reload();await page.getByText('✓ Bravo, bonne réponse !').waitFor();
  await page.getByRole('button',{name:'Continuer'}).click();
  for(const answer of ['3.08','6.46','82.6','0.459','36','235','750','2.75','1.25','364','0.57']){
    await page.locator('#answer').fill(answer);await page.getByRole('button',{name:'Vérifier'}).click();
    await page.getByText('✓ Bravo, bonne réponse !').waitFor();
    await page.getByRole('button',{name:/Continuer|Voir mon bilan/}).click();
  }
  await page.getByRole('heading',{name:'Ton atlas est complet !'}).waitFor();
  await page.getByText('12/12',{exact:true}).waitFor();
  await page.getByRole('link',{name:'Enseignant'}).click();
  await page.getByRole('heading',{name:'Atelier enseignant'}).waitFor();
  const heading=page.getByLabel('Titre (FR)',{exact:true});await heading.fill('Mon parcours de test');
  await page.getByRole('button',{name:'Publier sur cet appareil'}).click();
  await page.getByText(/Leçon publiée sur ce navigateur/).waitFor();
  const dlPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Exporter le fichier JSON'}).click();const dl=await dlPromise;assert.equal(dl.suggestedFilename(),'lesson.json');
  // Import invalid JSON and verify that it is rejected.
  await page.locator('input[type=file]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByText(/Import refusé/).waitFor();
  const screen=await context.newPage();screen.on('pageerror',e=>errors.push(e.message));await screen.goto(base+'/classroom.html');
  await screen.getByRole('heading',{name:'Projection en classe'}).waitFor();
  const controller=page.getByRole('button',{name:'Afficher la réponse',exact:true});await controller.click();
  await screen.locator('.projector-answer').waitFor();assert.equal(await screen.locator('.projector-answer').textContent(),'0.7');
  await page.getByRole('button',{name:'Suivant',exact:true}).click();
  await screen.getByText('Écris 3 unités et 8 centièmes sous forme décimale.').waitFor();
  assert.equal(await screen.locator('.projector-answer').count(),0);
  await screen.getByRole('button',{name:'العربية',exact:true}).click();
  await screen.waitForFunction(()=>document.documentElement.dir==='rtl');
  await screen.getByRole('heading',{name:'العرض في القسم'}).waitFor();
  await screen.setViewportSize({width:390,height:844});
  const fits=await screen.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);assert.ok(fits,'mobile horizontal overflow');
  assert.deepEqual(errors,[]);
  console.log('OK: navigation, 12 questions, score, reprise, éditeur, export, validation import, synchronisation, RTL, responsive.');
}finally{await browser.close();}
