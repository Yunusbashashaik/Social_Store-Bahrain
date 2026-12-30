import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { DEFAULT_WEBSITE_DESIGN, DEFAULT_DESIGN_OVERRIDES, DESIGN_SECTIONS, isWebsiteDesign, normalizeWebsiteDesign, designSnapshotFromSettings, publicWebsiteDesign } from "../../shared/websiteDesign.js";
import { DEFAULT_SETTINGS } from "../src/config/defaults.js";
import { validateSettings } from "../src/mysql/store.js";
import { createApp } from "../src/mysql/app.js";
import { hashPassword } from "../src/mysql/auth.js";
import { MAX_DESIGN_ASSET_BYTES, includeDesignAssets, restoreDesignAssets } from "../src/mysql/designAssets.js";

const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAwAAAAICAIAAABChommAAAAFElEQVR4nGOUMI9iIASYCKoY9ooAzDwAucj7kiwAAAAASUVORK5CYII=","base64");
test("typed website design validates each group, rejects raw code/unsafe URLs and strips private profiles", () => {
  const overrides=structuredClone(DEFAULT_DESIGN_OVERRIDES);
  assert.equal(DESIGN_SECTIONS.length,7);
  overrides.palette.primary="#c7a964";overrides.palette.wallpaper="https://example.com/image.webp";
  overrides.header.menuOrder=["about","home","contact","subscriptions","how","complaint"];
  overrides.home.headlineEn="Fixture";overrides.footer.developerColor="#112233";overrides.entrance.duration=6200;
  overrides.admin.loginWidth=540;overrides.responsive.mobileColumns=2;
  const snapshot=designSnapshotFromSettings({...DEFAULT_SETTINGS,cardTheme:{...DEFAULT_SETTINGS.cardTheme,glowColorMode:"custom",glowColor:"#ff3344",glowColor2:"#35ff99",glowColor3:"#ab77ff"}},overrides);
  const design={...structuredClone(DEFAULT_WEBSITE_DESIGN),overrides,activeProfileId:"fixture",profiles:[{id:"fixture",name:"Private fixture",design:snapshot}],previous:designSnapshotFromSettings(DEFAULT_SETTINGS)};
  assert.ok(isWebsiteDesign(design));assert.deepEqual(normalizeWebsiteDesign(design),design);
  assert.deepEqual([snapshot.cardTheme.glowColor,snapshot.cardTheme.glowColor2,snapshot.cardTheme.glowColor3],["#ff3344","#35ff99","#ab77ff"]);
  assert.throws(()=>validateSettings({websiteDesign:{...design,previous:{...snapshot,cardTheme:{...snapshot.cardTheme,glowColor2:"url(x)"}}}}),/Invalid website design/);
  assert.equal(validateSettings({websiteDesign:design}).websiteDesign.profiles[0].name,"Private fixture");
  assert.deepEqual(publicWebsiteDesign(design).profiles,[]);assert.equal(publicWebsiteDesign(design).previous,null);
  for(const patch of [{palette:{wallpaper:"javascript:alert(1)"}},{palette:{wallpaper:"blob:https://test.local/abc"}},{palette:{font:"url(x)"}},{palette:{primary:"red"}},{header:{menuOrder:["home","home"]}},{home:{headlineSize:999}},{responsive:{mobileColumns:9}},{admin:{rawCss:"x"}},{unknown:{foo:true}}]){
    assert.throws(()=>validateSettings({websiteDesign:{...design,overrides:patch}}),/Invalid website design/);
  }
});

test("authenticated raster asset upload and private design profiles persist across app restart", async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"bahrain-design-test-"));
  const rows=new Map();const passwordHash=await hashPassword("fixture-only-password");
  const db={query:async sql=>{
    assert.match(sql,/SELECT .key., value FROM settings/);
    return [[...rows].filter(([key])=>!key.startsWith("designAsset:")).map(([key,value])=>({key,value}))];
  },execute:async(sql,args)=>{
    if(sql.startsWith("SELECT * FROM admin_users"))return [[{id:1,password_hash:passwordHash}]];
    if(sql.startsWith("SELECT id FROM admin_users"))return [[{id:1}]];
    if(sql.startsWith("SELECT value FROM settings WHERE"))return [[...(rows.has(args[0])?[{value:rows.get(args[0])}]:[])]];
    assert.match(sql,/INSERT INTO settings/);if(!sql.includes("UPDATE `key`=`key`")||!rows.has(args[0]))rows.set(args[0],args[1]);return [{affectedRows:1}];
  },beginTransaction:async()=>{},commit:async()=>{},rollback:async()=>{},release:()=>{}};
  const pool={...db,getConnection:async()=>db};let app=await createApp(pool,dir);
  const login=async()=>({Authorization:"Bearer "+(await request(app).post("/api/admin/login").send({username:"fixture",password:"fixture-only-password"}).expect(200)).body.token});
  try{
    await request(app).post("/api/admin/design-assets").attach("image",png,"fixture.png").expect(401);
    const auth=await login();
    await request(app).post("/api/admin/design-assets").set(auth).attach("image",Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"),"fake.png").expect(400);
    await request(app).post("/api/admin/design-assets").set(auth).attach("image",Buffer.alloc(MAX_DESIGN_ASSET_BYTES+1),"oversize.png").expect(413);
    const uploaded=(await request(app).post("/api/admin/design-assets").set(auth).attach("image",png,"fixture.png").expect(201)).body.url;
    const again=(await request(app).post("/api/admin/design-assets").set(auth).attach("image",png,"fixture.png").expect(201)).body.url;
    assert.equal(uploaded,again);assert.equal(rows.size,1);
    const overrides=structuredClone(DEFAULT_DESIGN_OVERRIDES);overrides.palette.wallpaper=uploaded;overrides.palette.primary="#bca366";overrides.header.nameEn="Fixture store";
    const snapshot=designSnapshotFromSettings({...DEFAULT_SETTINGS,cardTheme:{...DEFAULT_SETTINGS.cardTheme,glowColorMode:"custom",glowColor:"#ff3344",glowColor2:"#35ff99",glowColor3:"#ab77ff"}},overrides);
    const design={...structuredClone(DEFAULT_WEBSITE_DESIGN),overrides,profiles:[{id:"private-fixture",name:"My private design",design:snapshot}],activeProfileId:"private-fixture",previous:designSnapshotFromSettings(DEFAULT_SETTINGS)};
    await request(app).put("/api/admin/settings").send({websiteDesign:design}).expect(401);
    await request(app).put("/api/admin/settings").set(auth).send({websiteDesign:design}).expect(200);
    const publicSettings=(await request(app).get("/api/settings").expect(200)).body.settings;
    assert.equal(publicSettings.websiteDesign.overrides.palette.wallpaper,uploaded);assert.deepEqual(publicSettings.websiteDesign.profiles,[]);assert.equal(publicSettings.websiteDesign.previous,null);
    assert.equal(Object.keys(publicSettings).some(k=>k.startsWith("designAsset:")),false);
    const file=await request(app).get(uploaded).expect(200);
    assert.equal(file.headers["content-type"],"image/png");assert.equal(file.headers["x-content-type-options"],"nosniff");assert.deepEqual(file.body,png);
    await request(app).get("/api/design-assets/invalid").expect(404);
    app.locals.cleanup();app=await createApp(pool,dir);
    const fresh=await login();const privateSettings=(await request(app).get("/api/admin/settings").set(fresh).expect(200)).body.settings;
    assert.deepEqual(privateSettings.websiteDesign,design);assert.deepEqual((await request(app).get(uploaded).expect(200)).body,png);
    const backup=await includeDesignAssets(db,privateSettings);assert.equal(Object.keys(backup).filter(k=>k.startsWith("designAsset:")).length,1);
    const assetKey=Object.keys(backup).find(k=>k.startsWith("designAsset:"));rows.delete(assetKey);await restoreDesignAssets(db,backup);assert.ok(rows.has(assetKey));
    assert.equal(rows.size,2);
  }finally{app.locals.cleanup();await fs.rm(dir,{recursive:true,force:true});}
});
