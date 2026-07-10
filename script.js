(function(){
  "use strict";

  /* ---------- Icons ---------- */
  function icon(name, size, extraAttrs){
    size = size || 14;
    extraAttrs = extraAttrs || '';
    var paths = {
      plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
      x:'<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
      chevronRight:'<path d="m9 18 6-6-6-6"/>',
      users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      bookOpen:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
      scroll:'<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>',
      shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
      sword:'<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/>',
      skull:'<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
      star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      edit3:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      trash2:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
      flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      minus:'<path d="M5 12h14"/>'
    };
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '+extraAttrs+'>'+(paths[name]||'')+'</svg>';
  }

  /* ---------- Data helpers (mirrors source logic) ---------- */
  var ABILITY_KEYS = ["str","dex","con","int","wis","cha"];
  var ABILITY_LABELS = { str:"Strength", dex:"Dexterity", con:"Constitution", int:"Intelligence", wis:"Wisdom", cha:"Charisma" };
  var SKILLS = [
    { name:"Acrobatics", ability:"dex" }, { name:"Animal Handling", ability:"wis" },
    { name:"Arcana", ability:"int" }, { name:"Athletics", ability:"str" },
    { name:"Deception", ability:"cha" }, { name:"History", ability:"int" },
    { name:"Insight", ability:"wis" }, { name:"Intimidation", ability:"cha" },
    { name:"Investigation", ability:"int" }, { name:"Medicine", ability:"wis" },
    { name:"Nature", ability:"int" }, { name:"Perception", ability:"wis" },
    { name:"Performance", ability:"cha" }, { name:"Persuasion", ability:"cha" },
    { name:"Religion", ability:"int" }, { name:"Sleight of Hand", ability:"dex" },
    { name:"Stealth", ability:"dex" }, { name:"Survival", ability:"wis" }
  ];
  var AVATAR_COLORS = ["#8b1a1a","#1a3d8b","#1a6b3a","#6b1a6b","#8b5a1a","#1a6b6b"];

  function mod(score){ return Math.floor((score-10)/2); }
  function modStr(score){ var m=mod(score); return m>=0 ? ("+"+m) : (""+m); }
  function profBonus(level){ return Math.ceil(level/4)+1; }

  /* ---------- Passive scores (Perception / Insight / Investigation) ---------- */
  var PASSIVE_DEFS = [
    { skill:"Perception", label:"Passive Perception", short:"PER", custom:"customPassivePerception" },
    { skill:"Insight", label:"Passive Insight", short:"INS", custom:"customPassiveInsight" },
    { skill:"Investigation", label:"Passive Investigation", short:"INV", custom:"customPassiveInvestigation" }
  ];
  function computePassive(charObj, skillName, pbVal){
    var skillDef = SKILLS.filter(function(s){ return s.name === skillName; })[0];
    var ability = skillDef ? skillDef.ability : "wis";
    var sk = (charObj.skills && charObj.skills[skillName]) || {};
    var bonus = mod(charObj.abilities[ability]) + (sk.expertise ? pbVal*2 : (sk.proficient ? pbVal : 0));
    return 10 + bonus;
  }
  function getPassiveValue(charObj, def, pbVal){
    return charObj.hasOwnProperty(def.custom) ? charObj[def.custom] : computePassive(charObj, def.skill, pbVal);
  }
  function mkId(){ return Math.random().toString(36).slice(2,10); }
  function esc(str){
    if(str===undefined||str===null) return "";
    return String(str).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function defaultSkills(){
    var s = {};
    SKILLS.forEach(function(sk){ s[sk.name] = { proficient:false, expertise:false }; });
    return s;
  }
  function newCharacter(overrides){
    overrides = overrides || {};
    var base = {
      id: mkId(), name:"Unnamed Adventurer", race:"Human", class:"Fighter", subclass:"",
      level:1, background:"Soldier", alignment:"True Neutral", playerName:"",
      hp:{ current:10, max:10, temp:0 }, ac:15, initiative:0, speed:30, proficiencyBonus:2,
      abilities:{ str:10, dex:10, con:10, int:10, wis:10, cha:10 }, savingThrows:{},
      skills: defaultSkills(), notes:"", equipment:"", features:"", xp:0,
      deathSaves:{ successes:0, failures:0 }, inspiration:false,
      feats:[],
      avatarColor: AVATAR_COLORS[Math.floor(Math.random()*AVATAR_COLORS.length)]
    };
    for(var k in overrides){ base[k] = overrides[k]; }
    return base;
  }

  /* ---------- Sample data (default / fallback) ---------- */
  var DEFAULT_CAMPAIGNS = [
    {
      id:"c1", name:"Curse of Strahd", setting:"Barovia", dm:"Aldric Voss",
      characters:[
        newCharacter({ id:"ch1", name:"Theron Ashveil", race:"Half-Elf", class:"Paladin", subclass:"Oath of Vengeance",
          level:6, background:"Soldier", alignment:"Lawful Good", playerName:"Marcus",
          hp:{ current:54, max:58, temp:0 }, ac:18, initiative:1, speed:30,
          abilities:{ str:18, dex:12, con:14, int:10, wis:13, cha:16 },
          savingThrows:{ wis:true, cha:true }, xp:14000, avatarColor:"#8b1a1a",
          equipment:"Longsword +1, Chain Mail, Holy Symbol, Shield",
          features:"Divine Smite, Lay on Hands (30 pts), Sacred Weapon, Misty Step",
          feats:[ { id:"f1", name:"Channel Divinity", max:1, used:0 }, { id:"f2", name:"Sacred Weapon", max:1, used:1 } ] }),
        newCharacter({ id:"ch2", name:"Seraphine Nighthollow", race:"Tiefling", class:"Warlock", subclass:"The Undying",
          level:6, background:"Haunted One", alignment:"Chaotic Neutral", playerName:"Lena",
          hp:{ current:38, max:44, temp:5 }, ac:14, initiative:3, speed:30,
          abilities:{ str:8, dex:16, con:13, int:14, wis:10, cha:18 },
          savingThrows:{ wis:true, cha:true }, xp:14000, avatarColor:"#6b1a6b",
          equipment:"Eldritch Focus, Leather Armor, Dagger of Warning",
          features:"Eldritch Blast, Hex, Darkness, Misty Step, Armor of Shadows",
          feats:[ { id:"f3", name:"Pact Magic Slots", max:2, used:1 } ] })
      ]
    }
  ];

  /* ---------- LocalStorage persistence ---------- */
  var STORAGE_KEY = "tavernLedger.data.v1";

  function loadSavedData(){
    try{
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if(!raw) return null;
      var parsed = JSON.parse(raw);
      if(parsed && Array.isArray(parsed.campaigns) && parsed.campaigns.length){
        return parsed;
      }
    }catch(e){ /* localStorage unavailable or corrupt data — fall back to defaults */ }
    return null;
  }

  function saveData(){
    try{
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        campaigns: campaigns,
        selectedCampaign: state.selectedCampaign
      }));
    }catch(e){ /* storage full or unavailable — fail silently */ }
  }

  var saved = loadSavedData();
  var campaigns = saved ? saved.campaigns : JSON.parse(JSON.stringify(DEFAULT_CAMPAIGNS));

  /* ---------- App state ---------- */
  var state = {
    selectedCampaign: (saved && saved.selectedCampaign && campaigns.some(function(c){return c.id===saved.selectedCampaign;}))
      ? saved.selectedCampaign
      : campaigns[0].id,
    selectedChar: null,
    showNewChar: false,
    showNewCampaign: false,
    deleteTarget: null,
    editing: false,
    draft: null,
    tab: "stats",
    sidebarOpen: false
  };

  function getCampaign(){ return campaigns.filter(function(c){return c.id===state.selectedCampaign;})[0]; }
  function getActiveChar(){
    var camp = getCampaign();
    if(!camp || !state.selectedChar) return null;
    return camp.characters.filter(function(c){return c.id===state.selectedChar;})[0] || null;
  }

  /* ---------- HP colour ---------- */
  function hpColor(current,max){
    var pct = Math.max(0, Math.min(1, current/max));
    if(pct>0.5) return "#4a7a4a";
    if(pct>0.25) return "#c5952a";
    return "#8b1a1a";
  }

  /* ==========================================================================
     RENDER: Sidebar
     ========================================================================== */
  function renderSidebar(){
    var list = document.getElementById("campaignList");
    list.innerHTML = campaigns.map(function(camp){
      var active = camp.id === state.selectedCampaign;
      return '' +
      '<button class="dnd-camp'+(active?' dnd-camp--active':'')+'" data-camp-id="'+camp.id+'">'+
        '<div class="dnd-camp__row">'+
          icon("bookOpen",13)+
          '<span class="dnd-camp__name">'+esc(camp.name)+'</span>'+
        '</div>'+
        (camp.setting ? '<p class="dnd-camp__setting">'+esc(camp.setting)+'</p>' : '')+
        '<p class="dnd-camp__count">'+camp.characters.length+' character'+(camp.characters.length!==1?'s':'')+'</p>'+
      '</button>';
    }).join("");

    Array.prototype.forEach.call(list.querySelectorAll("[data-camp-id]"), function(btn){
      btn.addEventListener("click", function(){
        state.selectedCampaign = btn.getAttribute("data-camp-id");
        state.selectedChar = null;
        closeSidebarMobile();
        saveData();
        renderAll();
      });
    });

    var totalChars = campaigns.reduce(function(a,c){return a+c.characters.length;},0);
    document.getElementById("sidebarFooterText").textContent =
      campaigns.length + " campaigns \u00B7 " + totalChars + " characters";
  }

 /* ==========================================================================
     RENDER: Campaign header + character grid
     ========================================================================== */
  function renderMain() {
    var camp = getCampaign();
    var headerEl = document.getElementById("campHeader");
    var gridWrapEl = document.getElementById("charGrid");

    if (!camp) { headerEl.innerHTML = ""; gridWrapEl.innerHTML = ""; return; }

    var totalChars = camp.characters.length;
    
    headerEl.innerHTML =
      '<div class="dnd-campheader">' +
        '<div>' +
          '<div class="dnd-campheader__title-row" style="display: flex; align-items: center; gap: 0.75rem;">' +
            '<h2 class="dnd-campheader__title">' + esc(camp.name) + '</h2>' +
            (camp.setting ? '<span class="dnd-campheader__badge">' + esc(camp.setting) + '</span>' : '') +
            '<div style="display: flex; gap: 0.25rem;">' +
              '<button class="dnd-iconbtn" id="editCampBtn" title="Edit Campaign" style="background: none; border: none; cursor: pointer; color: var(--dnd-color-accent); padding: 4px; display: inline-flex; align-items: center;">' + icon("edit3", 14) + '</button>' +
              '<button class="dnd-iconbtn" id="deleteCampBtn" title="Delete Campaign" style="background: none; border: none; cursor: pointer; color: var(--dnd-color-accent); padding: 4px; display: inline-flex; align-items: center;">' + icon("trash2", 14) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="dnd-campheader__meta">' +
            (camp.dm ? '<span class="dnd-campheader__dm">DM: ' + esc(camp.dm) + '</span>' : '') +
            '<span class="dnd-campheader__count">' + icon("users", 11) + totalChars + ' character' + (totalChars !== 1 ? 's' : '') + '</span>' +
          '</div>' +
        '</div>' +
        '<button class="dnd-btn" id="newCharTopBtn">' + icon("plus", 14) + 'New Character</button>' +
      '</div>';

    document.getElementById("newCharTopBtn").addEventListener("click", function() {
      state.showNewChar = true; renderModals();
    });

    document.getElementById("editCampBtn").addEventListener("click", function() {
      state.editingCampaignId = camp.id; 
      state.showNewCampaign = true; 
      renderModals();
    });

    document.getElementById("deleteCampBtn").addEventListener("click", function() {
      state.deleteCampaignTarget = camp.id; 
      renderModals();
    });

    if (camp.characters.length === 0) {
      gridWrapEl.innerHTML =
        '<div class="dnd-empty">' +
          '<div class="dnd-empty__icon-wrap">' + icon("scroll", 32) + '</div>' +
          '<div>' +
            '<h3 class="dnd-empty__title">The party assembles</h3>' +
            '<p class="dnd-empty__desc">No characters yet. Add your first adventurer to this campaign.</p>' +
          '</div>' +
          '<button class="dnd-btn" id="emptyAddBtn">' + icon("plus", 14) + 'Add Character</button>' +
        '</div>';
      document.getElementById("emptyAddBtn").addEventListener("click", function() {
        state.showNewChar = true; renderModals();
      });
      return;
    }

    gridWrapEl.innerHTML = '<div class="dnd-char-grid">' + camp.characters.map(renderCardHtml).join("") + '</div>';

    camp.characters.forEach(function(ch) {
      var cardBody = gridWrapEl.querySelector('[data-card-body="' + ch.id + '"]');
      cardBody.addEventListener("click", function() {
        state.selectedChar = ch.id; state.editing = false; state.tab = "stats";
        renderSheet(); openSheet();
      });

      var delBtn = gridWrapEl.querySelector('[data-delete="' + ch.id + '"]');
      delBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        state.deleteTarget = ch.id; renderModals();
      });

      // Regular HP Elements
      var input = gridWrapEl.querySelector('[data-hpinput="' + ch.id + '"]');
      var dmgBtn = gridWrapEl.querySelector('[data-dmg="' + ch.id + '"]');
      var healBtn = gridWrapEl.querySelector('[data-heal="' + ch.id + '"]');

      // Temp HP Elements
      var thpInput = gridWrapEl.querySelector('[data-thpinput="' + ch.id + '"]');
      var thpBtn = gridWrapEl.querySelector('[data-thpadd="' + ch.id + '"]');

      dmgBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        var amount = parseInt(input.value, 10);
        if (isNaN(amount) || amount <= 0) return;
        var hp = ch.hp;
        if (hp.temp > 0) {
          var absorbed = Math.min(hp.temp, amount);
          hp.temp -= absorbed;
          hp.current = Math.max(0, hp.current - (amount - absorbed));
        } else {
          hp.current = Math.max(0, hp.current - amount);
        }
        input.value = "";
        saveData();
        renderMain();
      });

      healBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        var amount = parseInt(input.value, 10);
        if (isNaN(amount) || amount <= 0) return;
        ch.hp.current = Math.min(ch.hp.max, ch.hp.current + amount);
        input.value = "";
        saveData();
        renderMain();
      });

      thpBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        var amount = parseInt(thpInput.value, 10);
        if (isNaN(amount) || amount <= 0) return;
        ch.hp.temp = (ch.hp.temp || 0) + amount; // Accumulate or set temp HP
        thpInput.value = "";
        saveData();
        renderMain();
      });

      input.addEventListener("click", function(e) { e.stopPropagation(); });
      input.addEventListener("keydown", function(e) {
        if (e.key === "Enter") { e.stopPropagation(); healBtn.click(); }
      });

      thpInput.addEventListener("click", function(e) { e.stopPropagation(); });
      thpInput.addEventListener("keydown", function(e) {
        if (e.key === "Enter") { e.stopPropagation(); thpBtn.click(); }
      });

      // Feat slot circles (quick access from card)
      var cardEl = gridWrapEl.querySelector('[data-char-id="' + ch.id + '"]');
      if (cardEl) {
        Array.prototype.forEach.call(cardEl.querySelectorAll("[data-feat-circle]"), function(btn) {
          btn.addEventListener("click", function(e) {
            e.stopPropagation();
            var featId = btn.getAttribute("data-feat-circle");
            var idx = +btn.getAttribute("data-circle-index");
            var feat = (ch.feats || []).filter(function(f) { return f.id === featId; })[0];
            if (!feat) return;
            var used = feat.used || 0;
            feat.used = (idx < used) ? idx : idx + 1;
            saveData();
            renderMain();
          });
        });
        Array.prototype.forEach.call(cardEl.querySelectorAll("[data-feat-step]"), function(btn) {
          btn.addEventListener("click", function(e) {
            e.stopPropagation();
            var featId = btn.getAttribute("data-feat-step");
            var dir = +btn.getAttribute("data-step-dir");
            var feat = (ch.feats || []).filter(function(f) { return f.id === featId; })[0];
            if (!feat) return;
            var max = feat.max || 0;
            var used = feat.used || 0;
            feat.used = Math.max(0, Math.min(max, used + dir));
            saveData();
            renderMain();
          });
        });
      }
    });
  }

  function renderCardHtml(char) {
    var pb = char.hasOwnProperty('customProficiency') ? char.customProficiency : profBonus(char.level);
    var initVal = char.hasOwnProperty('customInitiative') ? char.customInitiative : char.initiative;
    var speedVal = char.hasOwnProperty('customSpeed') ? char.customSpeed : char.speed;
    var xpVal = char.hasOwnProperty('customXp') ? char.customXp : char.xp;

    var hpPct = Math.max(0, Math.min(1, char.hp.current / char.hp.max));
    var hColor = hpColor(char.hp.current, char.hp.max);
    var feats = char.feats || [];
    return '' +
    '<div class="dnd-card" data-char-id="' + char.id + '">' +
      '<div class="dnd-card__body" data-card-body="' + char.id + '">' +
        '<div class="dnd-card__colorbar" style="background:linear-gradient(90deg, ' + char.avatarColor + ', transparent)"></div>' +
        '<div class="dnd-card__content">' +
          '<div class="dnd-card__namerow">' +
            '<div class="dnd-card__avatar" style="background:' + char.avatarColor + '">' + esc(char.name.charAt(0)) + '</div>' +
            '<div class="dnd-card__id">' +
              '<h3 class="dnd-card__name">' + esc(char.name) + '</h3>' +
              '<p class="dnd-card__class">Lvl ' + char.level + ' ' + esc(char.class) + ' \u00B7 ' + esc(char.race) + '</p>' +
              (char.playerName ? '<p class="dnd-card__player">' + esc(char.playerName) + '</p>' : '') +
            '</div>' +
            '<span class="dnd-card__chevron">' + icon("chevronRight", 14) + '</span>' +
          '</div>' +
          '<div class="dnd-card__stats">' +
            ['AC:' + char.ac, 'INIT:' + (initVal >= 0 ? '+' + initVal : initVal), 'SPD:' + speedVal + 'ft', 'PROF:+' + pb]
              .map(function(pair) {
                var parts = pair.split(":"); var label = parts[0]; var val = parts.slice(1).join(":");
                return '<div class="dnd-card__stat"><div class="dnd-card__stat-val">' + val + '</div><div class="dnd-card__stat-label">' + label + '</div></div>';
              }).join("") +
          '</div>' +
          '<div class="dnd-card__passives">' +
            PASSIVE_DEFS.map(function(d) {
              var val = getPassiveValue(char, d, pb);
              return '<div class="dnd-card__stat"><div class="dnd-card__stat-val">' + val + '</div><div class="dnd-card__stat-label">' + d.short + '</div></div>';
            }).join("") +
          '</div>' +
          '<div class="dnd-card__hp" data-hp-block>' +
            '<div class="dnd-card__hp-row">' +
              '<span class="dnd-card__hp-label">Hit Points</span>' +
              '<div class="dnd-card__hp-numbers">' +
                '<span class="dnd-card__hp-value">' + char.hp.current + '<span class="dnd-card__hp-max">/' + char.hp.max + '</span></span>' +
                (char.hp.temp > 0 ? '<span class="dnd-card__hp-temp">+' + char.hp.temp + ' tmp</span>' : '') +
              '</div>' +
            '</div>' +
            '<div class="dnd-hpbar"><div class="dnd-hpbar__fill" style="width:' + (hpPct * 100) + '%;background:' + hColor + '"></div></div>' +
            (char.hp.temp > 0 ? '<div class="dnd-hpbar dnd-hpbar--temp"><div class="dnd-hpbar__fill" style="width:' + Math.min(100, (char.hp.temp / char.hp.max) * 100) + '%;background:#4a7aaa"></div></div>' : '') +
            
            // UPDATED: Reconfigured layout to accommodate side-by-side split entries for regular HP Adjustments and Temp HP
            '<div class="dnd-card__hp-controls">' +
              // Left Group: Regular HP (+/-)
              '<div class="dnd-hp-control-group">' +
                '<button class="dnd-hpctrl-btn--mini" data-dmg="' + char.id + '" title="Damage" style="color: var(--dnd-color-destructive);">' +
                  '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/></svg>' +
                '</button>' +
                '<input type="number" min="1" placeholder="HP" class="dnd-card__hp-input dnd-hp-input--mini" data-hpinput="' + char.id + '">' +
                '<button class="dnd-hpctrl-btn--mini" data-heal="' + char.id + '" title="Heal" style="color: var(--dnd-color-hp-high);">' +
                  '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/><line x1="12" y1="8" x2="12" y2="16" stroke="#fff" stroke-width="3"/><line x1="8" y1="12" x2="16" y2="12" stroke="#fff" stroke-width="3"/></svg>' +
                '</button>' +
              '</div>' +
              // Right Group: Temp HP (+)
              '<div class="dnd-hp-control-group">' +
                '<input type="number" min="1" placeholder="Tmp" class="dnd-card__hp-input dnd-hp-input--mini" data-thpinput="' + char.id + '">' +
                '<button class="dnd-hpctrl-btn--mini" data-thpadd="' + char.id + '" title="Add Temp HP" style="color: #4a7aaa;">' +
                  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/><line x1="12" y1="8" x2="12" y2="16" stroke="#fff" stroke-width="3"/><line x1="8" y1="12" x2="16" y2="12" stroke="#fff" stroke-width="3"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          (feats.length ? (
            '<div class="dnd-card__feats">' +
              '<span class="dnd-card__feats-label">' + icon("flame", 10) + ' Feats' + '</span>' +
              feats.map(function(f) {
                var used = f.used || 0, max = f.max || 0;
                var mode = f.displayMode === "number" ? "number" : "dots";
                var trackHtml;
                if (mode === "number") {
                  trackHtml = '<div class="dnd-card__feat-stepper">' +
                    '<button type="button" class="dnd-card__feat-step" data-feat-step="' + f.id + '" data-step-dir="-1"' + (used <= 0 ? ' disabled' : '') + ' aria-label="Decrease">' + icon("minus", 10) + '</button>' +
                    '<span class="dnd-card__feat-stepval">' + used + '/' + max + '</span>' +
                    '<button type="button" class="dnd-card__feat-step" data-feat-step="' + f.id + '" data-step-dir="1"' + (used >= max ? ' disabled' : '') + ' aria-label="Increase">' + icon("plus", 10) + '</button>' +
                  '</div>';
                } else {
                  var circles = "";
                  for (var i = 0; i < max; i++) {
                    circles += '<button type="button" class="dnd-card__feat-circle' + (i < used ? ' dnd-card__feat-circle--filled' : '') + '" data-feat-circle="' + f.id + '" data-circle-index="' + i + '" title="' + esc(f.name) + '"></button>';
                  }
                  trackHtml = '<div class="dnd-card__feat-circles">' + circles + '</div>';
                }
                return '<div class="dnd-card__feat-row"><span class="dnd-card__feat-name">' + esc(f.name || "Unnamed") + '</span>' + trackHtml + '</div>';
              }).join("") +
            '</div>'
          ) : '') +
        '</div>' +
      '</div>' +
      '<button class="dnd-card__delete" data-delete="' + char.id + '" title="Remove character">' + icon("trash2", 12) + '</button>' +
    '</div>';
  }

  /* ==========================================================================
     RENDER: Character sheet (slide-over)
     ========================================================================== */
  function openSheet() { document.getElementById("sheetOverlay").classList.add("dnd-sheet-overlay--open"); }
  function closeSheetPanel() { document.getElementById("sheetOverlay").classList.remove("dnd-sheet-overlay--open"); state.selectedChar = null; state.editing = false; }

  function renderSheet() {
    var overlay = document.getElementById("sheetOverlay");
    var panel = document.getElementById("sheetPanel");
    var char = getActiveChar();
    if (!char) { overlay.classList.remove("dnd-sheet-overlay--open"); panel.innerHTML = ""; return; }

    var draft = state.editing ? (state.draft || (state.draft = JSON.parse(JSON.stringify(char)))) : null;
    
    // Setup fallback defaults if missing custom overrides
    if (draft) {
      if (!draft.hasOwnProperty('customInitiative')) draft.customInitiative = draft.initiative;
      if (!draft.hasOwnProperty('customSpeed')) draft.customSpeed = draft.speed;
      if (!draft.hasOwnProperty('customProficiency')) draft.customProficiency = profBonus(draft.level);
      if (!draft.hasOwnProperty('customXp')) draft.customXp = draft.xp;
      var draftPb = draft.customProficiency;
      PASSIVE_DEFS.forEach(function(d) {
        if (!draft.hasOwnProperty(d.custom)) draft[d.custom] = computePassive(draft, d.skill, draftPb);
      });
      if (!draft.feats) draft.feats = [];
    }

    var pb = char.hasOwnProperty('customProficiency') ? char.customProficiency : profBonus(char.level);
    var initVal = char.hasOwnProperty('customInitiative') ? char.customInitiative : char.initiative;
    var speedVal = char.hasOwnProperty('customSpeed') ? char.customSpeed : char.speed;
    var xpVal = char.hasOwnProperty('customXp') ? char.customXp : char.xp;

    var headerHtml =
      '<div class="dnd-sheet__header">' +
        '<div class="dnd-sheet__id">' +
          '<div class="dnd-sheet__avatar" style="background:' + char.avatarColor + '">' + esc(char.name.charAt(0)) + '</div>' +
          '<div style="min-width:0; flex:1;">' +
            (state.editing
              ? '<input class="dnd-sheet__name-input" id="sheetNameInput" value="' + esc(draft.name) + '" style="margin-bottom:4px;">' +
                '<div style="display:flex; gap:4px; max-width:320px;">' +
                  '<input type="number" class="dnd-sheet__cell-input" id="sheetLevelInput" value="' + draft.level + '" placeholder="Lvl" title="Level" style="width:50px;">' +
                  '<input type="text" class="dnd-sheet__cell-input" id="sheetClassInput" value="' + esc(draft.class) + '" placeholder="Class" title="Class">' +
                  '<input type="text" class="dnd-sheet__cell-input" id="sheetRaceInput" value="' + esc(draft.race) + '" placeholder="Race" title="Race">' +
                '</div>'
              : '<h2 class="dnd-sheet__name">' + esc(char.name) + '</h2>' +
                '<p class="dnd-sheet__subtitle">Level ' + char.level + ' ' + (char.subclass ? esc(char.subclass) + ' ' : '') + esc(char.class) + ' \u00B7 ' + esc(char.race) + '</p>') +
          '</div>' +
        '</div>' +
        '<div class="dnd-sheet__actions">' +
          (state.editing
            ? '<button class="dnd-sheet__save" id="sheetSaveBtn">Save</button><button class="dnd-sheet__cancel" id="sheetCancelBtn">Cancel</button>'
            : '<button class="dnd-iconbtn dnd-iconbtn--accent" id="sheetEditBtn">' + icon("edit3", 16) + '</button>') +
          '<button class="dnd-iconbtn" id="sheetCloseBtn">' + icon("x", 16) + '</button>' +
        '</div>' +
      '</div>';

    var identityFields = [
      ["Background", "background"], ["Alignment", "alignment"], ["Player", "playerName"]
    ];
    var identityHtml = '<div class="dnd-sheet__identity">' + identityFields.map(function(f) {
      var label = f[0], key = f[1];
      var val = state.editing
        ? '<input class="dnd-sheet__cell-input" data-draft-field="' + key + '" value="' + esc(draft[key]) + '">'
        : esc(char[key] || (key === "playerName" ? "\u2014" : ""));
      return '<div class="dnd-sheet__identity-cell"><div class="dnd-sheet__cell-label">' + label + '</div><div class="dnd-sheet__cell-value">' + val + '</div></div>';
    }).join("") + '</div>';

    // UPDATED: coreStats block turns into input fields when state.editing is active
    var coreStatsHtml = '';
    if (state.editing) {
      coreStatsHtml = '<div class="dnd-sheet__corestats" style="grid-template-columns: repeat(5, 1fr); gap:4px;">' +
        '<div class="dnd-sheet__corestat"><input type="number" class="dnd-sheet__corestat-val-input" id="sheetAcInput" value="' + draft.ac + '" style="width:100%; text-align:center;"><div class="dnd-sheet__corestat-sub">AC</div></div>' +
        '<div class="dnd-sheet__corestat"><input type="number" class="dnd-sheet__corestat-val-input" id="sheetInitInput" value="' + draft.customInitiative + '" style="width:100%; text-align:center;"><div class="dnd-sheet__corestat-sub">INIT</div></div>' +
        '<div class="dnd-sheet__corestat"><input type="number" class="dnd-sheet__corestat-val-input" id="sheetSpeedInput" value="' + draft.customSpeed + '" style="width:100%; text-align:center;"><div class="dnd-sheet__corestat-sub">SPEED</div></div>' +
        '<div class="dnd-sheet__corestat"><input type="number" class="dnd-sheet__corestat-val-input" id="sheetProfInput" value="' + draft.customProficiency + '" style="width:100%; text-align:center;"><div class="dnd-sheet__corestat-sub">PROF</div></div>' +
        '<div class="dnd-sheet__corestat"><input type="number" class="dnd-sheet__corestat-val-input" id="sheetXpInput" value="' + draft.customXp + '" style="width:100%; text-align:center;"><div class="dnd-sheet__corestat-sub">XP</div></div>' +
      '</div>';
    } else {
      var coreStats = [
        ["AC", char.ac, "Armor Class"],
        ["INIT", (initVal >= 0 ? '+' + initVal : initVal), "Initiative"],
        ["SPD", speedVal + "ft", "Speed"],
        ["PROF", "+" + pb, "Proficiency"],
        ["XP", xpVal.toLocaleString(), "Experience"]
      ];
      coreStatsHtml = '<div class="dnd-sheet__corestats">' + coreStats.map(function(s) {
        return '<div class="dnd-sheet__corestat"><div class="dnd-sheet__corestat-val">' + s[1] + '</div><div class="dnd-sheet__corestat-sub">' + s[2] + '</div></div>';
      }).join("") + '</div>';
    }

    var hpHtml;
    if (state.editing) {
      hpHtml = '<div class="dnd-sheet__hp">' +
        '<div class="dnd-sheet__hp-editrow">' +
          '<div class="dnd-sheet__hp-field"><label class="dnd-sheet__hp-editlabel">Current HP</label><input type="number" class="dnd-sheet__hp-editinput" id="hpCurrentInput" value="' + draft.hp.current + '"></div>' +
          '<div class="dnd-sheet__hp-field"><label class="dnd-sheet__hp-editlabel">Max HP</label><input type="number" class="dnd-sheet__hp-editinput" id="hpMaxInput" value="' + draft.hp.max + '"></div>' +
          '<div class="dnd-sheet__hp-field"><label class="dnd-sheet__hp-editlabel">Temp HP</label><input type="number" class="dnd-sheet__hp-editinput" id="hpTempInput" value="' + (draft.hp.temp || 0) + '"></div>' +
        '</div>' +
      '</div>';
    } else {
      var pct = Math.max(0, Math.min(1, char.hp.current / char.hp.max));
      var col = hpColor(char.hp.current, char.hp.max);
      hpHtml = '<div class="dnd-sheet__hp">' +
        '<div class="dnd-sheet__hp-toprow">' +
          '<span class="dnd-sheet__hp-toplabel">HIT POINTS</span>' +
          '<span class="dnd-sheet__hp-topvalue">' + char.hp.current + ' / ' + char.hp.max + (char.hp.temp > 0 ? ' <span style="color:var(--dnd-color-accent)">(+' + char.hp.temp + ')</span>' : '') + '</span>' +
        '</div>' +
        '<div class="dnd-sheet__hp-bar"><div class="dnd-sheet__hp-bar-fill" style="width:' + (pct * 100) + '%;background:' + col + '"></div></div>' +
      '</div>';
    }

    var tabsHtml = '<div class="dnd-sheet__tabs">' + ["stats", "skills", "notes"].map(function(t) {
      return '<button class="dnd-sheet__tab' + (state.tab === t ? ' dnd-sheet__tab--active' : '') + '" data-tab="' + t + '">' + t + '</button>';
    }).join("") + '</div>';

    var tabContentHtml = renderTabContent(char, draft, pb);

    panel.innerHTML = headerHtml + identityHtml + coreStatsHtml + hpHtml + tabsHtml +
      '<div class="dnd-sheet__tabcontent">' + tabContentHtml + '</div>';

    wireSheetEvents(char, pb);
  }

  function renderTabContent(char, draft, pb) {
    if (state.tab === "stats") {
      var abilitiesHtml = '<div><div class="dnd-section-header">' + icon("shield", 12) + ' Ability Scores</div><div class="dnd-abilities">' +
        ABILITY_KEYS.map(function(ab) {
          if (state.editing) {
            return '<div class="dnd-ability">' +
              '<span class="dnd-ability__label">' + ab + '</span>' +
              '<input type="number" min="1" max="30" class="dnd-ability__input" data-draft-ability="' + ab + '" value="' + draft.abilities[ab] + '">' +
              '<span class="dnd-ability__mod" data-ability-mod="' + ab + '">' + modStr(draft.abilities[ab]) + '</span>' +
            '</div>';
          }
          var prof = !!char.savingThrows[ab];
          return '<div class="dnd-ability">' +
            '<span class="dnd-ability__label">' + ABILITY_LABELS[ab].slice(0, 3) + '</span>' +
            '<div class="dnd-ability__box"><span class="dnd-ability__score">' + char.abilities[ab] + '</span><span class="dnd-ability__mod' + (prof ? ' dnd-ability__mod--proficient' : '') + '">' + modStr(char.abilities[ab]) + '</span></div>' +
          '</div>';
        }).join("") + '</div></div>';

      var savesHtml = '<div><div class="dnd-section-header">' + icon("skull", 12) + ' Saving Throws</div><div class="dnd-saves">' +
        ABILITY_KEYS.map(function(ab) {
          var srcAbilities = state.editing ? draft.abilities : char.abilities;
          var srcSaves = state.editing ? draft.savingThrows : char.savingThrows;
          var isProf = !!srcSaves[ab];
          var bonus = mod(srcAbilities[ab]) + (isProf ? pb : 0);
          var dot = state.editing
            ? '<button class="dnd-save__dot' + (isProf ? ' dnd-save__dot--on' : '') + '" data-save-prof="' + ab + '"></button>'
            : '<div class="dnd-save__dot' + (isProf ? ' dnd-save__dot--on' : '') + '"></div>';
          return '<div class="dnd-save">' +
            dot +
            '<span class="dnd-save__name">' + ab.toUpperCase() + '</span>' +
            '<span class="dnd-save__bonus' + (bonus >= 0 ? ' dnd-save__bonus--pos' : '') + '">' + (bonus >= 0 ? '+' + bonus : bonus) + '</span>' +
          '</div>';
        }).join("") + '</div></div>';

      var passivesHtml = '<div><div class="dnd-section-header">' + icon("bookOpen", 12) + ' Passive Scores</div>' +
        (state.editing
          ? '<div class="dnd-passives dnd-passives--edit">' + PASSIVE_DEFS.map(function(d) {
              return '<div class="dnd-passive"><input type="number" class="dnd-passive__input" id="sheetPassive_' + d.short + '" value="' + draft[d.custom] + '"><div class="dnd-passive__label">' + d.label + '</div></div>';
            }).join("") + '</div>'
          : '<div class="dnd-passives">' + PASSIVE_DEFS.map(function(d) {
              var val = getPassiveValue(char, d, pb);
              return '<div class="dnd-passive"><div class="dnd-passive__val">' + val + '</div><div class="dnd-passive__label">' + d.label + '</div></div>';
            }).join("") + '</div>') +
        '</div>';

      var featsHtml = renderFeatsSection(char, draft);

      var equipHtml = '<div><div class="dnd-section-header">' + icon("sword", 12) + ' Equipment</div>' +
        (state.editing
          ? '<textarea class="dnd-textarea" rows="4" id="equipmentInput">' + esc(draft.equipment) + '</textarea>'
          : '<p class="dnd-longtext' + (char.equipment ? '' : ' dnd-longtext--empty') + '">' + (char.equipment ? esc(char.equipment) : 'No equipment listed.') + '</p>') +
        '</div>';

      var featHtml = '<div><div class="dnd-section-header">' + icon("star", 12) + ' Features &amp; Traits</div>' +
        (state.editing
          ? '<textarea class="dnd-textarea" rows="4" id="featuresInput">' + esc(draft.features) + '</textarea>'
          : '<p class="dnd-longtext' + (char.features ? '' : ' dnd-longtext--empty') + '">' + (char.features ? esc(char.features) : 'No features listed.') + '</p>') +
        '</div>';

      return abilitiesHtml + savesHtml + passivesHtml + featsHtml + equipHtml + featHtml;
    }

    if (state.tab === "skills") {
      var rows = SKILLS.map(function(skill) {
        var srcSkills = state.editing ? draft.skills : char.skills;
        var prof = (srcSkills[skill.name] && srcSkills[skill.name].proficient) || false;
        var exp = (srcSkills[skill.name] && srcSkills[skill.name].expertise) || false;
        var bonus = mod(char.abilities[skill.ability]) + (exp ? pb * 2 : prof ? pb : 0);
        var marks;
        if (state.editing) {
          marks = '<button class="dnd-skill__dot' + (prof ? ' dnd-skill__dot--on' : '') + '" data-skill-prof="' + esc(skill.name) + '"></button>' +
                  '<button class="dnd-skill__square" data-skill-exp="' + esc(skill.name) + '" style="background:' + (exp ? "var(--dnd-color-primary)" : "transparent") + ';border:1px solid rgba(139,26,26,0.5);border-radius:2px"></button>';
        } else {
          marks = '<div class="dnd-skill__dot' + (prof ? ' dnd-skill__dot--on' : '') + '"></div>' + (exp ? '<div class="dnd-skill__square"></div>' : '');
        }
        return '<div class="dnd-skill"><div class="dnd-skill__marks">' + marks + '</div>' +
          '<span class="dnd-skill__name">' + esc(skill.name) + '</span>' +
          '<span class="dnd-skill__ability">' + skill.ability.toUpperCase() + '</span>' +
          '<span class="dnd-skill__bonus' + ((prof || exp) ? ' dnd-skill__bonus--active' : '') + '">' + (bonus >= 0 ? '+' + bonus : bonus) + '</span>' +
        '</div>';
      }).join("");
      return '<div><div class="dnd-section-header">' + icon("bookOpen", 12) + ' Skills</div><div class="dnd-skills">' + rows + '</div></div>';
    }

    if (state.editing) {
      return '<div><div class="dnd-section-header">' + icon("scroll", 12) + ' Notes &amp; Backstory</div>' +
        '<textarea class="dnd-textarea" rows="12" id="notesInput" placeholder="Write your character\'s backstory, session notes...">' + esc(draft.notes) + '</textarea></div>';
    }
    return '<div><div class="dnd-section-header">' + icon("scroll", 12) + ' Notes &amp; Backstory</div>' +
      '<div class="dnd-longtext' + (char.notes ? '' : ' dnd-longtext--empty') + '">' + (char.notes ? esc(char.notes) : 'No notes yet.') + '</div></div>';
  }

  function renderFeatsSection(char, draft) {
    var list = state.editing ? (draft.feats || []) : (char.feats || []);
    var bodyHtml;

    if (state.editing) {
      bodyHtml = list.map(function(f) {
        var mode = f.displayMode === "number" ? "number" : "dots";
        return '<div class="dnd-feat dnd-feat--edit" data-feat-row="' + f.id + '">' +
          '<input type="text" class="dnd-feat__name-input" data-feat-name="' + f.id + '" value="' + esc(f.name) + '" placeholder="e.g. Action Surge, Ki Points">' +
          '<div class="dnd-feat__maxwrap"><label>Slots</label><input type="number" min="0" max="99" class="dnd-feat__max-input" data-feat-max="' + f.id + '" value="' + f.max + '"></div>' +
          '<div class="dnd-feat__modewrap"><label>Track as</label><select class="dnd-feat__mode-select" data-feat-mode="' + f.id + '">' +
            '<option value="dots"' + (mode === "dots" ? " selected" : "") + '>Dots</option>' +
            '<option value="number"' + (mode === "number" ? " selected" : "") + '>Number</option>' +
          '</select></div>' +
          '<button type="button" class="dnd-feat__remove" data-feat-remove="' + f.id + '" title="Remove feat">' + icon("x", 12) + '</button>' +
        '</div>';
      }).join("") +
      '<button type="button" class="dnd-feat__add" id="addFeatBtn">' + icon("plus", 12) + ' Add Feat</button>';
    } else if (list.length === 0) {
      bodyHtml = '<p class="dnd-longtext dnd-longtext--empty">No trackable feats yet.</p>';
    } else {
      bodyHtml = list.map(function(f) {
        var used = f.used || 0, max = f.max || 0;
        var mode = f.displayMode === "number" ? "number" : "dots";
        var trackerHtml;
        if (mode === "number") {
          trackerHtml = '<div class="dnd-feat__stepper">' +
            '<button type="button" class="dnd-feat__step" data-feat-step="' + f.id + '" data-step-dir="-1"' + (used <= 0 ? ' disabled' : '') + ' aria-label="Decrease">' + icon("minus", 12) + '</button>' +
            '<span class="dnd-feat__stepval">' + used + '</span>' +
            '<button type="button" class="dnd-feat__step" data-feat-step="' + f.id + '" data-step-dir="1"' + (used >= max ? ' disabled' : '') + ' aria-label="Increase">' + icon("plus", 12) + '</button>' +
          '</div>';
        } else {
          var circles = "";
          for (var i = 0; i < max; i++) {
            circles += '<button type="button" class="dnd-feat__circle' + (i < used ? ' dnd-feat__circle--filled' : '') + '" data-feat-circle="' + f.id + '" data-circle-index="' + i + '"></button>';
          }
          trackerHtml = '<div class="dnd-feat__circles">' + circles + '</div>';
        }
        return '<div class="dnd-feat">' +
          '<span class="dnd-feat__name">' + esc(f.name || "Unnamed") + '</span>' +
          trackerHtml +
          '<span class="dnd-feat__count">' + used + '/' + max + '</span>' +
        '</div>';
      }).join("");
    }

    return '<div><div class="dnd-section-header">' + icon("flame", 12) + ' Feats &amp; Slots</div><div class="dnd-feats">' + bodyHtml + '</div></div>';
  }

  function wireSheetEvents(char, pb) {
    var closeBtn = document.getElementById("sheetCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeSheetPanel);

    document.getElementById("sheetOverlay").onclick = function(e) {
      if (e.target.id === "sheetOverlay") closeSheetPanel();
    };
    document.getElementById("sheetPanel").addEventListener("click", function(e) { e.stopPropagation(); });

    var editBtn = document.getElementById("sheetEditBtn");
    if (editBtn) editBtn.addEventListener("click", function() {
      state.editing = true; state.draft = JSON.parse(JSON.stringify(char)); renderSheet();
    });

    var saveBtn = document.getElementById("sheetSaveBtn");
    if (saveBtn) saveBtn.addEventListener("click", function() {
      var draft = state.draft;
      var nameInput = document.getElementById("sheetNameInput");
      if (nameInput) draft.name = nameInput.value;
      
      // UPDATED: Core Header Edit commit assignments
      var lvlInp = document.getElementById("sheetLevelInput"); if (lvlInp) draft.level = +lvlInp.value || 1;
      var clsInp = document.getElementById("sheetClassInput"); if (clsInp) draft.class = clsInp.value;
      var rceInp = document.getElementById("sheetRaceInput"); if (rceInp) draft.race = rceInp.value;

      ["background", "alignment", "playerName"].forEach(function(key) {
        var el = document.querySelector('[data-draft-field="' + key + '"]');
        if (el) draft[key] = el.value;
      });
      
      var acInput = document.getElementById("sheetAcInput"); if (acInput) draft.ac = +acInput.value;
      
      // UPDATED: Core Stats input commit saves
      var initInp = document.getElementById("sheetInitInput"); if (initInp) draft.customInitiative = +initInp.value;
      var spdInp = document.getElementById("sheetSpeedInput"); if (spdInp) draft.customSpeed = +spdInp.value;
      var prfInp = document.getElementById("sheetProfInput"); if (prfInp) draft.customProficiency = +prfInp.value;
      var xpInp = document.getElementById("sheetXpInput"); if (xpInp) draft.customXp = +xpInp.value;

      var hc = document.getElementById("hpCurrentInput"), hm = document.getElementById("hpMaxInput"), ht = document.getElementById("hpTempInput");
      if (hc) draft.hp.current = +hc.value;
      if (hm) draft.hp.max = +hm.value;
      if (ht) draft.hp.temp = +ht.value;
      
      ABILITY_KEYS.forEach(function(ab) {
        var el = document.querySelector('[data-draft-ability="' + ab + '"]');
        if (el) draft.abilities[ab] = +el.value;
      });
      var eq = document.getElementById("equipmentInput"); if (eq) draft.equipment = eq.value;
      var ft = document.getElementById("featuresInput"); if (ft) draft.features = ft.value;
      var nt = document.getElementById("notesInput"); if (nt) draft.notes = nt.value;

      PASSIVE_DEFS.forEach(function(d) {
        var pInp = document.getElementById("sheetPassive_" + d.short);
        if (pInp) draft[d.custom] = +pInp.value || 0;
      });

      if (draft.feats) {
        draft.feats.forEach(function(f) {
          f.name = (f.name || "").trim();
          f.max = Math.max(0, parseInt(f.max, 10) || 0);
          f.used = Math.min(Math.max(0, parseInt(f.used, 10) || 0), f.max);
        });
        draft.feats = draft.feats.filter(function(f) { return f.name !== ""; });
      }

      for (var k in draft) { char[k] = draft[k]; }
      state.editing = false;
      state.draft = null;
      saveData();
      renderAll();
      renderSheet();
    });

    var cancelBtn = document.getElementById("sheetCancelBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", function() {
      state.editing = false; state.draft = null; renderSheet();
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function(btn) {
      btn.addEventListener("click", function() {
        state.tab = btn.getAttribute("data-tab");
        renderSheet();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-draft-ability]"), function(inp) {
      inp.addEventListener("input", function() {
        var ab = inp.getAttribute("data-draft-ability");
        var modEl = document.querySelector('[data-ability-mod="' + ab + '"]');
        if (modEl) modEl.textContent = modStr(+inp.value || 0);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-save-prof]"), function(btn) {
      btn.addEventListener("click", function() {
        var ab = btn.getAttribute("data-save-prof");
        var draft = state.draft;
        draft.savingThrows[ab] = !draft.savingThrows[ab];
        renderSheet();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-skill-prof]"), function(btn) {
      btn.addEventListener("click", function() {
        var name = btn.getAttribute("data-skill-prof");
        var draft = state.draft;
        if (!draft.skills[name]) draft.skills[name] = { proficient: false, expertise: false };
        draft.skills[name].proficient = !draft.skills[name].proficient;
        renderSheet();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-skill-exp]"), function(btn) {
      btn.addEventListener("click", function() {
        var name = btn.getAttribute("data-skill-exp");
        var draft = state.draft;
        if (!draft.skills[name]) draft.skills[name] = { proficient: false, expertise: false };
        draft.skills[name].expertise = !draft.skills[name].expertise;
        renderSheet();
      });
    });

    // Feat slot circles (view mode — usable without entering edit mode)
    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-circle]"), function(btn) {
      btn.addEventListener("click", function() {
        var featId = btn.getAttribute("data-feat-circle");
        var idx = +btn.getAttribute("data-circle-index");
        var feat = (char.feats || []).filter(function(f) { return f.id === featId; })[0];
        if (!feat) return;
        var used = feat.used || 0;
        feat.used = (idx < used) ? idx : idx + 1;
        saveData();
        renderSheet();
        renderMain();
      });
    });

    // Feat number stepper (view mode — usable without entering edit mode)
    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-step]"), function(btn) {
      btn.addEventListener("click", function() {
        var featId = btn.getAttribute("data-feat-step");
        var dir = +btn.getAttribute("data-step-dir");
        var feat = (char.feats || []).filter(function(f) { return f.id === featId; })[0];
        if (!feat) return;
        var max = feat.max || 0;
        var used = feat.used || 0;
        feat.used = Math.max(0, Math.min(max, used + dir));
        saveData();
        renderSheet();
        renderMain();
      });
    });

    // Feat editing (add / remove / rename / adjust slots) — edit mode only
    var addFeatBtn = document.getElementById("addFeatBtn");
    if (addFeatBtn) addFeatBtn.addEventListener("click", function() {
      var draft = state.draft;
      if (!draft.feats) draft.feats = [];
      draft.feats.push({ id: mkId(), name: "", max: 1, used: 0, displayMode: "dots" });
      renderSheet();
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-remove]"), function(btn) {
      btn.addEventListener("click", function() {
        var id = btn.getAttribute("data-feat-remove");
        var draft = state.draft;
        draft.feats = draft.feats.filter(function(f) { return f.id !== id; });
        renderSheet();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-name]"), function(inp) {
      inp.addEventListener("input", function() {
        var id = inp.getAttribute("data-feat-name");
        var f = (state.draft.feats || []).filter(function(x) { return x.id === id; })[0];
        if (f) f.name = inp.value;
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-max]"), function(inp) {
      inp.addEventListener("input", function() {
        var id = inp.getAttribute("data-feat-max");
        var f = (state.draft.feats || []).filter(function(x) { return x.id === id; })[0];
        if (f) f.max = +inp.value || 0;
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-feat-mode]"), function(sel) {
      sel.addEventListener("change", function() {
        var id = sel.getAttribute("data-feat-mode");
        var f = (state.draft.feats || []).filter(function(x) { return x.id === id; })[0];
        if (f) f.displayMode = sel.value;
      });
    });
  }

  /* ==========================================================================
     RENDER: Modals
     ========================================================================== */
  function renderModals() {
    renderNewCharModal();
    renderNewCampModal();
    renderDeleteModal(); 
  }

  function renderNewCharModal() {
    var overlay = document.getElementById("newCharOverlay");
    var modal = document.getElementById("newCharModal");
    if (!state.showNewChar) { overlay.classList.remove("dnd-overlay--open"); modal.innerHTML = ""; return; }

    modal.innerHTML =
      '<div class="dnd-modal__head"><h3 class="dnd-modal__title">New Character</h3><button class="dnd-modal__close" id="newCharCloseBtn">' + icon("x", 16) + '</button></div>' +
      [["Character Name", "ncName", "text"], ["Race", "ncRace", "text"], ["Class", "ncClass", "text"], ["Player Name (optional)", "ncPlayer", "text"]].map(function(f) {
        return '<div class="dnd-field"><label class="dnd-field__label">' + f[0] + '</label><input type="' + f[2] + '" class="dnd-field__input" id="' + f[1] + '" placeholder="' + f[0] + '"></div>';
      }).join("") +
      '<div class="dnd-field"><label class="dnd-field__label">Level</label><input type="number" min="1" max="20" class="dnd-field__input" id="ncLevel" value="1"></div>' +
      '<button class="dnd-modal__submit" id="ncSubmitBtn">Create Character</button>';

    overlay.classList.add("dnd-overlay--open");

    document.getElementById("newCharCloseBtn").addEventListener("click", function() { state.showNewChar = false; renderModals(); });
    overlay.onclick = function(e) { if (e.target === overlay) { state.showNewChar = false; renderModals(); } };
    modal.addEventListener("click", function(e) { e.stopPropagation(); });

    document.getElementById("ncSubmitBtn").addEventListener("click", function() {
      var name = document.getElementById("ncName").value.trim();
      if (!name) return;
      var camp = getCampaign();
      camp.characters.push(newCharacter({
        name: name,
        race: document.getElementById("ncRace").value,
        class: document.getElementById("ncClass").value,
        playerName: document.getElementById("ncPlayer").value,
        level: +document.getElementById("ncLevel").value || 1,
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
      }));
      state.showNewChar = false;
      saveData();
      renderModals(); renderAll();
    });
  }

  function renderNewCampModal() {
    var overlay = document.getElementById("newCampOverlay");
    var modal = document.getElementById("newCampModal");
    if (!state.showNewCampaign) { overlay.classList.remove("dnd-overlay--open"); modal.innerHTML = ""; return; }

    var isEditing = !!state.editingCampaignId;
    var modalTitle = isEditing ? "Edit Campaign" : "New Campaign";
    var submitText = isEditing ? "Save Changes" : "Create Campaign";

    var currentCamp = isEditing ? campaigns.filter(function(c) { return c.id === state.editingCampaignId; })[0] : null;
    var currentName = currentCamp ? currentCamp.name : "";
    var currentSetting = currentCamp ? currentCamp.setting : "";
    var currentDm = currentCamp ? currentCamp.dm : "";

    modal.innerHTML =
      '<div class="dnd-modal__head"><h3 class="dnd-modal__title">' + modalTitle + '</h3><button class="dnd-modal__close" id="newCampCloseBtn">' + icon("x", 16) + '</button></div>' +
      '<div class="dnd-field"><label class="dnd-field__label">Campaign Name</label><input type="text" class="dnd-field__input" id="ncmpName" placeholder="Campaign Name" value="' + esc(currentName) + '"></div>' +
      '<div class="dnd-field"><label class="dnd-field__label">Setting / World</label><input type="text" class="dnd-field__input" id="ncmpSetting" placeholder="Setting / World" value="' + esc(currentSetting) + '"></div>' +
      '<div class="dnd-field"><label class="dnd-field__label">Dungeon Master</label><input type="text" class="dnd-field__input" id="ncmpDm" placeholder="Dungeon Master" value="' + esc(currentDm) + '"></div>' +
      '<button class="dnd-modal__submit" id="ncmpSubmitBtn">' + submitText + '</button>';

    overlay.classList.add("dnd-overlay--open");

    var handleClose = function() {
      state.showNewCampaign = false;
      state.editingCampaignId = null;
      renderModals();
    };

    document.getElementById("newCampCloseBtn").addEventListener("click", handleClose);
    overlay.onclick = function(e) { if (e.target === overlay) handleClose(); };
    modal.addEventListener("click", function(e) { e.stopPropagation(); });

    document.getElementById("ncmpSubmitBtn").addEventListener("click", function() {
      var name = document.getElementById("ncmpName").value.trim();
      if (!name) return;

      if (isEditing) {
        if (currentCamp) {
          currentCamp.name = name;
          currentCamp.setting = document.getElementById("ncmpSetting").value;
          currentCamp.dm = document.getElementById("ncmpDm").value;
        }
      } else {
        var camp = { id: mkId(), name: name, setting: document.getElementById("ncmpSetting").value, dm: document.getElementById("ncmpDm").value, characters: [] };
        campaigns.push(camp);
        state.selectedCampaign = camp.id;
      }

      state.showNewCampaign = false;
      state.editingCampaignId = null;
      saveData();
      renderModals(); renderAll();
    });
  }

  function renderDeleteModal() {
    var overlay = document.getElementById("deleteOverlay");
    var modal = document.getElementById("deleteModal");

    if (state.deleteCampaignTarget) {
      var targetCamp = campaigns.filter(function(c) { return c.id === state.deleteCampaignTarget; })[0];
      if (!targetCamp) { state.deleteCampaignTarget = null; overlay.classList.remove("dnd-overlay--open"); modal.innerHTML = ""; return; }

      modal.innerHTML =
        '<div class="dnd-modal__head" style="gap:0.75rem">' + icon("flame", 20) + '<h3 class="dnd-modal__title">Delete Campaign?</h3></div>' +
        '<p class="dnd-confirm__text">This will permanently delete the campaign <strong style="color:var(--dnd-color-foreground)">' + esc(targetCamp.name) + '</strong> and all of its adventurers.</p>' +
        '<div class="dnd-confirm__actions"><button class="dnd-btn" id="confirmDeleteCampBtn">Delete</button><button class="dnd-btn--ghost" id="cancelDeleteCampBtn" style="border-radius:var(--dnd-radius)">Cancel</button></div>';

      overlay.classList.add("dnd-overlay--open");

      var closeCampDelete = function() { state.deleteCampaignTarget = null; renderModals(); };
      document.getElementById("cancelDeleteCampBtn").addEventListener("click", closeCampDelete);
      overlay.onclick = function(e) { if (e.target === overlay) closeCampDelete(); };
      modal.addEventListener("click", function(e) { e.stopPropagation(); });

      document.getElementById("confirmDeleteCampBtn").addEventListener("click", function() {
        campaigns = campaigns.filter(function(c) { return c.id !== state.deleteCampaignTarget; });
        if (campaigns.length > 0) {
          state.selectedCampaign = campaigns[0].id;
        } else {
          state.selectedCampaign = null;
        }
        state.selectedChar = null;
        closeSheetPanel();
        state.deleteCampaignTarget = null;
        saveData();
        renderModals(); renderAll();
      });
      return;
    }

    if (state.deleteTarget) {
      var camp = getCampaign();
      var target = camp.characters.filter(function(c) { return c.id === state.deleteTarget; })[0];
      if (!target) { state.deleteTarget = null; overlay.classList.remove("dnd-overlay--open"); modal.innerHTML = ""; return; }

      modal.innerHTML =
        '<div class="dnd-modal__head" style="gap:0.75rem">' + icon("flame", 20) + '<h3 class="dnd-modal__title">Remove Character?</h3></div>' +
        '<p class="dnd-confirm__text">This will permanently remove <strong style="color:var(--dnd-color-foreground)">' + esc(target.name) + '</strong> from the campaign.</p>' +
        '<div class="dnd-confirm__actions"><button class="dnd-btn" id="confirmDeleteBtn">Remove</button><button class="dnd-btn--ghost" id="cancelDeleteBtn" style="border-radius:var(--dnd-radius)">Cancel</button></div>';

      overlay.classList.add("dnd-overlay--open");

      document.getElementById("cancelDeleteBtn").addEventListener("click", function() { state.deleteTarget = null; renderModals(); });
      overlay.onclick = function(e) { if (e.target === overlay) { state.deleteTarget = null; renderModals(); } };
      modal.addEventListener("click", function(e) { e.stopPropagation(); });

      document.getElementById("confirmDeleteBtn").addEventListener("click", function() {
        var camp = getCampaign();
        camp.characters = camp.characters.filter(function(c) { return c.id !== state.deleteTarget; });
        if (state.selectedChar === state.deleteTarget) { state.selectedChar = null; closeSheetPanel(); }
        state.deleteTarget = null;
        saveData();
        renderModals(); renderAll();
      });
      return;
    }

    overlay.classList.remove("dnd-overlay--open");
    modal.innerHTML = "";
  }

  /* ==========================================================================
     Mobile sidebar toggle
     ========================================================================== */
  var hamburgerBtn = document.getElementById("hamburgerBtn");
  var sidebar = document.getElementById("sidebar");
  var sidebarOverlay = document.getElementById("sidebarOverlay");

  function openSidebarMobile() {
    state.sidebarOpen = true;
    sidebar.classList.add("dnd-sidebar--open");
    sidebarOverlay.classList.add("dnd-sidebar__overlay--open");
    hamburgerBtn.setAttribute("aria-expanded", "true");
  }
  function closeSidebarMobile() {
    state.sidebarOpen = false;
    sidebar.classList.remove("dnd-sidebar--open");
    sidebarOverlay.classList.remove("dnd-sidebar__overlay--open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
  }
  hamburgerBtn.addEventListener("click", function() {
    if (state.sidebarOpen) closeSidebarMobile(); else openSidebarMobile();
  });
  sidebarOverlay.addEventListener("click", closeSidebarMobile);

  /* ==========================================================================
     Init
     ========================================================================== */
  function renderAll() {
    renderSidebar();
    renderMain();
  }

  document.getElementById("newCampaignBtn").addEventListener("click", function() {
    state.showNewCampaign = true;
    renderModals();
  });

  document.getElementById("resetDataBtn").addEventListener("click", function() {
    if (!window.confirm("Reset all saved campaigns and characters back to the default sample data? This cannot be undone.")) return;
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    campaigns = JSON.parse(JSON.stringify(DEFAULT_CAMPAIGNS));
    state.selectedCampaign = campaigns[0].id;
    state.selectedChar = null;
    state.editing = false;
    state.draft = null;
    closeSheetPanel();
    saveData();
    renderAll();
  });

  saveData();

  renderAll();
  renderModals();

})();