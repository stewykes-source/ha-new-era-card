// New Era Card v51 — light glass redesign, Life360/dock overlap fix.
// Views: overview (default), battery, octopus, cars, voice, system.
// Display-only except Barry tap-to-talk (hass-action assist). No service calls, no secrets.
class NewEraCard extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({
      view: "overview", title: "Mum & Dad's Home", subtitle: "Rainworth",
      weather: "weather.home", sun: "sun.sun",
      soc: "sensor.battery_bank_3012050169_battery_bank_soc",
      voltage: "sensor.battery_bank_3012050169_battery_bank_voltage",
      battery_power: "sensor.battery_bank_3012050169_battery_bank_power",
      battery_status: "sensor.battery_bank_3012050169_battery_bank_status",
      discharge_tonight: "input_boolean.discharge_tonight",
      discharge_running: "input_boolean.discharge_running",
      min_soc: "input_number.min_soc",
      evening_threshold: "input_number.evening_export_threshold_p",
      overnight_threshold: "input_number.overnight_export_threshold_p",
      solar_threshold: "input_number.solar_surplus_export_threshold_p",
      min_volts: "input_number.min_volts",
      solar: "sensor.lxp_3_6k_3012050169_pv_total_power",
      pv1: "sensor.lxp_3_6k_3012050169_pv1_power",
      pv2: "sensor.lxp_3_6k_3012050169_pv2_power",
      home_load: "sensor.home_load", grid_net: "sensor.grid_net",
      grid_import_power: "sensor.lxp_3_6k_3012050169_grid_import_power",
      grid_export_power: "sensor.lxp_3_6k_3012050169_grid_export_power",
      import_rate: "sensor.octopus_energy_electricity_22l4554435_1100004717213_current_rate",
      next_rate: "sensor.octopus_energy_electricity_22l4554435_1100004717213_next_rate",
      export_rate: "sensor.octopus_energy_electricity_22l4554435_1170001791938_export_current_rate",
      cost_today: "sensor.octopus_energy_electricity_22l4554435_1100004717213_current_accumulative_cost",
      earnings_today: "sensor.octopus_energy_cost_tracker_export_earnings_today",
      worthwhile: "binary_sensor.export_worthwhile_now",
      ioniq_level: "sensor.driveway_ioniq_5_ev_battery_level",
      ioniq_range: "sensor.driveway_ioniq_5_ev_range",
      niro_level: "sensor.driveway_niro_ev_battery_level",
      niro_range: "sensor.driveway_niro_ev_range",
      ioniq_lock:"lock.driveway_ioniq_5_door_lock", ioniq_plug:"binary_sensor.driveway_ioniq_5_ev_battery_plug",
      ioniq_charge:"binary_sensor.driveway_ioniq_5_ev_battery_charge", ioniq_12v:"sensor.driveway_ioniq_5_car_battery_level",
      ioniq_odo:"sensor.driveway_ioniq_5_odometer", ioniq_loc:"device_tracker.driveway_ioniq_5_location",
      ioniq_limit:"sensor.driveway_ioniq_5_ac_charging_limit",
      niro_lock:"lock.driveway_niro_door_lock", niro_plug:"binary_sensor.driveway_niro_ev_battery_plug",
      niro_charge:"binary_sensor.driveway_niro_ev_battery_charge", niro_12v:"sensor.driveway_niro_car_battery_level",
      niro_odo:"sensor.driveway_niro_odometer", niro_loc:"device_tracker.driveway_niro_location",
      niro_limit:"sensor.driveway_niro_ac_charging_limit",
      zappi_status: "sensor.driveway_wykes_residence_myenergi_wykes_residence_status",
      zappi_power: "sensor.wykes_residence_myenergi_wykes_residence_power_charging",
      intelligent: "sensor.octopus_energy_00000000_0002_4000_8020_00000004a354_intelligent_state",
      import_today: "sensor.lxp_3_6k_3012050169_grid_import",
      export_today: "sensor.lxp_3_6k_3012050169_grid_export",
      solar_today: "sensor.wykes_residence_myenergi_wykes_residence_generated_today",
      fam_vicki: "device_tracker.life360_vicki_wykes", fam_vicki_batt: "sensor.life360_vicki_wykes_battery_level",
      fam_steven: "device_tracker.life360_steven_wykes", fam_steven_batt: "sensor.life360_steven_wykes_battery_level",
      fam_chloe: "device_tracker.life360_chloe_cox", fam_chloe_batt: "sensor.life360_chloe_cox_battery_level",
      fam_steph: "device_tracker.life360_steph_wolfson", fam_steph_batt: "sensor.life360_steph_wolfson_battery_level",
    }, config || {});
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._last = "";
  }
  set hass(hass) {
    this._hass = hass;
    const c = this._config;
    if (!this._view) this._view = c.view || "overview";
    const view = this._view;
    const s = (id) => hass.states[id]?.state ?? "—";
    const num = (id) => { const v = parseFloat(s(id)); return isNaN(v) ? 0 : v; };
    const n = (id, d=0) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : v.toFixed(d); };
    const p = (id) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : (v*100).toFixed(2); };
    const soc = Math.max(0, Math.min(100, num(c.soc)));
    const temp = hass.states[c.weather]?.attributes?.temperature;
    const onoff = (id) => s(id) === "on" ? "On" : s(id) === "off" ? "Off" : s(id);
    const key = view + "|" + Object.values(c).map((id) =>
      typeof id === "string" && hass.states[id] ? hass.states[id].state : "").join("|");
    if (key === this._last) return;
    this._last = key;

    const now = new Date();
    const greet = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
    const dateStr = now.toLocaleDateString("en-GB", { weekday:"long", day:"numeric", month:"long" });
    const circ = 2 * Math.PI * 62;
    const ring = (pct, big, small) => `
      <div class="ringwrap"><svg viewBox="0 0 150 150" class="ring">
        <defs><linearGradient id="g${Math.round(pct)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#37d99a"/><stop offset="1" stop-color="#62c7ff"/>
        </linearGradient></defs>
        <circle cx="75" cy="75" r="62" class="ringbg"/>
        <circle cx="75" cy="75" r="62" class="ringfg" stroke="url(#g${Math.round(pct)})"
          stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct/100)}"/>
      </svg><div class="ringc"><div class="ringbig">${big}</div><div class="ringsmall">${small}</div></div></div>`;
    const icon = (path, cls) => `<span class="ic ${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
    const I = {
      sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', "amber"),
      home: icon('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>', "blue"),
      bolt: icon('<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>', "green"),
      plug: icon('<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0V8z"/><path d="M12 17v5"/>', "violet"),
      car: icon('<path d="M5 16 6.5 9.5A2 2 0 0 1 8.4 8h7.2a2 2 0 0 1 1.9 1.5L19 16"/><path d="M4 16h16v4h-2.5M4 20h2.5"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>', "blue"),
      pound: icon('<path d="M17 5.5A4.5 4.5 0 0 0 8.6 8L8 12H5.5M8 12h6M8 12l-.8 8H18"/>', "amber"),
      mic: icon('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', "violet"),
      cog: icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>', "blue"),
      grid: icon('<path d="M9 22 12 2l3 20M6 12h12M7.5 17h9M10 7h4"/>', "violet"),
    };
    const tile = (ic, label, val, note, extra="") => `
      <div class="card">${ic}<div class="label">${label}</div>
      <div class="val">${val}</div><div class="note">${note}</div>${extra}</div>`;
    const bar = (pct, cls="") => `<div class="bar"><div class="fill ${cls}" style="width:${Math.max(0,Math.min(100,pct))}%"></div></div>`;
    const views = [["overview","Overview"],["solar","Solar"],["battery","Battery"],["octopus","Octopus"],
      ["cars","Cars"],["voice","Voice"],["system","System"]];
    const kioskQ = /[?&]kiosk\b/.test(window.location.search) ? "?kiosk" : "";
    const navIcons = {overview:I.home,solar:I.sun,battery:I.bolt,octopus:I.pound,cars:I.car,voice:I.mic,system:I.cog};
    const nav = `<nav>${views.map(([v,t]) =>
      `<a href="/new-era-test/${v}${kioskQ}" data-view="${v}" title="${t}" aria-label="${t}" class="${view===v?"active":""}"><span class="navic">${navIcons[v]}</span><span class="navlabel">${t}</span></a>`).join("")}</nav>`;
    const head = (title, sub) => `
      <header><div><div class="eyebrow">${c.subtitle} · ${dateStr}</div>
      <h1>${title.includes(" ")?title.replace(/(\S+)$/, '<em class="accent">$1</em>'):title}</h1><div class="sub">${sub}</div></div>
      <div class="chips"><span class="chip clock">${now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}</span><span class="chip">${s(c.weather)} ${temp ?? "—"}°C</span><span class="chip">${s(c.sun)==="above_horizon"?"Daylight":"Night"}</span>
      <span class="chip live"><i></i>Barry</span></div></header>${view!=="overview"?`<a class="backpill" href="/new-era-test/overview${kioskQ}" data-view="overview">← House</a>`:""}${nav}`;
    const weatherSub = `${greet} — here's the house at a glance.`;
    const solarW=num(c.solar), battW=num(c.battery_power), gridW=num(c.grid_net);
    const gridLabel=gridW<-20?"Exporting":gridW>20?"Importing":"Grid idle";
    let body = "";

    if (view === "solar") {
      const pv1=num(c.pv1), pv2=num(c.pv2), tot=Math.max(1,pv1+pv2);
      const roof=(name,sub,count,cols,w)=>`
        <div class="roof"><div class="roofhead"><span>${name}</span><b>${Math.round(w)}W</b></div>
        <div class="roofsub">${sub} · ${count} panels · ${count?Math.round(w/count):0}W per panel</div>
        <div class="roofgrid" style="grid-template-columns:repeat(${cols},1fr)">${"<i></i>".repeat(count)}</div></div>`;
      body = head("Solar", "Front roof 10 panels · back roof 6 panels · 6.4kWp total.") + `
      <div class="solarlayout">
        <div class="roofs">
          ${roof("Front of house","PV1",10,5,pv1)}
          ${roof("Back of house","PV2",6,3,pv2)}
        </div>
        <div class="battinfo">
          <div class="label">Generating now</div>
          <div class="big">${n(c.solar)}<span>W</span></div>
          <div class="splitbar"><i style="width:${pv1/tot*100}%"></i></div>
          <div class="row"><span>Front ${Math.round(pv1/tot*100)}%</span><span>Back ${Math.round(pv2/tot*100)}%</span></div>
          <div class="battrows">
            <div class="kv"><span>Generated today</span><b>${n(c.solar_today,2)} kWh</b></div>
            <div class="kv"><span>House using</span><b>${n(c.home_load)}W</b></div>
            <div class="kv"><span>Battery</span><b>${n(c.soc)}% · ${battW>20?Math.round(battW)+"W charging":battW<-20?Math.abs(Math.round(battW))+"W to house":"idle"}</b></div>
            <div class="kv"><span>Grid</span><b>${gridLabel} ${Math.abs(Math.round(gridW))}W</b></div>
            <div class="kv"><span>Export rate</span><b>${p(c.export_rate)}p/kWh</b></div>
            <div class="kv"><span>Sun</span><b>${s(c.sun)==="above_horizon"?"Up — daylight":"Down — night"}</b></div>
          </div>
          <div class="guardchips"><span>16 panels</span><span>6.4kWp array</span>
          <span>Solar surplus bar ${n(c.solar_threshold,0)}p</span></div>
        </div>
      </div>`;
    } else if (view === "battery") {
      const bstat = battW>20?"Charging":battW<-20?"Powering the house":"Idle";
      const est = Math.abs(battW)>20 ? (()=>{const hrs=(battW>0?(100-soc):soc)/100*3.2256/(Math.abs(battW)/1000);
        return hrs>8?(battW>0?"trickle charging":"sipping power"):"~"+(hrs<1?Math.round(hrs*60)+" min":hrs.toFixed(1)+" hrs")+(battW>0?" to full":" of battery left");})() : "";
      body = head("Battery", "Voltage is the truth; percentage is the estimate.") + `
      <div class="battlayout">
        <div class="battunit">
          <div class="battfill" style="height:${Math.max(3,Math.min(100,soc))}%"></div>
          <div class="battunit-in"><div class="battpct">${n(c.soc)}%</div>
          <div class="battvolts">${n(c.voltage,1)} volts</div>
          <div class="battstat">${bstat}${est?" · "+est:""}</div></div>
        </div>
        <div class="battinfo">
          <div class="label">Battery power</div>
          <div class="big">${Math.abs(Math.round(battW))}<span>W ${battW>20?"in":battW<-20?"out":""}</span></div>
          <div class="floorbar"><i style="width:${Math.max(2,Math.min(100,soc))}%"></i>
            <em style="left:${n(c.min_soc)}%"></em></div>
          <div class="row"><span>Floor now ${n(c.min_soc)}% · tonight 50%</span>
          <span>Export worthwhile: ${s(c.worthwhile)==="on"?"Yes":"No"}</span></div>
          <div class="battrows">
            <div class="kv"><span>Solar</span><b>${n(c.solar)}W</b></div>
            <div class="kv"><span>House</span><b>${n(c.home_load)}W</b></div>
            <div class="kv"><span>Grid</span><b>${gridLabel} ${Math.abs(Math.round(gridW))}W</b></div>
            <div class="kv"><span>Export rate now</span><b>${p(c.export_rate)}p/kWh</b></div>
            <div class="kv"><span>Discharge tonight</span><b>${onoff(c.discharge_tonight)} · running ${onoff(c.discharge_running)}</b></div>
          </div>
          <div class="guardchips"><span>Day bar ${n(c.evening_threshold,0)}p</span>
          <span>Night bar ${n(c.overnight_threshold,0)}p</span>
          <span>Solar surplus ${n(c.solar_threshold,0)}p</span>
          <span>Min ${n(c.min_volts,1)}V</span>
          <span>Cycle 23:30–04:00</span></div>
        </div>
      </div>`;
    } else if (view === "octopus") {
      const worth = s(c.worthwhile) === "on";
      body = head("Octopus", "Intelligent Go in, Agile Outgoing out.") + `
      <div class="battlayout">
        <div class="priceunit">
          <div class="label">Import now</div>
          <div class="battpct">${p(c.import_rate)}<span class="unitw">p</span></div>
          <div class="battstat">Next slot ${p(c.next_rate)}p</div>
          <div class="verdictline ${worth?"yes":"no"}">Export worthwhile: ${worth?"Yes":"Not yet"}</div>
        </div>
        <div class="battinfo">
          <div class="label">Export now</div>
          <div class="big">${p(c.export_rate)}<span>p/kWh</span></div>
          <div class="floorbar"><i style="width:${Math.min(100,num(c.export_rate)*100/60*100)}%"></i>
            <em style="left:${num(c.evening_threshold)/60*100}%"></em></div>
          <div class="row"><span>Day bar ${n(c.evening_threshold,0)}p</span><span>Night bar ${n(c.overnight_threshold,0)}p</span></div>
          <div class="battrows">
            <div class="kv"><span>Cost today</span><b>£${n(c.cost_today,2)} · imported ${n(c.import_today,2)} kWh</b></div>
            <div class="kv"><span>Earned today</span><b>£${n(c.earnings_today,2)} · exported ${n(c.export_today,2)} kWh</b></div>
            <div class="kv"><span>Grid now</span><b>${gridLabel} ${Math.abs(Math.round(gridW))}W</b></div>
            <div class="kv"><span>Intelligent</span><b>${s(c.intelligent).replaceAll("_"," ").toLowerCase().replace(/^./,ch=>ch.toUpperCase())}</b></div>
            <div class="kv"><span>Solar today</span><b>${n(c.solar_today,2)} kWh · now ${n(c.solar)}W</b></div>
          </div>
          <div class="guardchips"><span>Intelligent Go</span><span>Agile Outgoing</span>
          <span>Solar surplus bar ${n(c.solar_threshold,0)}p</span></div>
        </div>
      </div>`;
    } else if (view === "cars") {
      const carunit=(name,level,range,img,d)=>`
        <div class="carunit">
          <div class="carfill" style="height:${Math.max(3,Math.min(100,num(level)))}%"></div>
          <div class="battunit-in"><div class="carname">${name}</div><img class="carimg" src="${img}" alt="${name}">
          <div class="battpct">${n(level)}%</div>
          <div class="battvolts">${n(range)} miles</div>
          <div class="carchips"><span>${s(d.lock)==="locked"?"Locked":s(d.lock)==="unlocked"?"Unlocked":"Lock unknown"}</span>
          <span>${s(d.loc)==="home"?"At home":s(d.loc)==="not_home"?"Away":(s(d.loc)==="unknown"||s(d.loc)==="unavailable"||s(d.loc)==="—")?"Location unknown":s(d.loc).replaceAll("_"," ")}</span>
          <span>${s(d.charge)==="on"?"Charging":s(d.plug)==="on"?"Plugged in":s(d.plug)==="unknown"?"Plug unknown":"Unplugged"}</span>
          ${isNaN(parseFloat(s(d.v12)))?"":`<span>12V ${n(d.v12)}%</span>`}${isNaN(parseFloat(s(d.limit)))?"":`<span>Limit ${n(d.limit)}%</span>`}
          <span>${Math.round(num(d.odo)*0.621371).toLocaleString("en-GB")} miles total</span></div></div>
        </div>`;
      body = head("Cars", num(c.ioniq_level)>=70&&num(c.niro_level)>=70 ? "Both well charged, ready when needed."
        : num(c.ioniq_level)<40||num(c.niro_level)<40 ? "One car could do with a charge soon."
        : "Charge levels at a glance.") + `
      <div class="carslayout">
        ${carunit("Hyundai Ioniq 5",c.ioniq_level,c.ioniq_range,"https://stewykes-source.github.io/ha-new-era-card/ioniq5.png",{lock:c.ioniq_lock,plug:c.ioniq_plug,charge:c.ioniq_charge,v12:c.ioniq_12v,odo:c.ioniq_odo,loc:c.ioniq_loc,limit:c.ioniq_limit})}
        ${carunit("Kia Niro EV",c.niro_level,c.niro_range,"https://stewykes-source.github.io/ha-new-era-card/niro.png",{lock:c.niro_lock,plug:c.niro_plug,charge:c.niro_charge,v12:c.niro_12v,odo:c.niro_odo,loc:c.niro_loc,limit:c.niro_limit})}
      </div>
      <div class="battrows carrows">
        <div class="kv"><span>Zappi charger</span><b>${s(c.zappi_status)} · ${n(c.zappi_power)}W</b></div>
        <div class="kv"><span>Intelligent Octopus</span><b>${s(c.intelligent).replaceAll("_"," ").toLowerCase().replace(/^./,ch=>ch.toUpperCase())}</b></div>
        <div class="kv"><span>Grid now</span><b>${gridLabel} ${Math.abs(Math.round(gridW))}W</b></div>
      </div>`;
    } else if (view === "voice") {
      body = head("Barry", "Talk to the house.") + `
      <div class="battlayout">
        <div class="barryunit"><button class="orb bigorb orbbtn" data-assist aria-label="Tap to talk to Barry"><span class="orbmic">🎙</span><span class="orbtap">Tap to talk</span></button>
          <div class="carname">Barry</div>
          <div class="battstat">Local AI · Qwen2.5 3B · on the phone</div>
        </div>
        <div class="battinfo">
          <div class="label">Try asking</div>
          <div class="askrows">
            <div class="kv"><span>"How full is the battery?"</span><b>${n(c.soc)}% · ${n(c.voltage,1)}V</b></div>
            <div class="kv"><span>"What's the export price?"</span><b>${p(c.export_rate)}p</b></div>
            <div class="kv"><span>"How charged are the cars?"</span><b>Ioniq ${n(c.ioniq_level)}% · Niro ${n(c.niro_level)}%</b></div>
            <div class="kv"><span>"How much is the house using?"</span><b>${n(c.home_load)}W</b></div>
            <div class="kv"><span>"What's the solar doing?"</span><b>${n(c.solar)}W</b></div>
          </div>
          <div class="guardchips"><span>Private — no cloud</span><span>Tap Barry to talk</span>
          <span>Barry sees live house data</span></div>
        </div>
      </div>`;
    } else if (view === "system") {
      const autos = ["Discharge floor schedule","Morning report","Night recharge",
        "Night stop recharge","Start discharge","Stop discharge"];
      body = head("System", "The brain behind the house.") + `
      <div class="battlayout">
        <div class="sysunit">
          <div class="label">Home Assistant</div>
          <div class="battpct syspct">2026.12.2</div>
          <div class="battstat">Core · Homedroid phone</div>
          <div class="carchips"><span>566 entities</span><span>6 automations · all on</span>
          <span>Backups daily · keep 3</span></div>
        </div>
        <div class="battinfo">
          <div class="label">Battery automations</div>
          <div class="askrows">${autos.map(a=>`<div class="kv"><span>${a}</span><b class="ontext">On</b></div>`).join("")}</div>
          <div class="guardchips"><span>4 repairs</span><span>2 updates pending</span>
          <span>Inverter firmware held until approved</span></div>
          <div class="links syslinks">
            <a href="/my-parents-home">My Parents' Home</a><a href="/dashboard-battery">Home Energy</a>
            <a href="/energy-test">Energy Test</a></div>
        </div>
      </div>`;
    } else {
      const flow = (ic, label, val, cls) => `<div class="node ${cls}">${ic}
        <div class="nodeval">${val}</div><div class="nodelabel">${label}</div></div>`;
      const wire = (dir) => `<div class="wire ${dir}"></div>`;
      const solarWire = solarW > 20 ? "fwd" : "idle";
      const battWire = battW < -20 ? "rev" : battW > 20 ? "fwd" : "idle";
      const gridWire = gridW < -20 ? "fwd" : gridW > 20 ? "rev" : "idle";
      const battLabel = battW < -20 ? "Battery → house" : battW > 20 ? "Charging battery" : "Battery idle";
      const gridLabelFull = gridW < -20 ? "Exporting to grid" : gridW > 20 ? "Importing from grid" : "Grid idle";
      body = head(c.title, weatherSub) + `
      <section class="stage">
        <svg class="solixflow" viewBox="0 0 1600 1000" preserveAspectRatio="none">
          <path class="sf ${solarW>20?"on":""}" d="M690,310 C700,430 700,500 700,560"/>
          <path class="sf ${battW<-20?"on":battW>20?"on rev":""}" d="M390,590 C480,580 600,570 700,560"/>
          <path class="sf ${gridW>20?"on rev":gridW<-20?"on":""}" d="M700,590 C950,670 1220,780 1470,855"/>
          <path class="sf ${num(c.zappi_power)>200?"on":""}" d="M720,560 C820,540 840,525 885,500"/>
          <circle class="sfdot" cx="690" cy="310" r="10"/><circle class="sfdot" cx="390" cy="590" r="10"/>
          <circle class="sfdot" cx="700" cy="560" r="10"/><circle class="sfdot" cx="885" cy="500" r="10"/>
          <circle class="sfdot" cx="1470" cy="855" r="10"/>
        </svg>
        <a class="pin pin-solar" href="/new-era-test/solar${kioskQ}" data-view="solar">${I.sun}<span>Solar<b>${n(c.solar)}W</b></span></a>
        <a class="pin pin-house" href="/new-era-test/overview${kioskQ}" data-view="overview">${I.home}<span>House<b>${n(c.home_load)}W</b></span></a>
        <a class="pin pin-batt" href="/new-era-test/battery${kioskQ}" data-view="battery">${I.bolt}<span>Battery ${n(c.soc)}% · ${n(c.voltage,1)}V<b>${Math.abs(Math.round(battW))}W ${battW<-20?"to house":battW>20?"charging":"idle"}</b></span></a>
        <a class="pin pin-grid" href="/new-era-test/octopus${kioskQ}" data-view="octopus">${I.grid}<span>${gridLabel}<b>${Math.abs(Math.round(gridW))}W · ${p(c.export_rate)}p out</b></span></a>
        <a class="pin pin-car" href="/new-era-test/cars${kioskQ}" data-view="cars">${I.car}<span>Ioniq ${n(c.ioniq_level)}% · Niro ${n(c.niro_level)}%<b>Zappi ${s(c.zappi_status)}</b></span></a>
        <a class="pin pin-money" href="/new-era-test/octopus${kioskQ}" data-view="octopus">${I.pound}<span>Import ${p(c.import_rate)}p<b>Today £${n(c.cost_today,2)} · earned £${n(c.earnings_today,2)}</b></span></a>
        <a class="pin pin-system" href="/new-era-test/system${kioskQ}" data-view="system">${I.cog}<span>System<b>6 automations</b></span></a>
        <a class="pin pin-voice" href="/new-era-test/voice${kioskQ}" data-view="voice">${I.mic}<span>Barry<b>Talk to the house</b></span></a>
        <div class="family" aria-label="Who is at the house">
          ${[["Vicki","V",c.fam_vicki,c.fam_vicki_batt,"#37d99a"],["Steven","S",c.fam_steven,c.fam_steven_batt,"#62c7ff"],["Chloe","C",c.fam_chloe,c.fam_chloe_batt,"#f472b6"],["Steph","St",c.fam_steph,c.fam_steph_batt,"#fbbf24"]].map(([name,ini,tr,bt,col])=>{
            const home=s(tr)==="home"; const zone=s(tr)==="not_home"?"Away":s(tr)==="home"?"At home":s(tr);
            return `<div class="person ${home?"home":"away"}" style="--pc:${col}"><div class="avatar">${ini}${home?'<i class="homedot"></i>':''}</div><div class="pname">${name}</div><div class="pzone">${zone} · ${n(bt)}%</div></div>`}).join("")}
        </div>
        <div class="dock">
          <span>Imported <b>${n(c.import_today,2)}kWh</b></span>
          <span>Exported <b>${n(c.export_today,2)}kWh</b></span>
          <span>Solar today <b>${n(c.solar_today,2)}kWh</b></span>
          <span>Next slot <b>${p(c.next_rate)}p</b></span>
        </div>
      </section>`;
    }

    const css = `<style>
      *{box-sizing:border-box;margin:0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",system-ui,sans-serif}
      .wrap{position:relative;overflow:hidden;color:#f4f8fc;border-radius:24px;padding:22px;
        background:
          radial-gradient(700px 380px at 12% -10%,rgba(55,217,154,.22),transparent 60%),
          radial-gradient(760px 420px at 95% 0%,rgba(98,199,255,.20),transparent 60%),
          radial-gradient(600px 500px at 50% 115%,rgba(139,92,246,.16),transparent 60%),
          linear-gradient(160deg,#08111d,#0d2136 55%,#081826);min-height:100%}
      .inner{max-width:1120px;margin:0 auto}
      header{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}
      .eyebrow{color:#7fd8b2;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase}
      h1{font-size:34px;font-weight:800;letter-spacing:-.5px;margin:4px 0 2px}
      .sub{color:#9db8cc;font-size:14px}
      .chips{display:flex;gap:8px;flex-wrap:wrap}
      .chip{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);
        border-radius:999px;padding:7px 12px;font-size:12.5px;font-weight:600;backdrop-filter:blur(8px)}
      .chip.live i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#37d99a;
        margin-right:7px;box-shadow:0 0 0 0 rgba(55,217,154,.6);animation:pulse 2s infinite}
      @keyframes pulse{70%{box-shadow:0 0 0 8px rgba(55,217,154,0)}100%{box-shadow:0 0 0 0 rgba(55,217,154,0)}}
      nav{display:flex;gap:6px;margin:18px 0 4px;flex-wrap:wrap;background:rgba(255,255,255,.05);
        border:1px solid rgba(255,255,255,.09);border-radius:999px;padding:5px;width:fit-content;max-width:100%}
      nav a{color:#b9cfdf;text-decoration:none;font-size:13.5px;font-weight:650;padding:8px 15px;border-radius:999px}
      nav a.active{background:linear-gradient(135deg,#37d99a,#62c7ff);color:#06251a}
      .hero,.panel,.card,.strip{background:linear-gradient(150deg,rgba(255,255,255,.10),rgba(255,255,255,.045));
        border:1px solid rgba(255,255,255,.13);border-radius:22px;backdrop-filter:blur(14px);
        box-shadow:0 18px 40px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.12)}
      .hero{margin-top:14px;padding:22px}
      .split{display:grid;grid-template-columns:190px 1fr;gap:22px;align-items:center}
      @media(max-width:640px){.split{grid-template-columns:1fr;justify-items:center;text-align:center}
        .heroinfo{width:100%}h1{font-size:28px}.wrap{padding:16px}}
      .ringwrap{position:relative;width:176px;height:176px}
      .ring{width:176px;height:176px;transform:rotate(-90deg)}
      .ringbg{fill:none;stroke:rgba(255,255,255,.10);stroke-width:11}
      .ringfg{fill:none;stroke-width:11;stroke-linecap:round;transition:stroke-dashoffset .8s ease}
      .ringc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
      .ringbig{font-size:42px;font-weight:800;letter-spacing:-1px}
      .ringsmall{color:#9db8cc;font-size:13px;font-weight:600}
      .label{color:#8fb0c7;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.6px}
      .big{font-size:52px;font-weight:800;letter-spacing:-1.5px;line-height:1.05;margin:4px 0}
      .big span{font-size:20px;color:#9db8cc;font-weight:650}
      .big2{font-size:34px;font-weight:800;letter-spacing:-.5px;margin:4px 0}
      .note{font-size:13px;color:#a9c2d6;line-height:1.55}
      .centre{text-align:center;max-width:520px;margin:0 auto}
      .bar{height:9px;background:rgba(255,255,255,.13);border-radius:99px;overflow:hidden;margin:12px 0 8px}
      .fill{height:100%;background:linear-gradient(90deg,#37d99a,#8be04e);border-radius:99px;transition:width .7s ease}
      .bluefill{background:linear-gradient(90deg,#62c7ff,#8b5cf6)}
      .row{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#cfe0ee;flex-wrap:wrap}
      .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:12px}
      .card{padding:16px;position:relative}
      .ic{display:inline-flex;width:38px;height:38px;border-radius:12px;align-items:center;justify-content:center;
        margin-bottom:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}
      .ic svg{width:21px;height:21px}
      .ic.amber{color:#ffbe55}.ic.blue{color:#62c7ff}.ic.green{color:#4ade80}.ic.violet{color:#c4a7ff}
      .val{overflow-wrap:anywhere;font-size:27px;font-weight:780;letter-spacing:-.5px;margin:3px 0}
      .panel{margin-top:12px;padding:18px}
      .flowpanel{padding:18px}
      .flow{display:flex;align-items:center;gap:4px;margin-top:14px}
      .node{flex:0 0 auto;text-align:center;min-width:76px}
      .node .ic{margin-bottom:6px}
      .nodeval{font-size:19px;font-weight:780}
      .nodelabel{color:#8fb0c7;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px}
      .wire{flex:1;height:2px;border-radius:2px;margin-bottom:34px;
        background:repeating-linear-gradient(90deg,rgba(127,216,178,.85) 0 7px,transparent 7px 14px);
        animation:flowmove 1.1s linear infinite}
      @keyframes flowmove{to{background-position:14px 0}}
      @media(max-width:640px){.node{min-width:60px}.nodeval{font-size:16px}}
      .strip{margin-top:12px;padding:14px 18px;display:flex;gap:18px;flex-wrap:wrap;
        font-size:13px;color:#a9c2d6}.strip b{color:#f4f8fc}
      .kv{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);
        font-size:14px;color:#cfe0ee}.kv:last-child{border-bottom:none}.kv b{color:#f4f8fc}
      .verdict{border-radius:18px;padding:20px;background:rgba(255,255,255,.06);
        border:1px solid rgba(255,255,255,.12);text-align:center}
      .verdict.yes{border-color:rgba(55,217,154,.55);box-shadow:0 0 34px rgba(55,217,154,.18)}
      .verdictbig{font-size:36px;font-weight:800;margin:6px 0}
      .voicehero{text-align:center;padding:30px 22px}
      .orb{width:118px;height:118px;margin:0 auto 16px;border-radius:50%;
        background:conic-gradient(from 0deg,#37d99a,#62c7ff,#8b5cf6,#37d99a);
        filter:saturate(1.15);animation:spin 7s linear infinite;
        box-shadow:0 0 54px rgba(98,199,255,.38),inset 0 0 34px rgba(255,255,255,.35)}
      @keyframes spin{to{transform:rotate(360deg)}}
      .autogrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px;margin-top:12px}
      .auto{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);
        border-radius:14px;padding:11px 13px;font-size:13.5px;font-weight:600;color:#e6f0f8}
      .auto i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#37d99a;margin-right:9px}
      .links{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
      .links a{color:#bfe3ff;text-decoration:none;font-weight:650;font-size:13.5px;
        background:rgba(98,199,255,.12);border:1px solid rgba(98,199,255,.3);
        padding:9px 14px;border-radius:999px}

      .wrap{border-radius:0;min-height:100dvh;padding:26px}
      .wrap::before,.wrap::after{content:"";position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;pointer-events:none}
      .wrap::before{width:420px;height:420px;background:rgba(55,217,154,.20);top:-160px;left:-120px;animation:drift 14s ease-in-out infinite alternate}
      .wrap::after{width:460px;height:460px;background:rgba(98,199,255,.18);bottom:-200px;right:-140px;animation:drift 18s ease-in-out infinite alternate-reverse}
      @keyframes drift{to{transform:translate(50px,34px) scale(1.12)}}
      .inner{position:relative;z-index:1}
      .clock{font-size:15px;font-weight:800;letter-spacing:.4px}
      .statusline{font-size:14.5px;color:#e6f0f8;font-weight:600}
      .sparkline{width:100%;height:56px;display:block}
      .card,.hero,.panel{transition:transform .25s ease,border-color .25s ease}
      .card:hover,.panel:hover{transform:translateY(-3px);border-color:rgba(127,216,178,.45)}
      nav{position:sticky;top:12px;z-index:5;backdrop-filter:blur(16px)}
      @media(min-width:1020px){
        .inner{padding-left:196px;max-width:1240px}
        nav{position:absolute;left:0;top:128px;flex-direction:column;width:168px;border-radius:22px;padding:8px}
        nav a{padding:11px 15px;font-size:14.5px}
        h1{font-size:40px}.big{font-size:60px}
      }
      @media(max-width:640px){.wrap{padding:16px}nav{overflow-x:auto;flex-wrap:nowrap;max-width:100%}nav a{white-space:nowrap}}
    
      /* iPad landscape: fit Overview on one screen */
      @media(min-width:900px) and (max-height:950px){
        .wrap{padding:18px 22px}
        h1{font-size:32px}.sub{font-size:13px}
        .hero{margin-top:10px;padding:16px 20px}
        .ringwrap,.ring{width:138px;height:138px}
        .ringbig{font-size:34px}
        .big{font-size:42px}
        .sparkline{height:40px}
        .panel{margin-top:9px;padding:13px 18px}
        .flow{margin-top:8px}.wire{margin-bottom:28px}
        .grid{grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:9px;margin-top:9px}
        .card{padding:12px 14px}.ic{width:32px;height:32px;margin-bottom:6px}
        .val{font-size:23px}.strip{margin-top:9px;padding:10px 16px}
        nav{top:104px}
      }

      /* v9 wow layer */
      .wrap{background:
        radial-gradient(900px 500px at 85% -10%,rgba(55,217,154,.20),transparent 60%),
        radial-gradient(800px 520px at -10% 110%,rgba(59,130,246,.22),transparent 60%),
        radial-gradient(600px 400px at 55% 115%,rgba(167,139,250,.16),transparent 60%),
        linear-gradient(160deg,#0a1a33,#071224 55%,#050d1d)}
      .hero,.panel,.card,.strip{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
        box-shadow:0 18px 40px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.09)}
      .hero{position:relative;overflow:hidden}
      .hero:before{content:"";position:absolute;inset:0;pointer-events:none;
        background:radial-gradient(420px 240px at 18% 0%,rgba(55,217,154,.18),transparent 65%)}
      .ring{filter:drop-shadow(0 0 18px rgba(55,217,154,.45))}
      .big,.ringbig{text-shadow:0 4px 24px rgba(55,217,154,.35)}
      nav a{transition:all .2s}
      nav a.on{box-shadow:0 8px 24px rgba(55,217,154,.35)}
      .card{transition:transform .18s,border-color .18s}
      .card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.28)}
      .grid .card:nth-child(1) .ic{background:linear-gradient(135deg,#f59e0b,#f97316)}
      .grid .card:nth-child(2) .ic{background:linear-gradient(135deg,#a78bfa,#7c3aed)}
      .grid .card:nth-child(3) .ic{background:linear-gradient(135deg,#38bdf8,#2563eb)}
      .grid .card:nth-child(4) .ic{background:linear-gradient(135deg,#34d399,#059669)}
      .ic{box-shadow:0 8px 18px rgba(0,0,0,.35)}
      .wire{position:relative;overflow:hidden;background:rgba(255,255,255,.14)}
      .wire:after{content:"";position:absolute;inset:0;width:40%;
        background:linear-gradient(90deg,transparent,#37d99a,transparent);
        animation:flowdash 1.6s linear infinite}
      @keyframes flowdash{from{transform:translateX(-110%)}to{transform:translateX(280%)}}
      .chip{backdrop-filter:blur(10px)}
      .label{opacity:.85}
    
      .wire.idle{opacity:.25}.wire.idle:after{display:none}
      .wire.rev:after{animation-direction:reverse}
      .node.dim{opacity:.45}
    
      /* v13 video-level: Dribbble bento, Tesla panel energy */
      *{font-variant-numeric:tabular-nums}
      h1{font-size:40px;letter-spacing:-1px}
      .eyebrow{color:#37d99a}
      nav a.active{box-shadow:0 10px 28px rgba(55,217,154,.40)}
      @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
      .inner>*{animation:rise .55s ease both}
      .inner>*:nth-child(2){animation-delay:.05s}.inner>*:nth-child(3){animation-delay:.1s}
      .inner>*:nth-child(4){animation-delay:.15s}.inner>*:nth-child(5){animation-delay:.2s}
      .inner>*:nth-child(6){animation-delay:.25s}
      @media(min-width:1020px){
        .inner:has(.flowpanel){display:grid;grid-template-columns:1.12fr .88fr;gap:12px;align-items:stretch}
        .inner:has(.flowpanel)>header,.inner:has(.flowpanel)>nav,.inner:has(.flowpanel)>.strip{grid-column:1/-1}
        .inner:has(.flowpanel)>.hero{grid-row:span 2;margin-top:0;display:flex;align-items:center}
        .inner:has(.flowpanel)>.flowpanel{margin-top:0}
        .inner:has(.flowpanel)>.grid{grid-template-columns:1fr 1fr;margin-top:0}
        .inner:has(.flowpanel) .node{min-width:58px}
        .inner:has(.flowpanel) .nodelabel{font-size:9.5px;letter-spacing:.8px}
        .inner:has(.flowpanel) .nodeval{font-size:16px}
      }
    
      @media(min-width:1020px){
        .inner:has(.flowpanel){padding-left:204px}
        .inner:has(.flowpanel)>.hero{grid-column:1}
        .inner:has(.flowpanel)>nav{left:0;width:176px}
      }
    
      @media(min-width:1020px){
        .inner:has(.flowpanel){padding-left:0;grid-template-columns:176px 1.05fr .92fr}
        .inner:has(.flowpanel)>header{grid-column:2/-1}
        .inner:has(.flowpanel)>nav{position:static;grid-column:1;grid-row:2/span 3;width:auto;align-self:start;flex-direction:column;border-radius:22px;padding:8px}
        .inner:has(.flowpanel)>.hero{grid-column:2;grid-row:2/span 2}
        .inner:has(.flowpanel)>.flowpanel{grid-column:3;grid-row:2}
        .inner:has(.flowpanel)>.grid{grid-column:3;grid-row:3}
        .inner:has(.flowpanel)>.strip{grid-column:2/-1}
      }
    
      .inner{transition:opacity .17s ease,transform .17s ease}
      .inner.leaving{opacity:0;transform:translateX(-16px) scale(.995)}
      @media(min-width:1020px){
        .inner:has(.flowpanel){min-height:calc(100dvh - 52px);grid-template-rows:auto 1fr auto auto}
        .inner:has(.flowpanel)>.hero{align-items:center}
        .inner:has(.flowpanel) .ringwrap,.inner:has(.flowpanel) .ring{width:196px;height:196px}
        .inner:has(.flowpanel) .sparkline{height:72px}
        .inner:has(.flowpanel)>.grid .card{display:flex;flex-direction:column;justify-content:center}
        .inner:has(.flowpanel)>.flowpanel{display:flex;flex-direction:column;justify-content:center}
      }
    
      nav a{display:flex;align-items:center;gap:10px}
      .navic{display:inline-flex}.navic .ic{width:26px;height:26px;border-radius:8px;margin:0;background:rgba(255,255,255,.07)}
      .navic .ic svg{width:15px;height:15px}
      nav a.active .ic{background:rgba(6,37,26,.18);color:#06251a;border-color:transparent}
      .card:before{content:"";position:absolute;top:0;left:18px;right:18px;height:2px;border-radius:2px;
        background:linear-gradient(90deg,transparent,rgba(127,216,178,.65),transparent)}
      .wrap[data-view="octopus"]{background:radial-gradient(800px 480px at 90% -10%,rgba(167,139,250,.24),transparent 60%),radial-gradient(700px 500px at -10% 110%,rgba(98,199,255,.18),transparent 60%),linear-gradient(160deg,#0a1a33,#071224 55%,#050d1d)}
      .wrap[data-view="cars"]{background:radial-gradient(800px 480px at 90% -10%,rgba(56,189,248,.24),transparent 60%),radial-gradient(700px 500px at -10% 110%,rgba(55,217,154,.16),transparent 60%),linear-gradient(160deg,#0a1a33,#071224 55%,#050d1d)}
      .wrap[data-view="voice"]{background:radial-gradient(800px 520px at 50% -10%,rgba(139,92,246,.28),transparent 60%),radial-gradient(700px 500px at 50% 115%,rgba(98,199,255,.18),transparent 60%),linear-gradient(160deg,#0a1a33,#071224 55%,#050d1d)}
      .orb{position:relative}
      .orb:after{content:"";position:absolute;inset:-22px;border-radius:50%;border:1px solid rgba(167,139,250,.45);
        animation:orbring 2.6s ease-out infinite}
      @keyframes orbring{from{transform:scale(.82);opacity:.9}to{transform:scale(1.18);opacity:0}}
      .auto{transition:transform .2s}.auto:hover{transform:translateY(-2px)}
      .verdict.yes{animation:verdictglow 2.4s ease-in-out infinite alternate}
      @keyframes verdictglow{from{box-shadow:0 0 18px rgba(55,217,154,.14)}to{box-shadow:0 0 42px rgba(55,217,154,.34)}}
    
      .hero{position:relative}
      .hero:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
        background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.07) 48%,transparent 62%);
        background-size:250% 100%;animation:sheen 7s ease-in-out infinite}
      @keyframes sheen{0%,55%{background-position:120% 0}85%,100%{background-position:-60% 0}}
      .ringfg{transition:stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)}
      .clock{font-variant-numeric:tabular-nums;min-width:74px;text-align:center}
      @media(min-width:1020px){.strip{font-size:15px;padding:16px 20px}.tilevalue{font-size:30px}}
    
      .inner.leaving-back{opacity:0;transform:translateX(16px) scale(.995)}
      .wrap:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;
        background-image:radial-gradient(1.5px 1.5px at 12% 22%,rgba(255,255,255,.5),transparent 60%),
        radial-gradient(1px 1px at 78% 14%,rgba(255,255,255,.45),transparent 60%),
        radial-gradient(1.5px 1.5px at 64% 78%,rgba(160,220,255,.4),transparent 60%),
        radial-gradient(1px 1px at 30% 86%,rgba(255,255,255,.35),transparent 60%),
        radial-gradient(1.5px 1.5px at 90% 58%,rgba(127,216,178,.4),transparent 60%);
        animation:twinkle 5s ease-in-out infinite alternate}
      @keyframes twinkle{from{opacity:.28}to{opacity:.6}}
      h1{background:linear-gradient(92deg,#fff 20%,#a7f3d0 55%,#7dd3fc);-webkit-background-clip:text;
        background-clip:text;color:transparent}
      .card,.flowpanel,.hero,.strip{backdrop-filter:blur(22px) saturate(1.35)}
      .tilevalue,.herovalue,.ringbig{text-shadow:0 0 26px rgba(98,199,255,.28)}
    
      /* Tesla / EcoFlow / Anker Solix direction */
      .wrap{background:radial-gradient(900px 520px at 85% -10%,rgba(45,212,191,.14),transparent 60%),linear-gradient(165deg,#10151d,#0a0e14 60%,#070a0f)!important}
      .card,.hero,.flowpanel,.strip{background:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.025));border-color:rgba(255,255,255,.09);border-radius:22px}
      h1{background:linear-gradient(92deg,#fff,#cbd5e1);-webkit-background-clip:text;background-clip:text}
      nav a.active{background:#f1f5f9;color:#0b0e13;box-shadow:0 8px 24px rgba(255,255,255,.18)}
      nav a.active .ic{background:rgba(11,14,19,.08);color:#0b0e13}
      .flowpanel{background:radial-gradient(420px 220px at 50% 0%,rgba(45,212,191,.12),transparent 65%),linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.025))}
      .fnode .fic{border-radius:50%;width:52px;height:52px}
      .ringbig{font-weight:800;letter-spacing:-2px}
      .chip{border-radius:999px;background:rgba(255,255,255,.06)}
      .eyebrow{color:#2dd4bf;letter-spacing:2.2px}
    
      .housepanel{position:relative;border-radius:18px;overflow:hidden;margin:10px 0 14px;
        border:1px solid rgba(255,255,255,.1);background:#101b2c}
      .housepanel img{width:100%;height:230px;object-fit:cover;object-position:center 42%;display:block}
      .housepanel:after{content:"";position:absolute;inset:0;
        background:linear-gradient(180deg,rgba(7,10,15,.18),transparent 35%,transparent 62%,rgba(7,10,15,.55))}
      .callout{position:absolute;z-index:2;font-size:12px;font-weight:650;color:#e8f2fb;
        background:rgba(8,13,20,.72);border:1px solid rgba(45,212,191,.45);border-radius:999px;
        padding:6px 11px;backdrop-filter:blur(8px)}
      .callout b{color:#2dd4bf;font-variant-numeric:tabular-nums}
      .co-solar{top:12px;right:12px}.co-house{top:12px;left:12px}
      .co-batt{bottom:12px;left:12px}.co-grid{bottom:12px;right:12px}
      @media(min-width:1020px){.housepanel img{height:250px}}
    
      .herohouse{position:relative;overflow:hidden;min-height:340px}
      .heroimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%}
      .herohouse:before{content:"";position:absolute;inset:0;z-index:1;
        background:linear-gradient(90deg,rgba(7,10,15,.88) 0%,rgba(7,10,15,.62) 46%,rgba(7,10,15,.08) 78%),
        linear-gradient(0deg,rgba(7,10,15,.72),transparent 55%)}
      .herohouse>*{position:relative;z-index:2}
      .herohouse .heroring{background:rgba(8,13,20,.55);border:1px solid rgba(45,212,191,.35);
        border-radius:50%;backdrop-filter:blur(10px);padding:6px}
      .herohouse .big{font-size:64px}
      @media(min-width:1020px){.herohouse{min-height:420px}.housepanel img{height:170px}}
    
      .herohouse>.heroimg{position:absolute!important;inset:0;z-index:0}
      .herohouse>.heroring,.herohouse>.heroinfo{position:relative;z-index:3}
    
      .wrap[data-view="overview"]{background:
        linear-gradient(180deg,rgba(5,8,13,.62),rgba(5,8,13,.38) 34%,rgba(5,8,13,.78) 82%),
        url("https://stewykes-source.github.io/ha-new-era-card/house-hires.jpg") center 38%/cover no-repeat!important}
      .wrap[data-view="overview"] .herohouse{background:transparent;border-color:rgba(255,255,255,.14)}
      .wrap[data-view="overview"] .heroimg{opacity:.0}
      .wrap[data-view="overview"] .card,.wrap[data-view="overview"] .flowpanel,
      .wrap[data-view="overview"] .strip{background:rgba(8,13,20,.62);backdrop-filter:blur(18px) saturate(1.3)}
      .wrap[data-view="overview"] nav{background:rgba(8,13,20,.55);backdrop-filter:blur(18px);border-radius:20px;padding:10px}
    
      .solixflow{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
      .sf{fill:none;stroke:rgba(255,255,255,.16);stroke-width:3;stroke-linecap:round}
      .sf.on{stroke:#2dd4bf;stroke-dasharray:2 14;animation:sfdash 1s linear infinite;
        filter:drop-shadow(0 0 6px rgba(45,212,191,.8))}
      .sf.on.rev{animation-direction:reverse}
      @keyframes sfdash{to{stroke-dashoffset:-16}}
      .sfdot{fill:#2dd4bf;filter:drop-shadow(0 0 8px rgba(45,212,191,.9))}
      .co-batt2{bottom:16px;left:16px;z-index:4}
      .herohouse .callout{z-index:4}
    
      .herohouse{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-end;
        gap:10px;padding:22px;text-align:center}
      .herohouse>.callout{position:absolute!important}
      .herohouse>.solixflow{position:absolute!important}
      .herohouse>.heroinfo{width:100%;max-width:520px}
      .herohouse .big{font-size:52px}
      .herohouse .row{justify-content:center;gap:22px}
      .co-solar{top:14px;right:14px;left:auto}
      .co-grid{bottom:14px;right:14px;left:auto}
      .co-batt2{bottom:14px;left:14px;right:auto}
    
      .stage{position:relative;height:calc(100dvh - 190px);min-height:520px}
      .pin{position:absolute;z-index:5;display:flex;align-items:center;gap:10px;
        background:rgba(8,13,20,.68);border:1px solid rgba(45,212,191,.45);color:#fff;
        border-radius:999px;padding:10px 16px 10px 10px;text-decoration:none;
        backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 30px rgba(0,0,0,.45);
        transition:transform .15s,border-color .15s}
      .pin:hover,.pin:active{transform:scale(1.05);border-color:#2dd4bf}
      .pin span{display:flex;flex-direction:column;font-size:12px;color:#c7d6e2;line-height:1.25}
      .pin b{font-size:16px;color:#fff;white-space:nowrap}
      .pin-solar{top:4%;right:8%}.pin-house{top:38%;left:44%}
      .pin-batt{bottom:18%;left:4%}.pin-grid{bottom:22%;right:3%}
      .pin-car{bottom:6%;right:10%}.pin-money{top:6%;left:4%}
      .pin-voice{top:24%;left:3%}
      .stage-ring{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);z-index:4;
        background:rgba(8,13,20,.55);border-radius:50%;backdrop-filter:blur(10px)}
      .dock{position:absolute;left:50%;bottom:0;transform:translateX(-50%);z-index:5;
        display:flex;gap:26px;white-space:nowrap;background:rgba(8,13,20,.68);
        border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:12px 24px;
        font-size:13px;color:#c7d6e2;backdrop-filter:blur(14px)}
      .dock b{color:#fff}
      .family{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);z-index:6;display:flex;gap:18px;
        padding:12px 20px 10px;border-radius:26px;background:rgba(6,14,24,.55);border:1px solid rgba(255,255,255,.14);
        backdrop-filter:blur(14px) saturate(1.3);box-shadow:0 18px 40px rgba(0,0,0,.45)}
      .person{text-align:center;width:72px;transition:all .5s}
      .avatar{position:relative;width:52px;height:52px;margin:0 auto;border-radius:50%;display:grid;place-items:center;
        font-size:19px;font-weight:800;color:#fff;background:linear-gradient(145deg,var(--pc),rgba(10,20,35,.9));
        border:2px solid rgba(255,255,255,.35)}
      .person.home .avatar{border-color:var(--pc);box-shadow:0 0 0 4px color-mix(in srgb,var(--pc) 25%,transparent),0 0 26px var(--pc);animation:homepulse 2.4s infinite}
      @keyframes homepulse{50%{box-shadow:0 0 0 8px color-mix(in srgb,var(--pc) 12%,transparent),0 0 34px var(--pc)}}
      .person.away{opacity:.42;filter:grayscale(.75)}
      .homedot{position:absolute;right:-1px;bottom:-1px;width:15px;height:15px;border-radius:50%;background:#37d99a;border:3px solid #081826}
      .pname{margin-top:6px;font-size:13px;font-weight:750;color:#fff}
      .pzone{font-size:10.5px;font-weight:650;color:#b9cfdf;white-space:nowrap}
      .person.home .pzone{color:#7fd8b2}
      @media(max-width:760px){.family{gap:10px;padding:9px 12px;bottom:58px}.person{width:58px}.avatar{width:42px;height:42px;font-size:16px}}

      @media(max-width:760px){.dock{gap:12px;font-size:11px;padding:10px 14px;max-width:96%;overflow:auto}
        .pin b{font-size:13px}.pin-house{left:34%}}
    
      .card,.panel,.hero,.strip{background:transparent!important;border:none!important;
        box-shadow:none!important;backdrop-filter:none!important}
      .card{border-top:1px solid rgba(255,255,255,.14)!important;border-radius:0!important;
        padding:18px 6px!important}
      .panel{border-top:1px solid rgba(255,255,255,.14)!important;border-radius:0!important;
        padding:18px 6px!important}
      .hero{padding:10px 6px!important}
      .grid{gap:8px 28px!important}
    
      .pin-solar{top:10%;right:5%;left:auto}
      .pin-house{top:44%;left:54%}
      .pin-batt{top:60%;left:2%;bottom:auto}
      .pin-grid{bottom:18%;right:3%;top:auto}
      .pin-car{top:40%;right:4%;bottom:auto}
      .pin-money{top:3%;left:3%}
      .pin-voice{top:22%;left:3%}
      .pin{font-size:14px}
      .pin b{font-size:18px}
    
      .stage{aspect-ratio:1.6;height:auto;max-height:calc(100dvh - 185px);
        width:min(100%,calc((100dvh - 185px)*1.6));margin:0 auto;border-radius:24px;overflow:hidden;
        background:url("https://stewykes-source.github.io/ha-new-era-card/house-wide.jpg") center/cover no-repeat}
      .wrap[data-view="overview"]{background:linear-gradient(160deg,#060b12,#0a1622 60%,#060b12)!important}
      .pin-solar{top:16%;right:auto;left:52%}
      .pin-house{top:60%;left:40%}
      .pin-batt{top:66%;left:8%}
      .pin-car{top:42%;right:auto;left:63%}
      .pin-grid{bottom:6%;right:4%}
      .pin-money{top:4%;left:3%}
      .pin-voice{top:22%;left:3%}
      .stage-ring{bottom:5%}
    
      .pin-batt{padding:14px 20px 14px 14px}
      .pin-batt b{font-size:22px}
      .pin-batt span{font-size:13px}
    
      nav{display:none!important}
      .inner{padding-left:0!important;max-width:1240px}
      .pin-system{top:4%;right:3%;left:auto}
      .backpill{display:inline-flex;margin:14px 0 2px;background:rgba(8,13,20,.68);
        border:1px solid rgba(45,212,191,.45);color:#fff;border-radius:999px;
        padding:9px 18px;text-decoration:none;font-weight:700;font-size:14px}
    
      .battlayout{display:grid;grid-template-columns:340px 1fr;gap:44px;align-items:center;margin-top:26px}
      @media(max-width:800px){.battlayout{grid-template-columns:1fr;justify-items:center}}
      .battunit{position:relative;width:300px;height:460px;border-radius:36px;overflow:hidden;
        background:linear-gradient(180deg,#131c28,#0b1119);border:1px solid rgba(45,212,191,.35);
        box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08)}
      .battunit:before{content:"";position:absolute;top:-14px;left:50%;transform:translateX(-50%);
        width:110px;height:28px;border-radius:14px;background:#131c28;border:1px solid rgba(45,212,191,.35)}
      .battfill{position:absolute;left:0;right:0;bottom:0;
        background:linear-gradient(180deg,rgba(45,212,191,.85),rgba(16,140,120,.55));
        transition:height .8s ease}
      .battunit-in{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;
        align-items:center;justify-content:center;gap:6px;text-align:center}
      .battpct{font-size:96px;font-weight:800;letter-spacing:-.04em;line-height:1;
        text-shadow:0 4px 30px rgba(0,0,0,.6)}
      .battvolts{font-size:22px;font-weight:700;color:#c8f7ee}
      .battstat{font-size:14px;color:#e6fff9;background:rgba(8,13,20,.55);
        border:1px solid rgba(45,212,191,.4);border-radius:999px;padding:7px 16px;margin-top:10px}
      .battinfo .big{font-size:84px}
      .floorbar{position:relative;height:12px;border-radius:99px;background:rgba(255,255,255,.12);margin:18px 0 10px}
      .floorbar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;
        background:linear-gradient(90deg,#2dd4bf,#7df0d8)}
      .floorbar em{position:absolute;top:-5px;width:3px;height:22px;background:#fbbf24;border-radius:2px}
      .battrows{margin-top:22px}
      .guardchips{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}
      .guardchips span{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);
        border-radius:999px;padding:8px 15px;font-size:13.5px;font-weight:650;color:#dbe7f2}
    
      .panelunit{position:relative;width:100%;max-width:340px;height:460px;border-radius:36px;overflow:hidden;
        background:linear-gradient(160deg,#16263e,#0a1424);border:1px solid rgba(251,191,36,.4);
        box-shadow:0 30px 80px rgba(0,0,0,.55)}
      .panelgrid{position:absolute;inset:18px;display:grid;grid-template-columns:repeat(4,1fr);
        grid-template-rows:repeat(6,1fr);gap:8px;opacity:.55}
      .panelgrid i{border-radius:8px;background:linear-gradient(150deg,#274b7a,#12263f);
        border:1px solid rgba(147,197,253,.35)}
      .panel-in{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;
        align-items:center;justify-content:center;gap:10px}
      .unitw{font-size:40px;font-weight:700}
    
      .solarlayout{display:grid;grid-template-columns:480px 1fr;gap:44px;align-items:center;margin-top:24px}
      @media(max-width:900px){.solarlayout{grid-template-columns:1fr}}
      .roofs{display:flex;flex-direction:column;gap:18px}
      .roof{border-radius:28px;padding:22px 24px;background:linear-gradient(160deg,#16263e,#0a1424);
        border:1px solid rgba(251,191,36,.4);box-shadow:0 24px 60px rgba(0,0,0,.5)}
      .roofhead{display:flex;justify-content:space-between;align-items:baseline}
      .roofhead span{font-size:19px;font-weight:750}
      .roofhead b{font-size:38px;font-weight:800;letter-spacing:-.03em}
      .roofsub{color:#9fb3c8;font-size:13.5px;margin:2px 0 14px}
      .roofgrid{display:grid;gap:8px}
      .roofgrid i{height:52px;border-radius:9px;background:linear-gradient(150deg,#2b5588,#12263f);
        border:1px solid rgba(147,197,253,.4)}
      .splitbar{height:12px;border-radius:99px;background:rgba(251,191,36,.35);overflow:hidden;margin:16px 0 10px}
      .splitbar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#fbbf24);border-radius:99px}
    
      .priceunit{width:340px;height:460px;border-radius:36px;display:flex;flex-direction:column;
        align-items:center;justify-content:center;gap:14px;text-align:center;
        background:linear-gradient(180deg,#1d1430,#0d0a1c);border:1px solid rgba(167,139,250,.45);
        box-shadow:0 30px 80px rgba(0,0,0,.55)}
      .priceunit .battpct{font-size:88px}
      .verdictline{font-weight:750;font-size:16px;border-radius:999px;padding:9px 18px;
        background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18)}
      .verdictline.yes{color:#6ee7b7;border-color:rgba(110,231,183,.5)}
      .carslayout{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:26px}
      @media(max-width:800px){.carslayout{grid-template-columns:1fr}}
      .carunit{position:relative;height:420px;border-radius:36px;overflow:hidden;
        background:linear-gradient(180deg,#0f2233,#0a1420);border:1px solid rgba(56,189,248,.4);
        box-shadow:0 30px 80px rgba(0,0,0,.55)}
      .carfill{position:absolute;left:0;right:0;bottom:0;
        background:linear-gradient(180deg,rgba(56,189,248,.75),rgba(14,116,180,.45));transition:height .8s ease}
      .carname{font-size:21px;font-weight:750;text-shadow:0 2px 16px rgba(0,0,0,.6)}
      .carrows{margin-top:26px}
    
      .carimg{width:88%;max-height:190px;object-fit:contain;margin:14px 0 4px;
        filter:drop-shadow(0 24px 28px rgba(0,0,0,.55))}
      .carunit .battpct{font-size:72px}
    
      .carchips{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:16px;padding:0 18px}
      .carchips span{background:rgba(8,13,20,.6);border:1px solid rgba(255,255,255,.22);
        border-radius:999px;padding:6px 13px;font-size:13px;font-weight:650}
      .carunit{height:500px}
    
      .barryunit,.sysunit{width:340px;height:460px;border-radius:36px;display:flex;flex-direction:column;
        align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px;box-sizing:border-box;
        background:linear-gradient(180deg,#1a1735,#0c0a20);border:1px solid rgba(129,140,248,.45);
        box-shadow:0 30px 80px rgba(0,0,0,.55)}
      .sysunit{background:linear-gradient(180deg,#12202e,#0a141e);border-color:rgba(45,212,191,.4)}
      .bigorb{width:150px;height:150px}
      .orbbtn{animation:none;border:0;cursor:pointer;color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
      .orbbtn:active{transform:scale(.97)}
      .orbmic{font-size:34px;line-height:1}
      .orbtap{font-size:13px;font-weight:700;letter-spacing:.04em}
      .syspct{font-size:56px}
      .askrows{margin-top:8px}
      .ontext{color:#6ee7b7}
      .syslinks{margin-top:22px;display:flex;gap:10px;flex-wrap:wrap}

      /* ===== v49 full light glass redesign (Dashboard V22 reference) ===== */
      .wrap{color:#17352a!important;background:
        radial-gradient(760px 460px at 8% -10%,rgba(167,243,208,.55),transparent 62%),
        radial-gradient(820px 520px at 105% 0%,rgba(254,215,170,.55),transparent 62%),
        linear-gradient(118deg,#dff3e4 0%,#eef6ec 38%,#f7efdd 72%,#f3e7d3 100%)!important}
      .wrap::before,.wrap::after{display:none!important}
      .inner{padding-left:96px!important;max-width:1280px}
      h1{background:none!important;-webkit-background-clip:initial;background-clip:initial;
        color:#123c2c!important;font-weight:800}
      h1 .accent{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:600;color:#e07840}
      .eyebrow{color:#0e8a5f!important}
      .sub,.note{color:#5d7268!important}
      .label{color:#71857b!important}
      .chip{background:rgba(255,255,255,.72)!important;border:1px solid rgba(18,60,44,.10)!important;
        color:#17352a;box-shadow:0 6px 18px rgba(18,60,44,.08);backdrop-filter:blur(12px)}
      .chip.live i{background:#10b981}
      /* floating dark-green pill rail */
      nav{display:flex!important;position:absolute!important;left:20px;top:50%;transform:translateY(-50%);
        flex-direction:column;align-items:center;gap:8px;width:60px;margin:0!important;padding:14px 8px!important;
        background:linear-gradient(180deg,#123c2c,#0c2b20)!important;border:1px solid rgba(255,255,255,.25)!important;
        border-radius:999px!important;box-shadow:0 22px 44px rgba(12,43,32,.35);z-index:30;backdrop-filter:none}
      nav a{display:grid;place-items:center;width:44px;height:44px;padding:0!important;border-radius:50%!important;
        color:#cfe8da!important;transition:all .25s ease}
      nav a:hover{background:rgba(255,255,255,.14);color:#fff!important;transform:scale(1.06)}
      nav a.active{background:radial-gradient(circle at 35% 30%,#a7f3d0,#34d399)!important;color:#0c2b20!important;
        box-shadow:0 0 0 4px rgba(52,211,153,.25),0 0 26px rgba(52,211,153,.75);transform:scale(1.08)}
      .navlabel{display:none}
      .navic .ic{width:24px;height:24px;background:transparent!important;border:none!important;box-shadow:none!important;color:inherit!important;margin:0}
      .navic .ic svg{width:21px;height:21px}
      .backpill{background:rgba(255,255,255,.78)!important;border:1px solid rgba(18,60,44,.12)!important;
        color:#123c2c!important;box-shadow:0 8px 20px rgba(18,60,44,.10);backdrop-filter:blur(12px)}
      /* glass cards everywhere */
      .card,.panel,.hero,.strip,.battinfo,.roof,.battunit,.carunit,.barryunit{
        background:linear-gradient(155deg,rgba(255,255,255,.88),rgba(255,255,255,.58))!important;
        border:1px solid rgba(255,255,255,.85)!important;border-radius:24px!important;
        box-shadow:0 18px 42px rgba(18,60,44,.13),inset 0 1px 0 #fff!important;
        backdrop-filter:blur(16px) saturate(1.25);color:#17352a}
      .battinfo{padding:26px 30px}
      .card:hover,.panel:hover,.roof:hover{transform:translateY(-4px)}
      .big,.battpct,.val,.ringbig{color:#123c2c;text-shadow:none!important}
      .big span{color:#71857b}
      .kv{color:#476154!important;border-bottom:1px solid rgba(18,60,44,.09)!important}
      .kv b{color:#123c2c!important}
      .guardchips span,.carchips span{background:rgba(255,255,255,.8)!important;
        border:1px solid rgba(18,60,44,.12)!important;color:#24503d!important;
        box-shadow:0 5px 14px rgba(18,60,44,.07)}
      .row{color:#476154}
      .floorbar,.splitbar,.bar{height:14px!important;background:rgba(18,60,44,.10)!important;
        box-shadow:inset 0 2px 5px rgba(18,60,44,.12)}
      .floorbar i{background:linear-gradient(90deg,#34d399,#0e8a5f)!important;border-radius:99px}
      .floorbar em{background:#e07840!important}
      .splitbar{background:rgba(224,120,64,.28)!important}
      .splitbar i{background:linear-gradient(90deg,#f2a65a,#e07840)!important}
      .fill{background:linear-gradient(90deg,#34d399,#0e8a5f)!important}
      /* units */
      .battunit:before{background:#fff!important;border-color:rgba(18,60,44,.14)!important}
      .battfill{background:linear-gradient(180deg,rgba(110,231,183,.95),rgba(14,138,95,.75))!important}
      .battvolts{color:#0e8a5f!important}
      .battstat{background:rgba(255,255,255,.85)!important;border:1px solid rgba(18,60,44,.12)!important;color:#24503d!important}
      .priceunit,.sysunit{background:linear-gradient(165deg,#174733,#0c2b20)!important;
        border:1px solid rgba(255,255,255,.3)!important;border-radius:28px!important;
        box-shadow:0 26px 56px rgba(12,43,32,.38)!important;color:#eafff3}
      .priceunit .battpct,.sysunit .battpct{color:#fff}
      .priceunit .label,.sysunit .label{color:#9fd8bd!important}
      .priceunit .battstat,.sysunit .battstat{background:rgba(255,255,255,.12)!important;color:#eafff3!important;border-color:rgba(255,255,255,.25)!important}
      .verdictline{background:rgba(255,255,255,.12)!important;border-color:rgba(255,255,255,.28)!important;color:#eafff3}
      .verdictline.yes{color:#6ee7b7!important;border-color:rgba(110,231,183,.6)!important}
      .roofhead span{color:#123c2c}.roofhead b{color:#0e8a5f}
      .roofsub{color:#71857b}
      .roofgrid i{background:linear-gradient(150deg,#2f6b4f,#123c2c)!important;border-color:rgba(167,243,208,.5)!important;border-radius:10px}
      .carfill{background:linear-gradient(180deg,rgba(253,186,116,.9),rgba(224,120,64,.55))!important}
      .carname{color:#123c2c;text-shadow:none}
      .carimg{filter:drop-shadow(0 20px 22px rgba(18,60,44,.28))}
      .orb{background:conic-gradient(from 0deg,#34d399,#a7f3d0,#f2a65a,#34d399)!important;
        box-shadow:0 18px 44px rgba(14,138,95,.35),inset 0 0 30px rgba(255,255,255,.55)!important}
      .ontext{color:#0e8a5f!important}
      .links a,.syslinks a{background:#123c2c!important;border:none!important;color:#eafff3!important;
        box-shadow:0 10px 22px rgba(12,43,32,.28)}
      .ic{box-shadow:0 8px 18px rgba(18,60,44,.14)!important}
      .ic.amber{color:#e07840}.ic.blue{color:#0e8a5f}.ic.green{color:#0e8a5f}.ic.violet{color:#e07840}
      /* overview stage in glass frame, frosted pins */
      .stage{border:7px solid rgba(255,255,255,.72);border-radius:30px!important;
        box-shadow:0 30px 70px rgba(18,60,44,.28),inset 0 0 0 1px rgba(18,60,44,.12);margin-top:16px}
      .pin{background:rgba(255,255,255,.84)!important;border:1px solid rgba(255,255,255,.95)!important;
        color:#123c2c!important;box-shadow:0 14px 32px rgba(18,60,44,.24)!important;
        backdrop-filter:blur(14px) saturate(1.3)}
      .pin:hover,.pin:active{border-color:#34d399!important}
      .pin span{color:#5d7268!important}.pin b{color:#123c2c!important}
      .pin .ic{background:linear-gradient(145deg,#d1fae5,#a7f3d0)!important;border:none!important;color:#0c2b20!important}
      .sf{stroke:rgba(255,255,255,.45)}
      .sf.on{stroke:#34d399;filter:drop-shadow(0 0 6px rgba(52,211,153,.9))}
      .sfdot{fill:#34d399}
      .family{background:rgba(255,255,255,.84)!important;border:1px solid rgba(255,255,255,.95)!important;
        box-shadow:0 18px 40px rgba(18,60,44,.22)!important}
      .pname{color:#123c2c!important}.pzone{color:#71857b!important}
      .person.home .pzone{color:#0e8a5f!important}
      .homedot{border-color:#fff!important}
      .dock{background:rgba(255,255,255,.86)!important;border:1px solid rgba(255,255,255,.95)!important;
        color:#5d7268!important;box-shadow:0 16px 36px rgba(18,60,44,.20)!important}
      .dock b{color:#123c2c!important}
      /* staggered entrances + wipe */
      .battlayout>*,.solarlayout>*,.carslayout>*{animation:rise .6s cubic-bezier(.22,1,.36,1) both}
      .battlayout>*:nth-child(2),.solarlayout>*:nth-child(2),.carslayout>*:nth-child(2){animation-delay:.12s}
      .kv{animation:rise .5s ease both}
      .kv:nth-child(2){animation-delay:.05s}.kv:nth-child(3){animation-delay:.1s}
      .kv:nth-child(4){animation-delay:.15s}.kv:nth-child(5){animation-delay:.2s}.kv:nth-child(6){animation-delay:.25s}
      .wipe{position:absolute;inset:-10% -30%;z-index:40;pointer-events:none;
        background:linear-gradient(100deg,#0c2b20 55%,#174733 78%,rgba(23,71,51,0));
        border-radius:0 50% 50% 0/0 100% 100% 0}
      .wipe-in{animation:wipeIn .19s ease-in both}
      .wipe-out{animation:wipeOut .48s cubic-bezier(.22,1,.36,1) both}
      @keyframes wipeIn{from{transform:translateX(-105%)}to{transform:translateX(-12%)}}
      @keyframes wipeOut{from{transform:translateX(-12%)}to{transform:translateX(105%)}}
      @media(max-width:760px){.inner{padding-left:76px!important}nav{left:10px;width:52px}
        nav a{width:38px;height:38px}.battinfo{padding:20px}}

      /* ===== v50 Overview light/fit fixes ===== */
      /* earlier .wrap[data-view="overview"] rules used !important at higher
         specificity than v49's .wrap, so Overview stayed dark — match it */
      .wrap[data-view="overview"]{color:#17352a!important;background:
        radial-gradient(760px 460px at 8% -10%,rgba(167,243,208,.55),transparent 62%),
        radial-gradient(820px 520px at 105% 0%,rgba(254,215,170,.55),transparent 62%),
        linear-gradient(118deg,#dff3e4 0%,#eef6ec 38%,#f7efdd 72%,#f3e7d3 100%)!important}
      .wrap[data-view="overview"] h1{color:#123c2c!important}
      .wrap[data-view="overview"] .sub{color:#5d7268!important}
      .wrap[data-view="overview"] .eyebrow{color:#0e8a5f!important}
      /* stage fits viewport incl. header, wrap padding and frame border */
      .stage{width:min(100%,calc((100dvh - 262px)*1.6))!important;
        max-height:calc(100dvh - 262px)!important;min-height:0!important;margin:14px auto 0!important}
      .dock{bottom:14px!important;max-width:calc(100% - 28px);flex-wrap:wrap;justify-content:center;
        white-space:normal;text-align:center}
      .family{bottom:82px!important}
      .pin-grid{bottom:17%!important;right:5%!important;top:auto!important}
      @media(max-width:760px){.stage{width:100%!important;max-height:none!important}
        .family{bottom:96px!important}.dock{gap:6px 14px}}

      /* ===== v51 Life360/dock overlap fix =====
         Dock forced to one compact row: 10px pad + ~15px line + border
         = ~37px tall, bottom:14px, so its top sits 51px above stage base.
         Family bottom:64px gives a 13px clear gap. Compact family card
         (~91px) tops out 155px above base; House pin lifted to top:55%
         keeps >=13px clear of it down to 768px-tall landscape. */
      .dock{bottom:14px!important;flex-wrap:nowrap!important;white-space:nowrap!important;
        gap:20px;padding:10px 20px;font-size:12.5px;line-height:1.2}
      .family{bottom:64px!important;gap:14px;padding:9px 16px 8px;border-radius:22px}
      .person{width:64px}
      .avatar{width:44px;height:44px;font-size:16px}
      .pname{margin-top:4px;font-size:12px;line-height:1.2}
      .pzone{font-size:10px;line-height:1.2}
      .pin-house{top:55%!important;left:40%!important}
      @media(max-width:760px){
        .family{bottom:104px!important;gap:8px;padding:8px 10px}
        .person{width:54px}.avatar{width:38px;height:38px;font-size:14px}
        .dock{flex-wrap:wrap!important;white-space:normal!important;gap:6px 12px;
          padding:8px 12px;font-size:11px}
        .pin-house{top:48%!important;left:34%!important}}
            </style>`;
    this.shadowRoot.innerHTML = css + `<div class="wrap" data-view="${view}"><div class="inner">${body}</div></div>`;
    if (this._wipeOut) { this._wipeOut = false;
      const w=document.createElement("div"); w.className="wipe wipe-out";
      this.shadowRoot.querySelector(".wrap")?.appendChild(w);
      setTimeout(()=>w.remove(), 520); }
    if (this._countView !== view) { this._countView = view;
      this.shadowRoot.querySelectorAll(".battpct,.big,.roofhead b,.val").forEach(el=>{
        const m = el.textContent.trim().match(/^(-?\d[\d,]*(?:\.\d+)?)/); if(!m) return;
        const target=parseFloat(m[1].replace(/,/g,"")); if(!isFinite(target)||target===0) return;
        const dec=(m[1].split(".")[1]||"").length, suffix=el.textContent.trim().slice(m[1].length);
        const t0=performance.now(), dur=750;
        const step=(t)=>{ const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3);
          if(el.isConnected) el.textContent=(target*e).toLocaleString("en-GB",{minimumFractionDigits:dec,maximumFractionDigits:dec})+suffix;
          if(k<1 && el.isConnected) requestAnimationFrame(step); };
        requestAnimationFrame(step); }); }
    if (!this._tick) this._tick = setInterval(() => {
      const el = this.shadowRoot?.querySelector(".clock");
      if (el) el.textContent = new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
      const cd = this.shadowRoot?.querySelector(".countdown");
      if (cd) { const d=new Date(); const mins=30-(d.getMinutes()%30); cd.textContent = "Next rate in "+mins+" min"; }
    }, 1000);
    const wrapEl = this.shadowRoot.querySelector(".wrap");
    if (wrapEl) { let tx=null;
      wrapEl.addEventListener("touchstart", e=>{tx=e.touches[0].clientX;}, {passive:true});
      wrapEl.addEventListener("touchend", e=>{ if(tx===null) return; const dx=e.changedTouches[0].clientX-tx; tx=null;
        if (Math.abs(dx)<70) return;
        const order=["overview","solar","battery","octopus","cars","voice","system"];
        const i=order.indexOf(this._view); const j=i+(dx<0?1:-1);
        if (j<0||j>=order.length) return;
        const link=this.shadowRoot.querySelector(`nav a[data-view="${order[j]}"]`);
        if (link) link.click();
      }, {passive:true});
    }
    this.shadowRoot.querySelectorAll("a[data-view]").forEach(a => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const v = a.getAttribute("data-view");
        if (v === this._view) return;
        const inner = this.shadowRoot.querySelector(".inner");
        const wrap0 = this.shadowRoot.querySelector(".wrap");
        if (wrap0) { const w=document.createElement("div"); w.className="wipe wipe-in"; wrap0.appendChild(w); }
        if (inner) { const order=["overview","solar","battery","octopus","cars","voice","system"];
          inner.classList.add(order.indexOf(v)>order.indexOf(this._view)?"leaving":"leaving-back"); }
        setTimeout(() => {
          this._view = v; this._last = ""; this._wipeOut = true;
          try { history.pushState(null, "", "/new-era-test/" + v + (/[?&]kiosk\b/.test(window.location.search) ? "?kiosk" : "")); } catch(_){}
          this.hass = this._hass;
          window.scrollTo(0,0);
        }, 170);
      });
    });
    const assistEl = this.shadowRoot.querySelector("[data-assist]");
    if (assistEl) assistEl.addEventListener("click", () => {
      const ev = new Event("hass-action", {bubbles:true, composed:true});
      ev.detail = {config:{tap_action:{action:"assist",pipeline_id:"preferred",start_listening:true}}, action:"tap"};
      this.dispatchEvent(ev);
    });
    const sparkEl = this.shadowRoot.querySelector("[data-spark]");
    if (sparkEl && hass.callApi) {
      const draw = (pts) => { if (!pts || pts.length < 2) return;
        pts = pts.filter(v => v[1] >= 5 && v[1] <= 100); if (pts.length < 2) return; const vals = pts.map(v => v[1]); const sorted=[...vals].sort((a,b)=>a-b); const lo = sorted[Math.floor(sorted.length*0.02)], hi = sorted[Math.ceil(sorted.length*0.98)-1];
        const range = Math.max(1, hi - lo);
        const points = pts.map((v,i) => `${(i/(pts.length-1)*560).toFixed(1)},${(54 - (v[1]-lo)/range*46).toFixed(1)}`).join(" ");
        const last = points.split(" ").pop().split(",");
        sparkEl.innerHTML = `<div class="label" style="margin:10px 0 4px;display:flex;justify-content:space-between"><span>Battery · last 24 hours</span></div>
          <svg viewBox="0 0 560 60" preserveAspectRatio="none" class="sparkline">
          <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37d99a" stop-opacity=".45"/><stop offset="1" stop-color="#37d99a" stop-opacity="0"/></linearGradient></defs>
          <polygon points="0,60 ${points} 560,60" fill="url(#sg)"/>
          <polyline points="${points}" fill="none" stroke="#37d99a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
          <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="#37d99a" stroke="#06281c" stroke-width="2"/></svg>`; };
      if (this._sparkPts && Date.now() - (this._sparkAt||0) < 600000) draw(this._sparkPts);
      else if (!this._sparkBusy) { this._sparkBusy = true;
        const start = new Date(Date.now() - 86400000).toISOString();
        hass.callApi("GET", `history/period/${start}?filter_entity_id=${c.soc}&minimal_response&no_attributes`)
          .then(r => { const rows = (r && r[0]) || [];
            this._sparkPts = rows.map(x => [x.last_changed, parseFloat(x.state)]).filter(x => !isNaN(x[1]));
            this._sparkAt = Date.now(); draw(this._sparkPts); })
          .catch(() => {}).finally(() => { this._sparkBusy = false; }); }
    }
  }
  getCardSize() { return 14; }
}
customElements.define("new-era-card", NewEraCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "new-era-card", name: "New Era Card",
  description: "Parents' energy views, premium UI. Display-only." });
