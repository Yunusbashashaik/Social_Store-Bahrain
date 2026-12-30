import { UiIcon } from "./UiIcon.jsx";
import { lazy, Suspense, useEffect, useState, useRef } from "react";
import {
  CARD_THEMES, FOOTER_THEMES, DEFAULT_CARD_THEME, DEFAULT_FOOTER_THEME, CARD_GLOW_STYLES, CARD_MATCH_INDEPENDENT_FIELDS,
  normalizeCardTheme, normalizeFooterTheme,
} from "@shared/themeCustomization.js";
import { DEFAULT_BUTTON_HOVER, normalizeButtonHover } from "@shared/buttonHover.js";
import ButtonHoverSettings from "./ButtonHoverSettings.jsx";
import WebsiteThemeSettings from "./WebsiteThemeSettings.jsx";
import { DEFAULT_WEBSITE_THEME, normalizeWebsiteTheme } from "@shared/websiteTheme.js";
import { isActiveOffer, isExpiredOffer } from "@shared/offers.js";
import { cardGridAppearance, footerAppearance, effectiveCardTheme, cardFollowsWebsite } from "../lib/themeAppearance.js";
import ServiceCard from "./ServiceCard.jsx";
import { isOutOfStock } from "../data/catalog.js";
import FooterAtmosphere from "./FooterAtmosphere.jsx";
import Logo from "./Logo.jsx";
import "./theme-customization.css";

const AdvancedWebsiteDesign=lazy(()=>import("./AdvancedWebsiteDesign.jsx"));
const choose = (lang,en,ar) => lang === "ar" ? ar : en;
const speeds = [["slow","Slow","بطيء"],["normal","Normal","عادي"],["fast","Fast","سريع"]];
const sizes = [["small","Small","صغير"],["medium","Medium","متوسط"],["large","Large","كبير"]];
const densities = [["low","Low","منخفض"],["medium","Medium","متوسط"],["high","High","مرتفع"]];
const layouts = [["vertical","Vertical","عمودي"],["horizontal","Horizontal","أفقي"]];
const sizeModes = [["auto","Original auto size","الحجم الأصلي التلقائي"],["custom","Custom width and height","عرض وارتفاع مخصصان"]];
const modes = [["brand","Brand-specific","لون العلامة التجارية"],["theme","Theme colour","لون التصميم"]];
const buttons = [["glass","Glass","زجاجي"],["gradient","Gradient","متدرج"],["solid","Solid","لون ثابت"]];
const opts = themes => themes.map(({id,en,ar})=>[id,en,ar]);
const matchingChoice = {id:"website",en:"Match current website theme",ar:"مطابقة تصميم الموقع الحالي",colors:["var(--t-a)","var(--t-b)"]};
const cardChoices = [matchingChoice,...CARD_THEMES.map(item=>item.id==="original"?{...item,colors:["#f6c77e","#79b9ff"]}:item)];
const independentFields = new Set(CARD_MATCH_INDEPENDENT_FIELDS);
const withIndependent = (base, draft) => ({...base,...Object.fromEntries([...independentFields].map(key=>[key,draft[key]]))});
const cardFields = [
  ["theme","Background theme","تصميم الخلفية","select",opts(cardChoices)],
  ["layout","Card layout","اتجاه البطاقة","select",layouts],
  ["sizeMode","Card size mode","وضع حجم البطاقة","select",sizeModes],
  ["width","Card width (px)","عرض البطاقة (بكسل)","number",160,560],
  ["height","Card height (px)","ارتفاع البطاقة (بكسل)","number",180,560],
  ["animation","Background animation","حركة الخلفية","toggle"],
  ["speed","Animation speed","سرعة الحركة","select",speeds],
  ["intensity","Animation intensity","شدة الحركة","range",0,100,"%"],
  ["brightness","Background brightness","سطوع الخلفية","range",0,100,"%"],
  ["blur","Background blur","ضبابية الخلفية","range",0,30,"px"],
  ["glow","Border glow","توهج الحدود","toggle"],
  ["glowStrength","Glow intensity","شدة التوهج","range",0,100,"%"],
  ["glowStyle","Border glow style","نمط توهج الحدود","select",opts(CARD_GLOW_STYLES)],
  ["glowColorMode","Glow color mode","لون التوهج","select",[["theme","Theme colour","لون التصميم"],["custom","Custom colour","لون مخصص"]]],
  ["glowColor","Custom glow colour 1","لون التوهج المخصص ١","color"],
  ["glowColor2","Custom glow colour 2","لون التوهج المخصص ٢","color"],
  ["glowColor3","Custom glow colour 3","لون التوهج المخصص ٣","color"],
  ["glowSpeed","Border glow speed","سرعة توهج الحدود","select",speeds],
  ["color","Colour mode","نمط اللون","select",modes],
  ["colorValue","Custom theme colour","لون مخصص","color"],
  ["transparency","Glass transparency","شفافية الزجاج","range",0,100,"%"],
  ["hover","Hover animation","حركة عند المرور","toggle"],
  ["button","Button style","نمط الزر","select",buttons],
];
const advanced = [
  ["cardRadius","Card corner radius","استدارة البطاقة","themed",8,40],
  ["cardBorderWidth","Border thickness","سمك الحدود","themed",1,5],
  ["cardPadding","Card inner spacing","مساحة البطاقة الداخلية","themed",4,32],
  ["cardGapX","Horizontal card gap","المسافة الأفقية بين البطاقات","themed",4,40],
  ["cardGapY","Vertical card gap","المسافة الرأسية بين البطاقات","themed",4,40],
  ["cardShadowStrength","Card shadow intensity","شدة ظل البطاقة","themed",1,100,"%"],
  ["imageSize","Image size","حجم الصورة","themed",36,112],
  ["imageRadius","Image corner radius","استدارة الصورة","themed",4,36],
  ["imageFit","Image fit","ملاءمة الصورة","select",[["theme","Theme default","التصميم الافتراضي"],["contain","Contain (show entire image)","عرض الصورة كاملة"],["cover","Cover (fill image area)","ملء مساحة الصورة"]]],
  ["imageBackgroundOpacity","Image background opacity","شفافية خلفية الصورة","themed",1,100,"%"],
  ["textAlign","Text alignment","محاذاة النص","select",[["theme","Theme default","التصميم الافتراضي"],["left","Left","يسار"],["center","Center","وسط"],["right","Right","يمين"]]],
  ["titleSize","Service title size","حجم عنوان الخدمة","themed",12,24],
  ["descriptionSize","Card type / description size","حجم نوع الخدمة","themed",10,18],
  ["priceSize","Price size","حجم السعر","themed",12,28],
  ["textColorMode","Text color mode","نمط لون النص","select",[["theme","Theme colour","لون التصميم"],["custom","Custom colour","لون مخصص"]]],
  ["textColor","Custom text colour","لون النص المخصص","color"],
  ["priceColorMode","Price color mode","نمط لون السعر","select",[["theme","Theme colour","لون التصميم"],["custom","Custom colour","لون مخصص"]]],
  ["priceColor","Custom price colour","لون السعر المخصص","color"],
  ["buttonRadius","Button corner radius","استدارة الزر","themed",4,40],
  ["buttonHeight","Button minimum height","أدنى ارتفاع للزر","themed",40,64],
  ["buttonFontSize","Button font size","حجم نص الزر","themed",12,20],
  ["buttonColorMode","Button color mode","نمط لون الزر","select",[["theme","Theme colour","لون التصميم"],["custom","Custom colour","لون مخصص"]]],
  ["buttonColor","Custom button colour","لون الزر المخصص","color"],
  ["badgeRadius","Badge corner radius","استدارة الشارة","themed",4,32],
  ["badgeFontSize","Badge font size","حجم نص الشارة","themed",10,16],
];
const allCardFields=[...cardFields,...advanced];
const cardGroups=[
 {id:"background",en:"Background & animation",ar:"الخلفية والحركة",icon:"palette",open:true,keys:["theme","animation","speed","intensity","brightness","blur","transparency","color","colorValue","hover"]},
 {id:"layout",en:"Layout & spacing",ar:"التخطيط والمسافات",icon:"resize",open:true,keys:["layout","sizeMode","width","height","cardRadius","cardBorderWidth","cardPadding","cardGapX","cardGapY","cardShadowStrength"]},
 {id:"glow",en:"Rounded border glow",ar:"توهج الحدود المستديرة",icon:"spark",open:true,keys:["glow","glowStrength","glowStyle","glowColorMode","glowColor","glowColor2","glowColor3","glowSpeed"]},
 {id:"artwork",en:"Service artwork",ar:"صورة الخدمة",icon:"image",keys:["imageSize","imageRadius","imageFit","imageBackgroundOpacity"]},
 {id:"typography",en:"Text & pricing",ar:"النص والسعر",icon:"translate",keys:["textAlign","titleSize","descriptionSize","priceSize","textColorMode","textColor","priceColorMode","priceColor"]},
 {id:"button",en:"View Plans button",ar:"زر عرض الخطط",icon:"grid",keys:["button","buttonRadius","buttonHeight","buttonFontSize","buttonColorMode","buttonColor"]},
 {id:"badges",en:"Offer, Popular & stock badges",ar:"شارات العرض والشائع والمخزون",icon:"tag",keys:["badgeRadius","badgeFontSize"]},
];
const footerFields = [
  ["theme","Footer animation theme","تصميم حركة التذييل","select",opts(FOOTER_THEMES)],
  ["animation","Footer animation","حركة التذييل","toggle"],
  ["speed","Animation speed","سرعة الحركة","select",speeds],
  ["intensity","Animation intensity","شدة الحركة","range",0,100,"%"],
  ["size","Wave size","حجم الموجة","select",sizes],
  ["density","Wave density","كثافة الموجة","select",densities],
  ["glow","Glow intensity","شدة التوهج","range",0,100,"%"],
  ["brightness","Background brightness","سطوع الخلفية","range",0,100,"%"],
  ["primary","Primary colour","اللون الأساسي","color"],
  ["secondary","Secondary colour","اللون الثانوي","color"],
  ["developer","Developer name animation","حركة اسم المطور","toggle"],
];

function NumberField({value,onChange,min,max,disabled,id}) {
  const [text,setText]=useState(String(value));
  useEffect(()=>{setText(String(value));},[value]);
  const valid = raw => raw!=="" && Number.isInteger(Number(raw)) && Number(raw)>=min && Number(raw)<=max;
  return <input id={id} type="number" min={min} max={max} step="1" inputMode="numeric"
    value={text} disabled={disabled} onChange={e=>{
      const raw=e.target.value;setText(raw);if(valid(raw))onChange(Number(raw));
    }} onBlur={()=>{
      if(text===""){setText(String(value));return;}
      const next=Math.max(min,Math.min(max,Math.round(Number(text)||min)));
      setText(String(next));if(next!==value)onChange(next);
    }} />;
}

function ThemedNumberField({value,onChange,min,max,unit,disabled,id,lang}) {
  return <div className="theme-default-number">
    <label htmlFor={id+"-default"}><input id={id+"-default"} type="checkbox" checked={value===0} disabled={disabled} onChange={e=>onChange(e.target.checked?0:min)} />{choose(lang,"Theme default","التصميم الافتراضي")}</label>
    <div>{value===0?<input id={id} type="number" value="" placeholder={choose(lang,"Theme default","التصميم الافتراضي")} disabled readOnly/>:<NumberField id={id} value={value} onChange={onChange} min={min} max={max} disabled={disabled}/>}<small>{unit||"px"}</small></div>
  </div>;
}
function Field({field,section,value,change,lang,disabled,quick=false}) {
  const [key,en,ar,type,...args]=field;
  const id=`theme-${section}-${quick?"quick-":""}${key}`;
  const label=choose(lang,en,ar);
  const input=type==="select" ? <select id={id} value={value} onChange={e=>change(key,e.target.value)} disabled={disabled}>
    {args[0].map(([v,english,arabic])=><option key={v} value={v}>{choose(lang,english,arabic)}</option>)}
  </select> : type==="themed" ? <ThemedNumberField id={id} value={value} onChange={v=>change(key,v)} min={args[0]} max={args[1]} unit={args[2]} disabled={disabled} lang={lang}/> : type==="number" ? <NumberField id={id} value={value} onChange={v=>change(key,v)} min={args[0]} max={args[1]} disabled={disabled}/> :
    type==="toggle" ? <div className="theme-toggle"><input id={id} type="checkbox" checked={value} disabled={disabled} onChange={e=>change(key,e.target.checked)} /><span>{value?choose(lang,"ON","تشغيل"):choose(lang,"OFF","إيقاف")}</span></div> :
    type==="range" ? <div className="theme-range"><input id={id} type="range" min={args[0]} max={args[1]} step="1" value={value} disabled={disabled} onChange={e=>change(key,Number(e.target.value))}/><output htmlFor={id}>{value}{args[2]}</output></div> :
    <div className="theme-color"><input id={id} type="color" value={value} disabled={disabled} onChange={e=>change(key,e.target.value)}/><output htmlFor={id}>{value.toUpperCase()}</output></div>;
  return quick?<label htmlFor={id}>{label}{input}</label>:<div className="theme-control"><label htmlFor={id}>{label}</label>{input}</div>;
}
function Swatches({themes,selected,onSelect,lang,disabled}) {
  return <div className="theme-swatches">
    {themes.map(item=><button key={item.id} type="button" className="theme-swatch" aria-pressed={selected===item.id} disabled={disabled}
      onClick={()=>onSelect(item.id)}>
      <i aria-hidden="true" style={{background:`linear-gradient(145deg,${item.colors[0]},${item.colors[1]} 45%,#091427 85%)`}}/>
      {choose(lang,item.en,item.ar)}
    </button>)}
  </div>;
}

export default function ThemeCustomization({settings,services,t,lang,onSave,onUploadDesignAsset}) {
  const [tab,setTab]=useState("websiteTheme");
  const [siteTheme,setSiteTheme]=useState(()=>normalizeWebsiteTheme(settings.websiteTheme));
  const [savedSite,setSavedSite]=useState(()=>normalizeWebsiteTheme(settings.websiteTheme));
  const [cardMatching,setCardMatching]=useState(()=>cardFollowsWebsite(settings.cardTheme,normalizeWebsiteTheme(settings.websiteTheme)));
  const [card,setCard]=useState(()=>effectiveCardTheme(settings.cardTheme,cardFollowsWebsite(settings.cardTheme,normalizeWebsiteTheme(settings.websiteTheme))));
  const [savedCard,setSavedCard]=useState(()=>normalizeCardTheme(settings.cardTheme));
  const [footer,setFooter]=useState(()=>normalizeFooterTheme(settings.footerTheme));
  const [buttonHover,setButtonHover]=useState(()=>normalizeButtonHover(settings.buttonHover));
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const previewRef=useRef(null);
  const available=services.filter(service=>!isExpiredOffer(service));
  const first=available.find(service=>!isOutOfStock(service))||available[0];
  const second=available.find(service=>service!==first&&(service.popular||isOutOfStock(service)||isActiveOffer(service)))||available.find(service=>service!==first);
  const samples=[first,second].filter(Boolean);
  const activeSite=tab==="websiteTheme";
  const activeAdvanced=tab==="advancedDesign";
  const activeCard=tab==="cardTheme";
  const activeHover=tab==="buttonHover";
  function changeCard(key,value) {
    if(key==="theme" && value==="website"){
      setCardMatching(true);
      setCard(old=>effectiveCardTheme(old,true));
      return;
    }
    if(!independentFields.has(key))setCardMatching(false);
    setCard(old=>{
      if(key==="theme"){
        const theme=CARD_THEMES.find(item=>item.id===value);
        if(!theme)return old;
        return {...old,theme:value,colorValue:value==="original"?DEFAULT_CARD_THEME.colorValue:theme.colors[0]};
      }
      return {...old,[key]:value,...(["width","height"].includes(key)?{sizeMode:"custom"}:{})};
    });
  }
  function resetGroup(group) {
    if(group.id==="background"){
      setCardMatching(true);setCard(old=>effectiveCardTheme(old,true));return;
    }
    setCard(old=>({...old,...Object.fromEntries(group.keys.map(key=>[key,DEFAULT_CARD_THEME[key]]))}));
  }
  function cardField(field) {
    const key=field[0];
    const colorMode={glowColor:"glowColorMode",glowColor2:"glowColorMode",glowColor3:"glowColorMode",textColor:"textColorMode",priceColor:"priceColorMode",buttonColor:"buttonColorMode"}[key];
    return <Field key={key} field={field} section="cardTheme" value={key==="theme"&&cardMatching?"website":card[key]}
      change={changeCard} lang={lang} disabled={busy||Boolean(colorMode&&card[colorMode]!=="custom")}/>;
  }
  function changeFooter(key,value) {
    setFooter(old=>{
      if(key==="theme"){
        const theme=FOOTER_THEMES.find(item=>item.id===value);
        if(!theme)return old;
        return {...old,theme:value,primary:theme.colors[0],secondary:theme.colors[1]};
      }
      return {...old,[key]:value};
    });
  }
  async function persist(patch) {
    setBusy(true);setError("");
    try {
      const saved=await onSave(patch);
      // Preserve unsaved choices in the other tab.
      if(patch.cardTheme!==undefined || (patch.websiteTheme?.cardOverride!==undefined && (Boolean(patch.websiteTheme.cardOverride)!==savedSite.cardOverride||patch.websiteTheme.theme!==undefined&&patch.websiteTheme.theme!==savedSite.theme))){
        const next=normalizeCardTheme(saved.cardTheme);
        const matching=cardFollowsWebsite(saved.cardTheme,normalizeWebsiteTheme(saved.websiteTheme));
        setCard(effectiveCardTheme(next,matching));setSavedCard(next);setCardMatching(matching);
      }
      if(patch.footerTheme!==undefined)setFooter(normalizeFooterTheme(saved.footerTheme));
      if(patch.buttonHover!==undefined)setButtonHover(normalizeButtonHover(saved.buttonHover));
      if(patch.websiteTheme!==undefined){
        const next=normalizeWebsiteTheme(saved.websiteTheme);setSavedSite(next);
        if(patch.websiteTheme.theme!==undefined)setSiteTheme(next);
        else setSiteTheme(old=>({...old,...patch.websiteTheme}));
      }
      return saved;
    } catch(e) {setError(e.message || choose(lang,"Unable to save settings","تعذر حفظ الإعدادات"));}
    finally {setBusy(false);}
  }
  const overrideKey=activeCard?"cardOverride":"footerOverride";
  const save=()=>activeCard
    ?persist({cardTheme:cardMatching?withIndependent(savedCard,card):card,
      ...(cardMatching===cardFollowsWebsite(savedCard,savedSite)?{}:{websiteTheme:{cardOverride:!cardMatching}})})
    :persist({footerTheme:footer,...(savedSite.theme!=="original"?{websiteTheme:{[overrideKey]:true}}:{})});
  const reset=()=>persist({...(activeCard?{cardTheme:{...DEFAULT_CARD_THEME}}:{footerTheme:{...DEFAULT_FOOTER_THEME}}),websiteTheme:{[overrideKey]:false}});
  const resetAll=()=>persist({cardTheme:{...DEFAULT_CARD_THEME},footerTheme:{...DEFAULT_FOOTER_THEME},buttonHover:DEFAULT_BUTTON_HOVER,websiteTheme:{...DEFAULT_WEBSITE_THEME}});
  return <section className="bahrain-theme-editor" aria-label={t.adminThemeTitle}>
    <div className="theme-topline">
      <p>{choose(lang,"Customize the whole website, cards, footer animation and button effects independently.","خصص تصميم البطاقات وحركة التذييل بشكل مستقل.")}</p>
      {!activeAdvanced&&<button className="btn btn-ghost" type="button" disabled={busy} onClick={resetAll}><UiIcon name="reset" />{choose(lang,"Reset All","إعادة ضبط الكل")}</button>}
    </div>
    <p className="theme-hint">{choose(lang,"Reset applies the default for that section immediately. Other settings save only when you press Save & Apply.","تعيد إعادة الضبط التصميم الأصلي فوراً. تحفظ الإعدادات الأخرى عند الضغط على حفظ وتطبيق.")}</p>
    <div className="theme-tabs">
      <button type="button" className="btn btn-primary" disabled={busy} aria-pressed={activeSite} onClick={()=>setTab("websiteTheme")}><UiIcon name="palette" />{choose(lang,"Website Theme","تصميم الموقع")}</button>
      <button type="button" className="btn btn-primary" disabled={busy} aria-pressed={activeCard} onClick={()=>setTab("cardTheme")}><UiIcon name="grid" />{choose(lang,"Subscription Card Settings","إعدادات بطاقات الاشتراك")}</button>
      <button type="button" className="btn btn-primary" disabled={busy} aria-pressed={tab==="footerTheme"} onClick={()=>setTab("footerTheme")}><UiIcon name="layers" />{choose(lang,"Footer Animation Settings","إعدادات حركة التذييل")}</button>
      <button type="button" className="btn btn-primary" disabled={busy} aria-pressed={activeHover} onClick={()=>setTab("buttonHover")}><UiIcon name="spark" />{choose(lang,"Button Hover Effects","تأثيرات الأزرار")}</button>
      <button type="button" className="btn btn-primary" disabled={busy} aria-pressed={activeAdvanced} onClick={()=>setTab("advancedDesign")}><UiIcon name="palette"/> {choose(lang,"Advanced Website Customization","تخصيص الموقع المتقدم")}</button>
    </div>
    {error&&<p className="error-text" role="alert">{error}</p>}
    {activeAdvanced ? <Suspense fallback={<p className="theme-hint">{t.adminLoading}</p>}><AdvancedWebsiteDesign settings={settings} lang={lang} t={t} onSave={persist} onUploadDesignAsset={onUploadDesignAsset} onOpenTab={setTab}/></Suspense> : activeSite ? <WebsiteThemeSettings value={siteTheme} onChange={setSiteTheme} lang={lang} busy={busy} t={t}
      onSave={()=>persist({websiteTheme:siteTheme})} onReset={()=>persist({websiteTheme:{...DEFAULT_WEBSITE_THEME}})}/> : activeHover ? <ButtonHoverSettings value={buttonHover} setValue={setButtonHover} lang={lang} busy={busy} t={t}
      onSave={()=>persist({buttonHover})} onReset={()=>persist({buttonHover:DEFAULT_BUTTON_HOVER})}/> : <div className="theme-settings-grid">
      <div className="theme-panel">
        <h2>{activeCard?choose(lang,"Subscription Card Settings","إعدادات بطاقات الاشتراك"):choose(lang,"Footer Animation Settings","إعدادات حركة التذييل")}</h2>
        {activeCard?<p className="theme-hint">{choose(lang,"Background visual settings can enable a separate design. Layout, border glow, image, text, button details and badges keep the current background mode. Group resets are previews until Save & Apply; Reset Cards restores all card defaults.","تتيح إعدادات الخلفية المرئية تصميمًا منفصلًا. يحافظ التخطيط والتوهج والصورة والنص وتفاصيل الزر والشارات على الخلفية الحالية. إعادة ضبط المجموعة للمعاينة حتى الحفظ.")}</p>:savedSite.theme!=="original"&&<p className="theme-hint">{choose(lang,"Saving footer settings activates its independent override. Reset Footer returns to your selected website theme.","حفظ إعدادات التذييل يفعل التخصيص المستقل. إعادة الضبط تعيد تصميم الموقع المحدد.")}</p>}
        {activeCard ? <div className="card-settings-groups">
          {cardGroups.map(group=><details className="card-settings-group" key={group.id} open={group.open||undefined}>
            <summary><UiIcon name={group.icon}/><span>{choose(lang,group.en,group.ar)}</span><small>{group.keys.length}</small></summary>
            <div className="card-settings-group-body">
              <div className="theme-control-list">{group.keys.map(key=>cardField(allCardFields.find(field=>field[0]===key)))}</div>
              <div className="card-group-actions"><button type="button" className="btn btn-ghost card-group-reset" disabled={busy} onClick={()=>resetGroup(group)}><UiIcon name="reset"/>{choose(lang,"Reset group","إعادة ضبط المجموعة")}</button><button type="button" className="btn btn-ghost card-mobile-preview" onClick={()=>previewRef.current?.scrollIntoView({block:"start",behavior:"auto"})}><UiIcon name="grid"/>{choose(lang,"View live preview","عرض المعاينة")}</button></div>
            </div>
          </details>)}
        </div> : <div className="theme-control-list">
          {footerFields.map(field=><Field key={field[0]} field={field} section={tab} value={footer[field[0]]}
            change={changeFooter} lang={lang} disabled={busy}/>)}
        </div>}
        <div className="theme-actions">
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={reset}><UiIcon name="reset" />{activeCard?choose(lang,"Reset Cards","إعادة ضبط البطاقات"):choose(lang,"Reset Footer","إعادة ضبط التذييل")}</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={save}><UiIcon name="save" />{busy?t.adminWorking:choose(lang,"Save & Apply","حفظ وتطبيق")}</button>
        </div>
      </div>
      <div ref={previewRef} className={`theme-panel theme-preview-panel${activeCard?" card-live-preview":""}`}>
        <h2>{activeCard?choose(lang,"Live Card Preview","معاينة البطاقة"):choose(lang,"Live Footer Preview","معاينة التذييل")}</h2>
        <label className="theme-quick-label">{choose(lang,"Choose theme","اختر التصميم")}
          <select className="theme-quick-select" value={activeCard?(cardMatching?"website":card.theme):footer.theme} disabled={busy}
            onChange={e=>(activeCard?changeCard:changeFooter)("theme",e.target.value)}>
            {(activeCard?cardChoices:FOOTER_THEMES).map(item=><option key={item.id} value={item.id}>{choose(lang,item.en,item.ar)}</option>)}
          </select>
        </label>
        {activeCard ? <>
          <div className="theme-quick-size">
            {cardFields.filter(f=>["layout","sizeMode","width","height"].includes(f[0])).map(field=><Field key={field[0]} field={field} section="cardTheme" value={card[field[0]]} change={changeCard} lang={lang} disabled={busy} quick/>)}
          </div>
          <p className="theme-hint">{card.sizeMode==="custom"?`${card.width} × ${card.height} px · ${choose(lang,"Fits available width; height expands if needed for content.","يتناسب العرض مع الشاشة ويزداد الارتفاع للمحتوى عند الحاجة.")}`:choose(lang,"Original size adapts to the screen.","يتكيف الحجم الأصلي مع الشاشة.")}</p>
          <div className="theme-preview-grid" {...cardGridAppearance(card)}>
            {samples.map(service=><ServiceCard key={service.id} service={service} lang={lang} t={t} themeOverride={card} matchingOverride={cardFollowsWebsite(card,{...savedSite,cardOverride:!cardMatching})} preview />)}
          </div>
          {!samples.length&&<p className="theme-hint">{choose(lang,"Add a service to see its card preview.","أضف خدمة لمشاهدة البطاقة.")}</p>}
          <p className="theme-hint">{choose(lang,"The samples are real catalog cards, including an available status badge when possible.","المعاينة تعرض بطاقات فعلية من الكتالوج مع شارة حالة عند توفرها.")}</p>
          <Swatches themes={cardChoices} selected={cardMatching?"website":card.theme} onSelect={v=>changeCard("theme",v)} disabled={busy} lang={lang}/>
        </> : <>
          <div className="site-footer theme-preview-footer" {...footerAppearance(footer)}>
            <FooterAtmosphere value={footer}/>
            <div className="theme-footer-preview-content">
              <div><Logo className="logo-footer"/><span>{choose(lang,"Existing owner details","بيانات المالك الحالية")}</span></div>
              <div><strong>✉ {choose(lang,"Email Id","البريد الإلكتروني")}</strong><span>{settings.complaintEmail}</span><strong>{choose(lang,"WhatsApp","واتساب")}</strong><span>{(settings.whatsappNumbers||[]).join(" · ")}</span></div>
              <div dir="ltr">Designed &amp; Developed by<div className="developer-name-slot"><strong className="footer-developer-name">Yunusbasha Shaik</strong></div>Developer &lt;/&gt;</div>
            </div>
          </div>
          <Swatches themes={FOOTER_THEMES} selected={footer.theme} onSelect={v=>changeFooter("theme",v)} disabled={busy} lang={lang}/>
        </>}
        <p className="theme-hint">{choose(lang,"These are previews until saved. Existing catalog, prices, images, and contact details remain unchanged.","هذه معاينات حتى الحفظ. يبقى الكتالوج والأسعار والصور وبيانات الاتصال دون تغيير.")}</p>
      </div>
    </div>}
  </section>;
}
