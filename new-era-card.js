// New Era Card — custom Lovelace card matching the approved mockup exactly.
// Display-only. No controls, no service calls. Entity IDs come from card
// config in HA; this file contains no secrets and no personal data, so it
// can be hosted publicly (e.g. GitHub Pages) and loaded as a HA resource.
class NewEraCard extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({
      title: "Mum & Dad's Home",
      subtitle: "Rainworth",
      weather: "weather.home",
      soc: "sensor.battery_bank_3012050169_battery_bank_soc",
      voltage: "sensor.battery_bank_3012050169_battery_bank_voltage",
      battery_power: "sensor.battery_bank_3012050169_battery_bank_power",
      battery_status: "sensor.battery_bank_3012050169_battery_bank_status",
      discharge_tonight: "input_boolean.discharge_tonight",
      solar: "sensor.lxp_3_6k_3012050169_pv_total_power",
      home_load: "sensor.home_load",
      grid_net: "sensor.grid_net",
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
      import_today: "sensor.lxp_3_6k_3012050169_grid_import",
      export_today: "sensor.lxp_3_6k_3012050169_grid_export",
      solar_today: "sensor.wykes_residence_myenergi_wykes_residence_generated_today",
    }, config || {});
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._last = "";
  }
  set hass(hass) {
    this._hass = hass;
    const c = this._config, s = (id) => hass.states[id]?.state ?? "—";
    const n = (id, d=0) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : v.toFixed(d); };
    const p = (id) => { const v = parseFloat(s(id)); return isNaN(v) ? "—" : (v*100).toFixed(2); };
    const soc = Math.max(0, Math.min(100, parseFloat(s(c.soc)) || 0));
    const temp = hass.states[c.weather]?.attributes?.temperature;
    const key = [soc, s(c.voltage), s(c.battery_power), s(c.solar), s(c.home_load),
      s(c.import_rate), s(c.export_rate), s(c.ioniq_level), s(c.niro_level)].join("|");
    if (key === this._last) return;
    this._last = key;
    this.shadowRoot.innerHTML = `
    <style>
      *{box-sizing:border-box;margin:0;font-family:-apple-system,system-ui,sans-serif}
      .wrap{background:linear-gradient(160deg,#0b1622,#10263c 55%,#0a1a2a);color:#f4f8fc;
        border-radius:20px;padding:18px}
      .top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
      h1{font-size:19px}.sub{color:#9db8cc;font-size:12px;margin-top:3px}
      .pill{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);
        border-radius:999px;padding:6px 10px;font-size:12px;white-space:nowrap}
      .hero{margin-top:16px;background:rgba(255,255,255,.07);
        border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px}
      .label{color:#9db8cc;font-size:11px;text-transform:uppercase;letter-spacing:1.2px}
      .big{font-size:44px;font-weight:750;line-height:1.05;margin:4px 0}
      .big span{font-size:20px;color:#9db8cc}
      .bar{height:10px;background:rgba(255,255,255,.14);border-radius:99px;overflow:hidden;margin:10px 0 8px}
      .fill{height:100%;width:${soc}%;background:linear-gradient(90deg,#37d99a,#8be04e);border-radius:99px;transition:width .6s}
      .row{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#cfe0ee;flex-wrap:wrap}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
      .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);
        border-radius:16px;padding:13px}
      .val{font-size:24px;font-weight:700;margin:3px 0}
      .note{font-size:12px;color:#9db8cc;line-height:1.45}
      .amber{color:#ffbe55}.green{color:#4ade80}.blue{color:#62c7ff}
      .foot{margin-top:12px;font-size:12px;color:#9db8cc;line-height:1.5}
    </style>
    <div class="wrap">
      <div class="top"><div><h1>${c.title}</h1>
        <div class="sub">${c.subtitle} · ${s(c.weather)} ${temp ?? "—"}°C</div></div>
        <div class="pill">Barry · Voice</div></div>
      <div class="hero"><div class="label">Battery · ${s(c.battery_status)}</div>
        <div class="big">${n(c.soc)}% <span>${n(c.voltage,1)}V</span></div>
        <div class="bar"><div class="fill"></div></div>
        <div class="row"><span>${n(c.battery_power)}W</span>
          <span>Floor tonight 50%</span>
          <span>Discharge tonight: ${s(c.discharge_tonight)}</span></div></div>
      <div class="grid">
        <div class="card"><div class="label">Solar</div><div class="val amber">${n(c.solar)}W</div>
          <div class="note">6.4kWp array</div></div>
        <div class="card"><div class="label">House</div><div class="val">${n(c.home_load)}W</div>
          <div class="note">Grid ${n(c.grid_net)}W</div></div>
        <div class="card"><div class="label">Import now</div><div class="val">${p(c.import_rate)}p</div>
          <div class="note">Next slot <span class="green">${p(c.next_rate)}p</span> · today £${n(c.cost_today,2)}</div></div>
        <div class="card"><div class="label">Export now</div><div class="val blue">${p(c.export_rate)}p</div>
          <div class="note">Worthwhile: <b>${s(c.worthwhile)==="on"?"Yes":"No"}</b> · earned £${n(c.earnings_today,2)} today</div></div>
        <div class="card"><div class="label">Ioniq</div><div class="val">${n(c.ioniq_level)}%</div>
          <div class="note">${n(c.ioniq_range)} miles</div></div>
        <div class="card"><div class="label">Niro</div><div class="val">${n(c.niro_level)}%</div>
          <div class="note">${n(c.niro_range)} miles</div></div>
      </div>
      <div class="foot">Today: imported ${n(c.import_today,2)}kWh · exported ${n(c.export_today,2)}kWh · solar ${n(c.solar_today,2)}kWh</div>
    </div>`;
  }
  getCardSize() { return 12; }
}
customElements.define("new-era-card", NewEraCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "new-era-card", name: "New Era Card",
  description: "Parents' energy overview matching the approved mockup. Display-only." });
