(function(){
  const storageKey='sharjah-pallet-visitors';
  const visitorIdKey='sharjah-pallet-visitor-id';
  const locationEndpoints=['https://ipwho.is/','https://ipapi.co/json/'];
  const getId=()=>{let id=localStorage.getItem(visitorIdKey);if(!id){id=(crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(16).slice(2)}`);localStorage.setItem(visitorIdKey,id)}return id};
  const getLogs=()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return[]}};
  const saveLogs=logs=>localStorage.setItem(storageKey,JSON.stringify(logs.slice(-500)));
  const baseRecord={id:`${Date.now()}-${Math.random().toString(16).slice(2)}`,visitorId:getId(),visitedAt:new Date().toISOString(),page:location.pathname.split('/').pop()||'index.html',path:location.pathname+location.search,referrer:document.referrer||'Direct',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Unknown',language:navigator.language||'Unknown',country:'Unavailable',city:'Unavailable',countryCode:'',device:/Mobi|Android/i.test(navigator.userAgent)?'Mobile':'Desktop'};
  const logs=getLogs();logs.push(baseRecord);saveLogs(logs);
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),3500);
  const lookup=endpoint=>fetch(endpoint,{headers:{Accept:'application/json'},signal:controller.signal}).then(response=>response.ok?response.json():Promise.reject(new Error('Location lookup failed')));lookup(locationEndpoints[0]).catch(()=>lookup(locationEndpoints[1])).then(data=>{clearTimeout(timeout);const updated=getLogs().map(item=>item.id===baseRecord.id?{...item,city:data.city||'Unavailable',country:data.country||data.country_name||'Unavailable',countryCode:data.country_code||''}:item);saveLogs(updated)}).catch(()=>clearTimeout(timeout));
})();
