// New Era Card v2 — custom Lovelace card matching the approved mockup.
// Views: overview (default), battery, octopus, cars, voice, system.
// Display-only. No controls, no service calls. Entity IDs come from card
// config in HA; this file contains no secrets and no personal data.
class NewEraCard extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({
      view: "overview",
      title: "Mum & Dad's Home",
      subtitle: "Rainworth",
      weather: "weather.home",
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
      home_load: "sensor.home_load",
      grid_net: "sensor.grid_net",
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
      zappi_status: "sensor.driveway_wykes_residence_myenergi_wykes_residence_status",
      zappi_power: "sensor.wykes_residence_myenergi_wykes_residence_power_charging",
      intelligent: "sensor.octopus_energy_00000000_0002_4000_8020_00000004a354_intelligent_state",
      import_today: "sensor.lxp_3_6k_3012050169_grid_import",
      export_today: "sensor.lxp_3_6k_3012050169_grid_export",
      solar_today: "sensor.wykes_residence_myenergi_wykes_residence_generated_today",
    }, config || {});
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._last = "";
  }
  set hass(hass) {
    this._hass = hass;
    const c = this._config;
    const s = (id) => hass.states[id]?.state ?? "—";
    const n = (id, d=0) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : v.toFixed(d); };
    const p = (id) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : (v*100).toFixed(2); };
    const soc = Math.max(0, Math.min(100, parseFloat(s(c.soc)) || 0));
    const temp = hass.states[c.weather]?.attributes?.temperature;
    const onoff = (id) => s(id) === "on" ? "On" : s(id) === "off" ? "Off" : s(id);
    const key = c.view + "|" + Object.values(c).map((id) =>
      typeof id === "string" && hass.states[id] ? hass.states[id].state : "").join("|");
    if (key === this._last) return;
    this._last = key;

    const css = `<style>
      *{box-sizing:border-box;margin:0;font-family:-apple-system,system-ui,sans-serif}
      .wrap{background:linear-gradient(160deg,#0b1622,#10263c 55%,#0a1a2a);color:#f4f8fc;
        border-radius:20px;padding:18px;min-height:100%}
      .top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
      h1{font-size:19px}.sub{color:#9db8cc;font-size:12px;margin-top:3px}
      .pill{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);
        border-radius:999px;padding:6px 10px;font-size:12px;white-space:nowrap;color:#f4f8fc}
      .hero{margin-top:16px;background:rgba(255,255,255,.07);
        border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px}
      .label{color:#9db8cc;font-size:11px;text-transform:uppercase;letter-spacing:1.2px}
      .big{font-size:44px;font-weight:750;line-height:1.05;margin:4px 0}
      .big span{font-size:20px;color:#9db8cc}
      .bar{height:10px;background:rgba(255,255,255,.14);border-radius:99px;overflow:hidden;margin:10px 0 8px}
      .fill{height:100%;background:linear-gradient(90deg,#37d99a,#8be04e);border-radius:99px;transition:width .6s}
      .row{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#cfe0ee;flex-wrap:wrap}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
      .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);
        border-radius:16px;padding:13px}
      .val{font-size:24px;font-weight:700;margin:3px 0}
      .note{font-size:12px;color:#9db8cc;line-height:1.45}
      .amber{color:#ffbe55}.green{color:#4ade80}.blue{color:#62c7ff}.red{color:#ff7a7a}
      .foot{margin-top:12px;font-size:12px;color:#9db8cc;line-height:1.5}
      .list{margin-top:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);
        border-radius:16px;padding:13px;font-size:13px;line-height:1.9;color:#cfe0ee}
      .list b{color:#f4f8fc}
      a{color:#62c7ff;text-decoration:none}
    </style>`;
    const head = (title, sub, pill) => `<div class="top"><div><h1>${title}</h1>
      <div class="sub">${sub}</div></div><div class="pill">${pill}</div></div>`;
    const tile = (label, val, note, cls="") => `<div class="card"><div class="label">${label}</div>
      <div class="val ${cls}">${val}</div><div class="note">${note}</div></div>`;
    const weatherSub = `${c.subtitle} · ${s(c.weather)} ${temp ?? "—"}°C`;
    let body = "";

    if (c.view === "battery") {
      body = head("Battery", weatherSub, s(c.battery_status)) + `
      <div class="hero"><div class="label">Battery · ${s(c.battery_status)}</div>
        <div class="big">${n(c.soc)}% <span>${n(c.voltage,1)}V</span></div>
        <div class="bar"><div class="fill" style="width:${soc}%"></div></div>
        <div class="row"><span>${n(c.battery_power)}W</span><span>Floor tonight 50%</span>
        <span>Discharge tonight: ${onoff(c.discharge_tonight)}</span></div></div>
      <div class="grid">
        ${tile("Voltage", n(c.voltage,1)+"V", "Trust volts over % at extremes")}
        ${tile("Power", n(c.battery_power)+"W", "Negative = discharging")}
        ${tile("Solar", n(c.solar)+"W", "House "+n(c.home_load)+"W", "amber")}
        ${tile("Grid", n(c.grid_net)+"W", "Import "+n(c.grid_import_power)+"W · Export "+n(c.grid_export_power)+"W", "blue")}
        ${tile("Discharge running", onoff(c.discharge_running), "Min SOC now "+n(c.min_soc)+"%")}
        ${tile("Export worthwhile", s(c.worthwhile)==="on"?"Yes":"No", "Export "+p(c.export_rate)+"p now")}
      </div>
      <div class="list"><b>Thresholds (read-only)</b><br>
        Day export ≥ ${n(c.evening_threshold,2)}p · Night export ≥ ${n(c.overnight_threshold,1)}p<br>
        Solar surplus ≥ ${n(c.solar_threshold,1)}p · Min volts ${n(c.min_volts,1)}V · Min SOC ${n(c.min_soc)}%</div>
      <div class="foot">Night cycle 23:30–04:00, held 04:00–05:30. Nothing on this screen can change a setting.</div>`;
    } else if (c.view === "octopus") {
      const worth = s(c.worthwhile) === "on";
      body = head("Octopus", weatherSub, worth ? "Export: Yes" : "Export: No") + `
      <div class="hero"><div class="label">Import now · Intelligent Octopus Go</div>
        <div class="big">${p(c.import_rate)}p <span>next ${p(c.next_rate)}p</span></div>
        <div class="row"><span>Today £${n(c.cost_today,2)}</span>
        <span>Imported ${n(c.import_today,2)}kWh</span></div></div>
      <div class="grid">
        ${tile("Export now", p(c.export_rate)+"p", "Agile Outgoing", "blue")}
        ${tile("Worthwhile", worth?"Yes":"No", worth?"Above threshold":"Below threshold", worth?"green":"amber")}
        ${tile("Earned today", "£"+n(c.earnings_today,2), "Exported "+n(c.export_today,2)+"kWh", "green")}
        ${tile("Cost today", "£"+n(c.cost_today,2), "Imported "+n(c.import_today,2)+"kWh")}
        ${tile("Day threshold", n(c.evening_threshold,2)+"p", "Night "+n(c.overnight_threshold,1)+"p")}
        ${tile("Intelligent", s(c.intelligent), "Zappi "+s(c.zappi_status))}
      </div>
      <div class="foot">Export only counts as worthwhile when it beats using the energy in the house.</div>`;
    } else if (c.view === "cars") {
      const car = (name, level, range) => {
        const v = Math.max(0, Math.min(100, parseFloat(s(level)) || 0));
        return `<div class="hero"><div class="label">${name}</div>
          <div class="big">${n(level)}% <span>${n(range)} miles</span></div>
          <div class="bar"><div class="fill" style="width:${v}%"></div></div></div>`;
      };
      body = head("Cars", weatherSub, "Zappi · " + s(c.zappi_status)) +
        car("Hyundai Ioniq 5", c.ioniq_level, c.ioniq_range) +
        car("Kia Niro EV", c.niro_level, c.niro_range) + `
      <div class="grid">
        ${tile("Zappi", s(c.zappi_status), "Charging "+n(c.zappi_power)+"W", "blue")}
        ${tile("Intelligent", s(c.intelligent), "Octopus smart charging")}
      </div>
      <div class="foot">Ranges in miles. Neither car is controlled from this screen.</div>`;
    } else if (c.view === "voice") {
      body = head("Voice", weatherSub, "Barry") + `
      <div class="hero"><div class="label">Local AI assistant</div>
        <div class="big">Barry</div>
        <div class="row"><span>Qwen2.5 0.5B · llama.cpp · on the phone</span></div>
        <div class="bar"><div class="fill" style="width:100%"></div></div>
        <div class="row"><span>Test pending: deselect Device control, then ask a plain question</span></div></div>
      <div class="grid">
        ${tile("Ask", "Battery?", "“How full is the battery?”")}
        ${tile("Ask", "Export?", "“What's the export price?”")}
        ${tile("Ask", "Cars?", "“How charged are the cars?”")}
        ${tile("Ask", "House?", "“How much is the house using?”")}
      </div>
      <div class="foot">Tap the Assist icon in Home Assistant to talk to Barry. No lights or media players are in HA yet, so voice is questions and energy for now.</div>`;
    } else if (c.view === "system") {
      const autos = [
        ["Decide discharge",1],["Decide evening",0],["Decide overnight",0],
        ["Discharge floor",1],["Morning report",1],["Night recharge",1],
        ["Night stop recharge",1],["Start discharge",1],["Start evening",0],
        ["Start overnight",0],["Stop discharge",1],["Test charge",0]];
      body = head("System", weatherSub, "HA Core 2026.12.2") + `
      <div class="grid">
        ${tile("Entities", "566", "12 automations · 7 on, 5 off")}
        ${tile("Backups", "Daily", "Keep 3 · cloud + local", "green")}
        ${tile("Battery", n(c.soc)+"%", n(c.voltage,1)+"V · "+s(c.battery_status))}
        ${tile("Repairs", "4", "2 updates pending · firmware held", "amber")}
      </div>
      <div class="list"><b>Battery automations</b><br>` +
        autos.map(([name,on]) => `${on ? "●" : "○"} ${name}`).join("<br>") + `
      </div>
      <div class="list"><b>Dashboards</b><br>
        <a href="/my-parents-home">My Parents' Home</a> ·
        <a href="/dashboard-battery">Home Energy</a> ·
        <a href="/energy-test">Energy Test</a></div>
      <div class="foot">Homedroid phone · cloud integrations only. Firmware update is not installed without approval.</div>`;
    } else {
      body = head(c.title, weatherSub, "Barry · Voice") + `
      <div class="hero"><div class="label">Battery · ${s(c.battery_status)}</div>
        <div class="big">${n(c.soc)}% <span>${n(c.voltage,1)}V</span></div>
        <div class="bar"><div class="fill" style="width:${soc}%"></div></div>
        <div class="row"><span>${n(c.battery_power)}W</span><span>Floor tonight 50%</span>
        <span>Discharge tonight: ${onoff(c.discharge_tonight)}</span></div></div>
      <div class="grid">
        ${tile("Solar", n(c.solar)+"W", "6.4kWp array", "amber")}
        ${tile("House", n(c.home_load)+"W", "Grid "+n(c.grid_net)+"W")}
        ${tile("Import now", p(c.import_rate)+"p",
          `Next slot <span class="green">${p(c.next_rate)}p</span> · today £${n(c.cost_today,2)}`)}
        ${tile("Export now", p(c.export_rate)+"p",
          `Worthwhile: <b>${s(c.worthwhile)==="on"?"Yes":"No"}</b> · earned £${n(c.earnings_today,2)} today`, "blue")}
        ${tile("Ioniq", n(c.ioniq_level)+"%", n(c.ioniq_range)+" miles")}
        ${tile("Niro", n(c.niro_level)+"%", n(c.niro_range)+" miles")}
      </div>
      <div class="foot">Today: imported ${n(c.import_today,2)}kWh · exported ${n(c.export_today,2)}kWh · solar ${n(c.solar_today,2)}kWh</div>`;
    }
    this.shadowRoot.innerHTML = css + `<div class="wrap">${body}</div>`;
  }
  getCardSize() { return 12; }
}
customElements.define("new-era-card", NewEraCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "new-era-card", name: "New Era Card",
  description: "Parents' energy views matching the approved mockup. Display-only." });
