/*
 * 近视 Mod — Degrees of Lewdity 0.5.12.x
 * ---------------------------------------------------------------
 * 变量 $myopia：近视度数，0 ~ 1000，可为任意实数。
 * 学习会使度数上升，达到 1000 后不再增加。
 * 度数 > 100 时获得【近视】特质（由本 Mod 在特质面板中显示）。
 * 度数达到 50 起可在医院眼科做激光手术，费用随度数变化。
 * 睡觉之外，需要佩戴带 glasses 属性的面饰，或隐形眼镜。
 * 度数越高，走路时摔倒的概率越大，摔倒会增加疼痛。
 * ---------------------------------------------------------------
 * $myopiaLang：模组文本语言，"zh" 或 "en"，每个存档独立，默认按游戏文本自动判断。
 * 所有可调参数都在下面的 CONFIG 中。
 */
(function () {
	"use strict";

	var CONFIG = {
		maxDegree: 1000,              // 近视度数上限
		traitThreshold: 100,          // 大于该值获得【近视】特质
		roundUnit: 50,                // 日志显示时向上取整的单位

		// 学习增长：先有潜伏期，之后按当前度数加速
		studyRate: 0.25,              // 增长系数
		studyOnsetHours: 10,          // 学习约 10 小时后开始明显上涨
		lessonFactor: 0.5,            // 上课算作一半强度的学习
		uncorrectedStudyFactor: 0.5,  // 有【近视】特质但没戴眼镜/隐形眼镜时，学习效率减半
		arcadeFactor: 0.8,            // 游戏厅玩游戏时的用眼强度

		// 摔倒：每小时概率 = fallBaseChancePerHour * (度数 / 1000)^2
		fallBaseChancePerHour: 0.30,
		uncorrectedFallMultiplier: 2, // 没戴矫正视力的东西时，摔倒概率翻倍
		fallPain: 4,                  // 摔倒疼痛，和原版绊倒的 <<pain 4>> 一致

		// 验光与处方眼镜：镜框统一价，镜片按度数分档
		examCost: 500,                // 验光费用（便士，£5）
		examBlurThreshold: 150,       // 镜片度数与实际度数相差超过这个值，就不够用了
		frameCost: 4000,              // 镜框价格（便士）
		lensTiers: [
			{ max: 200, cost: 8000 },
			{ max: 400, cost: 12000 },
			{ max: 600, cost: 16000 },
			{ max: 800, cost: 20000 },
			{ max: 1000, cost: 24000 }
		],

		// 防雾喷雾
		sprayPrice: 800,              // 每瓶价格（便士）
		sprayUses: 20,                // 每瓶使用次数
		sprayDurationHours: 2,        // 单次有效时长

		// 镜片起雾：雾量 0 ~ 100，记在具体的眼镜上
		fogTemperature: 0,            // 低于这个气温（摄氏度）才会起雾
		fogGainPerHour: 12,           // 冷天在室外每小时积累的雾量
		fogDecayPerHour: 24,          // 不在冷天室外时每小时消退的雾量
		fogNoticeThreshold: 60,       // 雾量到这个值提醒一次
		fogFallThreshold: 60,         // 雾量到这个值才可能因为看不清而摔倒
		fogStudyThreshold: 50,        // 雾量影响到读书的门槛
		fogStudyFactor: 0.5,          // 起雾时的读书效率
		fogCombatThreshold: 50,       // 雾量影响到战斗的门槛
		fogCombatPenalty: 150,        // 满雾时相当于多出 150 点技能难度

		// 街上被嘲笑的概率
		mockChanceStreet: 0.06,
		mockChanceSchool: 0.07,
		mockChanceLibrary: 0.05,

		// 眼镜控
		glassesHoursNeeded: 100,      // 累计佩戴框架眼镜的小时数
		glassesLovesNeeded: 10,       // 与戴眼镜 NPC 的好感增加次数
		glassesLoveBonus: 0.15,       // 好感增加加快 15%（按整数概率结算）

		// 进入这些段落时，视为完成了一次学习（单位：分钟）
		studyMinutesOnEnter: {
			"Library Study": 20,
			"Library Study Exposed": 20,
			"History Classroom Study": 20,
			"Science Classroom Study": 20,
			"Asylum Study": 50,
			"Robin Study Back": 60
		}
	};

	function vars() {
		return typeof State !== "undefined" && State.variables ? State.variables : null;
	}

	/* ---------- 语言 ---------- */

	// 返回 "zh" / "en"，判断不出来时返回 null
	function detectLang() {
		try {
			var opts = typeof V === "function" ? V("options") : null;
			if (opts && typeof opts.language === "string") {
				if (/^zh/i.test(opts.language)) return "zh";
				if (/^en/i.test(opts.language)) return "en";
			}
		} catch (e) {}
		try {
			var story = typeof Story !== "undefined" ? Story : window.Story;
			var passage = story && typeof story.get === "function" ? story.get("Hospital Foyer") : null;
			var src = passage ? String(passage.text || "") : "";
			if (src) return /[\u4e00-\u9fa5]/.test(src) ? "zh" : "en";
		} catch (e) {}
		return null;
	}

	function lang() {
		var v = vars();
		if (!v) return "zh";
		if (v.myopiaLang !== "en" && v.myopiaLang !== "zh") {
			var detected = detectLang();
			if (detected) v.myopiaLang = detected;
		}
		return v.myopiaLang === "en" ? "en" : "zh";
	}

	function L(zh, en) {
		return lang() === "en" ? en : zh;
	}

	/* ---------- 数值 ---------- */

	function clampDegree(value) {
		var n = Number(value);
		if (!isFinite(n)) n = 0;
		if (n < 0) n = 0;
		if (n > CONFIG.maxDegree) n = CONFIG.maxDegree;
		return n;
	}

	function ensure() {
		var v = vars();
		if (!v) return null;
		if (typeof v.myopia !== "number" || !isFinite(v.myopia)) v.myopia = 0;
		v.myopia = clampDegree(v.myopia);
		if (typeof v.myopiaFalls !== "number") v.myopiaFalls = 0;
		if (typeof v.myopiaStudy !== "number" || !isFinite(v.myopiaStudy)) v.myopiaStudy = v.myopia * 2;
		if (typeof v.myopiaSurgeryCount !== "number") v.myopiaSurgeryCount = 0;
		if (typeof v.myopiaAsylumLensGiven !== "number") v.myopiaAsylumLensGiven = 0;
		if (typeof v.myopiaAsylumLensPending !== "number") v.myopiaAsylumLensPending = 0;
		if (typeof v.myopiaCombatLine !== "number") v.myopiaCombatLine = 0;
		if (typeof v.myopiaGlassesSpeech !== "number") v.myopiaGlassesSpeech = 0;
		if (typeof v.myopiaExamined !== "number") v.myopiaExamined = -1;
		v.myopiaExamCost = CONFIG.examCost;
		v.myopiaRoundUnit = CONFIG.roundUnit;
		if (typeof v.myopiaFallReason !== "string") v.myopiaFallReason = "";
		if (typeof v.myopiaSprayUses !== "number") v.myopiaSprayUses = 0;
		if (typeof v.myopiaSprayLastsUntil !== "number") v.myopiaSprayLastsUntil = 0;
		if (typeof v.myopiaSprayAuto !== "boolean") v.myopiaSprayAuto = false;
		if (typeof v.myopiaFog !== "number") v.myopiaFog = 0;
		if (typeof v.myopiaFogLastsUntil !== "number") v.myopiaFogLastsUntil = 0;
		if (typeof v.myopiaMockWhere !== "string") v.myopiaMockWhere = "";
		if (typeof v.myopiaCourtyardFallPending !== "number") v.myopiaCourtyardFallPending = 0;
		if (typeof v.myopiaGlassesHours !== "number" || !isFinite(v.myopiaGlassesHours)) v.myopiaGlassesHours = 0;
		if (typeof v.myopiaGlassesLoves !== "number") v.myopiaGlassesLoves = 0;
		if (typeof v.myopiaGlassesUnlocked !== "number") v.myopiaGlassesUnlocked = 0;
		if (typeof v.myopiaGlassesFetish !== "boolean") v.myopiaGlassesFetish = false;
		if (typeof v.myopiaScreen !== "number" || !isFinite(v.myopiaScreen)) v.myopiaScreen = 0;
		if (typeof v.myopiaFallPending !== "number") v.myopiaFallPending = 0;
		if (typeof v.myopiaMockForce !== "number") v.myopiaMockForce = 0;
		if (!Array.isArray(v.myopiaMessages)) v.myopiaMessages = [];
		return v;
	}

	function degree() {
		var v = ensure();
		return v ? v.myopia : 0;
	}

	function stamp() {
		var v = ensure();
		return v && typeof v.timeStamp === "number" ? v.timeStamp : 0;
	}

	function hasTrait() {
		return degree() > CONFIG.traitThreshold;
	}

	function isSleeping() {
		var v = ensure();
		return !!(v && typeof v.sleephour === "number" && v.sleephour > 0);
	}

	function faceGlasses() {
		var v = ensure();
		if (!v || !v.worn || !v.worn.face) return false;
		var face = v.worn.face;
		return Array.isArray(face.type) && face.type.indexOf("glasses") !== -1;
	}

	// 脸上的眼镜对象本身；面饰槽里没有眼镜时返回 null
	function faceItem() {
		var v = ensure();
		if (!v || !v.worn || !v.worn.face) return null;
		var face = v.worn.face;
		return Array.isArray(face.type) && face.type.indexOf("glasses") !== -1 ? face : null;
	}

	// 处方度数；没有这个字段的是装饰眼镜
	function itemRx(item) {
		if (!item || typeof item.myopiaRx !== "number" || !isFinite(item.myopiaRx)) return null;
		return Math.max(0, Math.min(CONFIG.maxDegree, item.myopiaRx));
	}

	function glassesRx() {
		return itemRx(faceItem());
	}

	function isDecorative() {
		return !!faceItem() && glassesRx() === null;
	}

	function itemFog(item) {
		if (!item || typeof item.myopiaFog !== "number" || !isFinite(item.myopiaFog)) return 0;
		return Math.max(0, Math.min(100, item.myopiaFog));
	}

	function setItemFog(item, value) {
		if (!item) return;
		item.myopiaFog = Math.max(0, Math.min(100, Math.round(Number(value) * 10) / 10));
	}

	function currentFog() {
		return itemFog(faceItem());
	}

	function hasContacts() {
		var v = ensure();
		if (!v || !v.makeup || !v.makeup.eyelenses) return false;
		var lenses = v.makeup.eyelenses;
		if (typeof lenses === "string") return lenses !== "" && lenses !== "0";
		var left = lenses.left;
		var right = lenses.right;
		return (left !== 0 && left !== "0" && left != null) || (right !== 0 && right !== "0" && right != null);
	}

	function hasCorrection() {
		if (hasContacts()) return true;
		var rx = glassesRx();
		return rx !== null && !rxOutdated();
	}

	// 最近一次验光结果，-1 表示从未验光；显示时以 50 度为单位
	function examinedDegree() {
		var v = ensure();
		if (!v) return -1;
		if (typeof v.myopiaExamined !== "number" || v.myopiaExamined < 0) return -1;
		return Math.ceil(v.myopiaExamined / CONFIG.roundUnit) * CONFIG.roundUnit;
	}

	// 这副镜片的度数已经不够用：实际度数和镜片度数差超过阈值
	function rxOutdated() {
		if (!hasTrait()) return false;
		var rx = glassesRx();
		if (rx === null) return false;
		return degree() - rx > CONFIG.examBlurThreshold;
	}

	// 兼容旧的日志调用
	function prescriptionOutdated() {
		return rxOutdated();
	}

	// 防雾喷雾：照原版防晒霜的写法，一瓶若干次，每次两小时
	var MyopiaSpray = {
		get bottle() {
			return { price: CONFIG.sprayPrice, uses: CONFIG.sprayUses };
		},
		get duration() {
			return CONFIG.sprayDurationHours * 3600;
		},
		get usesLeft() {
			var v = ensure();
			return v ? Math.max(0, v.myopiaSprayUses | 0) : 0;
		},
		addUses: function (uses) {
			var v = ensure();
			if (!v) return;
			v.myopiaSprayUses = Math.max(0, (v.myopiaSprayUses | 0) + (uses == null ? CONFIG.sprayUses : uses));
		},
		isApplied: function () {
			var item = faceItem();
			return !!(item && item.myopiaSprayUntil && stamp() < item.myopiaSprayUntil);
		},
		get timeLeft() {
			var item = faceItem();
			return item && item.myopiaSprayUntil ? Math.max(0, item.myopiaSprayUntil - stamp()) : 0;
		},
		apply: function () {
			var v = ensure();
			var item = faceItem();
			if (!v || !item) return false;
			if ((v.myopiaSprayUses | 0) <= 0) return false;
			v.myopiaSprayUses = Math.max(0, (v.myopiaSprayUses | 0) - 1);
			item.myopiaSprayUntil = stamp() + MyopiaSpray.duration;
			setItemFog(item, 0);
			item.myopiaFogNotice = 0;
			return true;
		},
		remove: function () {
			var item = faceItem();
			if (item) item.myopiaSprayUntil = 0;
		},
		get autoApply() {
			var v = ensure();
			return !!(v && v.myopiaSprayAuto);
		},
		set autoApply(value) {
			var v = ensure();
			if (v) v.myopiaSprayAuto = !!value;
		}
	};
	if (typeof window !== "undefined") window.MyopiaSpray = MyopiaSpray;

	// 室外气温，拿不到就不判定
	function outsideTemperature() {
		try {
			if (window.Weather && typeof window.Weather.temperature === "number" && isFinite(window.Weather.temperature)) {
				return window.Weather.temperature;
			}
		} catch (e) {}
		return null;
	}

	// 冷天在室外戴框架眼镜时镜片起雾，雾量记在这副眼镜上；换一副就不受影响
	function updateFog(minutes) {
		var v = ensure();
		if (!v) return;
		var item = faceItem();
		if (!item) return;
		if (MyopiaSpray.isApplied()) {
			if (itemFog(item) > 0) setItemFog(item, 0);
			return;
		}

		var temp = outsideTemperature();
		var cold = temp !== null && temp < CONFIG.fogTemperature && v.outside && !isSleeping() && !v.combat;

		// 自动补喷只在可能起雾的天气里生效
		if (cold && v.myopiaSprayAuto && MyopiaSpray.usesLeft > 0) {
			var bound = false;
			try {
				bound = typeof window.pcAreArmsBound === "function" && window.pcAreArmsBound("any");
			} catch (e) {}
			if (!bound) MyopiaSpray.apply();
		}

		var hours = minutes / 60;
		var fog = itemFog(item);
		if (cold) {
			var strength = 1 + (CONFIG.fogTemperature - temp) / 10;
			fog += CONFIG.fogGainPerHour * strength * hours;
		} else {
			fog -= CONFIG.fogDecayPerHour * hours;
		}
		setItemFog(item, fog);

		if (itemFog(item) >= CONFIG.fogNoticeThreshold && !item.myopiaFogNotice) {
			item.myopiaFogNotice = 1;
			queue(
				L(
					"你的镜片蒙上了一层白雾，眼前的东西都糊成了影子。",
					"Your lenses fog over, and the world smears into pale shapes."
				)
			);
		} else if (itemFog(item) < CONFIG.fogNoticeThreshold) {
			item.myopiaFogNotice = 0;
		}
	}

	// --- 眼镜控 ---
	// 严格判定：只认面饰对象的 type 里含 glasses；Sydney 的眼镜是独立状态
	function itemHasGlassesType(item) {
		if (!item || typeof item !== "object" || Array.isArray(item)) return false;
		var type = item.type;
		if (Array.isArray(type)) return type.indexOf("glasses") !== -1;
		if (typeof type === "string") return type === "glasses";
		return false;
	}

	function faceHasGlasses(face) {
		if (!face) return false;
		if (Array.isArray(face)) return face.some(itemHasGlassesType);
		return itemHasGlassesType(face);
	}

	function npcWearsGlasses(name) {
		var v = ensure();
		if (!v) return false;
		// Sydney 的眼镜是 $sydney.glasses 记的状态，不放在面饰槽里
		if (name === "Sydney") {
			var s = v.sydney && v.sydney.glasses;
			return s === "glasses" || s === "playerbought";
		}
		var list = v.NPCNameList || [];
		var index = list.indexOf(name);
		if (index < 0) return false;
		var npc = (v.NPCName || [])[index];
		if (!npc) return false;
		if (faceHasGlasses(npc.face)) return true;
		if (npc.outfit && faceHasGlasses(npc.outfit.face)) return true;
		if (npc.clothes && faceHasGlasses(npc.clothes.face)) return true;
		if (Array.isArray(npc.outfits)) {
			for (var i = 0; i < npc.outfits.length; i++) {
				var outfit = npc.outfits[i];
				if (outfit && typeof outfit === "object" && faceHasGlasses(outfit.face)) return true;
			}
		}
		return false;
	}

	function checkGlassesUnlock() {
		var v = ensure();
		if (!v || v.myopiaGlassesUnlocked) return;
		if (v.myopiaGlassesHours >= CONFIG.glassesHoursNeeded && v.myopiaGlassesLoves >= CONFIG.glassesLovesNeeded) {
			v.myopiaGlassesUnlocked = 1;
			queue(
				L(
					"你发现自己总会多看戴眼镜的人几眼。也许可以在态度里想想这件事。",
					"You catch yourself looking twice at people in glasses. Perhaps it is worth thinking about under Attitudes."
				)
			);
		}
	}

	// 供原版 npcincr 调用：返回调整后的好感值，并记录互动次数
	function loveGain(name, value) {
		var v = ensure();
		var amount = Number(value);
		if (!v || !isFinite(amount) || amount <= 0) return value;
		if (!npcWearsGlasses(name)) return amount;

		v.myopiaGlassesLoves += 1;
		if (v.myopiaGlassesFetish) {
			// 按 15% 的期望值做整数结算：+1 有 15% 概率变成 +2
			var extra = Math.floor(amount * CONFIG.glassesLoveBonus + Math.random());
			amount += extra;
		}
		checkGlassesUnlock();
		return amount;
	}
	if (typeof window !== "undefined") window.myopiaLoveGain = loveGain;

	function queue(message) {
		var v = ensure();
		if (v && message) v.myopiaMessages.push(message);
	}

	function addStudy(minutes, factor) {
		return addEyeStrain(minutes, factor, false);
	}

	// 屏幕时间（游戏厅之类）也涨度数，但不计入“学习时间”
	function addEyeStrain(minutes, factor, screen) {
		var v = ensure();
		if (!v || !(minutes > 0)) return;
		var before = clampDegree(v.myopia);
		if (screen) v.myopiaScreen += minutes;
		else v.myopiaStudy += minutes;
		var hours = (v.myopiaStudy + v.myopiaScreen) / 60;
		// 近距离用眼的“潜伏期”：用眼时间越长，度数越容易开始上涨
		var onset = 1 - Math.exp(-hours / CONFIG.studyOnsetHours);
		var rate = CONFIG.studyRate * onset * (0.15 + 0.85 * before / CONFIG.maxDegree);
		if (before > CONFIG.traitThreshold && !hasCorrection()) rate *= CONFIG.uncorrectedStudyFactor;
		if (factor) rate *= factor;
		// 镜片起雾时看不清字，读书效率下降
		if (hasTrait() && currentFog() >= CONFIG.fogStudyThreshold) rate *= CONFIG.fogStudyFactor;
		var after = Math.min(CONFIG.maxDegree, before + minutes * rate);
		v.myopia = after;
		if (before <= CONFIG.traitThreshold && after > CONFIG.traitThreshold) {
			queue(L(
				"你的眼睛有些酸涩，远处的字迹模糊成一片。你眯起眼，还是看不清。",
				"Your eyes ache, and the writing across the room blurs into a smear. You squint, but it does not help."
			));
		}
	}

	function isSafeFallContext() {
		var v = ensure();
		if (!v) return false;

		var location = String(v.location || "");
		var indoorAllowed = location === "prison" || location === "asylum";
		if (!v.outside && !indoorAllowed) return false;
		if (isSleeping() || v.combat || v.molestationstart || Number(v.underwater) > 0) return false;

		var allowed = ["town", "park", "forest", "beach", "plains", "school", "school_rear_courtyard", "home", "prison", "asylum"];
		if (allowed.indexOf(location) === -1) return false;

		var title = String((typeof State !== "undefined" && State.passage) || "");
		if (/Kylar|Basement|Sewer|Mine|Cave|Pub|Underwater|Tentacle|Nightmare|Dream|Tower|Temple|Manor|Mansion|Island|Cabin|Eden|Wolf|Blackjack|Brothel|Strip|Club|Office|Lesson|Classroom|Exam|Hospital|Bedroom|Bully/i.test(title)) {
			return false;
		}
		return true;
	}

	function rollFall(minutes) {
		var v = ensure();
		if (!v || !(minutes > 0)) return;
		if (!isSafeFallContext()) return;

		var d = clampDegree(v.myopia);
		if (d <= 0 || !hasTrait()) return;

		// 戴眼镜时本来不会摔倒。镜片起雾、度数不够，或只是装饰镜，都会让镜片不再可靠
		var outdated = false;
		if (faceGlasses()) {
			if (currentFog() >= CONFIG.fogFallThreshold) {
				v.myopiaFallReason = "fogged";
			} else if (glassesRx() === null) {
				v.myopiaFallReason = "decorative";
			} else if (rxOutdated()) {
				outdated = true;
				v.myopiaFallReason = "outdated";
			} else {
				return;
			}
		} else if (hasContacts()) {
			return;
		} else {
			v.myopiaFallReason = "uncorrected";
		}
		var p = CONFIG.fallBaseChancePerHour * Math.pow(d / CONFIG.maxDegree, 2);
		if (!outdated && hasTrait()) p *= CONFIG.uncorrectedFallMultiplier;
		p = Math.min(0.9, Math.max(0, p));

		var probability = 1 - Math.pow(1 - p, minutes / 60);
		if (Math.random() >= probability) return;

		v.myopiaFalls += 1;
		if (v.location === "asylum" && hasTrait() && !v.myopiaAsylumLensGiven) {
			v.myopiaAsylumLensPending = 1;
		}
		// 摔倒单独开一段场景，而不是接在下一个段落开头
		v.myopiaFallPending = 1;
	}

	// 上一个段落里判定摔倒后，跳进摔倒场景，之后再回到原本要去的段落
	function maybeFallScene() {
		var v = ensure();
		if (!v || !v.myopiaFallPending) return;
		if (typeof State === "undefined") return;
		if (State.passage === "Myopia Fall") return;
		if (!State.passage) return;
		v.myopiaFallReturn = State.passage;
		v.myopiaFallPending = 0;
		window.setTimeout(function () {
			playPassage("Myopia Fall");
		}, 0);
	}

	function onTimePass(seconds) {
		var v = ensure();
		if (!v) return;
		var minutes = Number(seconds) / 60;
		if (!(minutes > 0)) return;

		// 上课时间（在学校）也算学习时长，强度减半
		if (v.schoollesson === 1 && v.location === "school") {
			addStudy(minutes, CONFIG.lessonFactor);
		}

		// 在游戏厅打游戏同样伤眼
		if (String(v.location) === "arcade") {
			addEyeStrain(minutes, CONFIG.arcadeFactor, true);
		}

		// 清醒并戴着框架眼镜时累计佩戴时长（隐形眼镜不算）
		if (faceGlasses() && !isSleeping()) {
			v.myopiaGlassesHours += minutes / 60;
			checkGlassesUnlock();
		}

		updateFog(minutes);
		rollFall(minutes);
	}

	function hookTime() {
		var T = typeof Time !== "undefined" ? Time : window.Time;
		if (!T || typeof T.pass !== "function" || T.__myopiaPatched) return;
		var original = T.pass;
		T.pass = function (seconds) {
			var result = original.apply(this, arguments);
			try {
				onTimePass(seconds);
			} catch (e) {
				if (window.console) console.error("[Myopia] time hook error", e);
			}
			return result;
		};
		T.__myopiaPatched = true;
	}

	function onPassageInit() {
		ensure();
		lang();
		hookTime();
		hookCombatSkill();
		var v = vars();
		armCombatSpeech();
		checkGlassesUnlock();
		// 调试用：地址栏带 #myopia-debug 时打开调试面板
		if (v && typeof location !== "undefined" && location.hash === "#myopia-debug") v.debug = 1;
		if (v) {
			// 段落开始时的状态，用来判断这一段的剧情有没有弄坏眼镜
			v.myopiaWasGlasses = v.worn && v.worn.face && Array.isArray(v.worn.face.type) && v.worn.face.type.indexOf("glasses") !== -1 ? 1 : 0;
		}
		var title = typeof State !== "undefined" ? State.passage : "";
		window.__myopiaLastInit = title;
		// 诊所配镜借用原版 v2 商店：进门前挂分类与价格，离开还原
		// 诊所配镜商店的挂载/还原在 Engine.play 包装里完成：:passageinit 触发时
		// State.passage 还是上一段，拿不到目标段落名。
		// 中庭踩碎眼镜：等事件结束、回到中庭之后再必定摔一次
		if (v && v.myopiaCourtyardFallPending && (title === "School Front Courtyard" || title === "School Rear Courtyard")) {
			v.myopiaCourtyardFallPending = 0;
			v.myopiaFallPending = 1;
			v.myopiaFallReason = "broken";
		}
		var minutes = CONFIG.studyMinutesOnEnter[title];
		// 教室里的“课前学习”和“课前休息”共用同一个段落：$phase 为 0 时是休息
		if (minutes && (title === "History Classroom Study" || title === "Science Classroom Study") && v && v.phase === 0) {
			minutes = 0;
		}
		if (minutes) addStudy(minutes, 1);
	}

	function currentPassage() {
		var passages = document.querySelectorAll("#passages > .passage");
		return passages.length ? passages[passages.length - 1] : null;
	}

	// 插到段落里第一条链接前面。链接有时被包在 span / div 里，
	// 这时 passage.insertBefore(block, link) 会抛 NotFoundError。
	function insertBlock(passage, block) {
		var link = passage.querySelector("a.link-internal");
		if (link) {
			var node = link;
			while (node.parentNode && node.parentNode !== passage) node = node.parentNode;
			// 链接前面的图标要和链接贴在一起，插到图标之前
			while (node.previousElementSibling && node.previousElementSibling.tagName === "IMG") {
				node = node.previousElementSibling;
			}
			if (node.parentNode === passage) {
				passage.insertBefore(block, node);
				return;
			}
		}
		passage.appendChild(block);
	}

	function showNotices() {
		var v = ensure();
		if (!v || !v.myopiaMessages.length) return;
		var passage = currentPassage();
		if (!passage) return;

		var wrap = document.createElement("div");
		for (var i = 0; i < v.myopiaMessages.length; i++) {
			var notice = document.createElement("div");
			notice.className = "myopia-text";
			notice.innerHTML = v.myopiaMessages[i];
			wrap.appendChild(notice);
		}
		passage.insertBefore(wrap, passage.firstChild);
		v.myopiaMessages.length = 0;
	}

	function overlayKey() {
		var overlay = document.getElementById("customOverlay");
		return overlay ? overlay.getAttribute("data-overlay") : null;
	}

	function journalHtml() {
		var examined = examinedDegree();
		var text;
		if (examined < 0) {
			text = L("近视度数：从未验光", "Myopia: never had your eyes tested");
		} else {
			text = L(
				'近视度数：<span class="gold">' + examined + "</span> 度（上次验光）",
				'Myopia: <span class="gold">' + examined + "</span> degrees (last test)"
			);
		}
		if (hasTrait()) {
			text += L('（<span class="red">近视</span>）', ' (<span class="red">Myopic</span>)');
			if (examined < 0) {
				text += L(
					"。<span class=\"red\">你还没有验过光，去眼科诊所查一下就能知道度数。</span>",
					" <span class=\"red\">You have never had your eyes tested. The eye clinic can tell you your prescription.</span>"
				);
			} else if (isDecorative()) {
				text += L(
					'。<span class="red">你戴的是装饰眼镜，它不能矫正视力。</span>',
					' <span class="red">Your glasses are decorative, and do not correct your eyesight.</span>'
				);
			} else if (rxOutdated()) {
				text += L(
					'。<span class="red">这副镜片的度数已经不够用了，看东西发虚，该去配新镜片了。</span>',
					' <span class="red">Your lenses no longer match your eyes. Everything is soft at the edges. Time for new ones.</span>'
				);
			} else if (currentFog() >= CONFIG.fogFallThreshold) {
				text += L(
					'。<span class="red">镜片蒙着雾，看什么都隔着一层白。</span>',
					' <span class="red">Your lenses are fogged over, and everything is behind a white haze.</span>'
				);
			} else if (isSleeping()) {
				text += L("。你正在睡觉。", " You are asleep.");
			} else if (hasCorrection()) {
				text += L("。你已经戴好了眼镜或隐形眼镜。", " Your glasses or contact lenses are in place.");
			} else {
				text += L(
					'。<span class="red">你没有佩戴眼镜或隐形眼镜，看东西有些吃力。</span>',
					' <span class="red">You are not wearing glasses or contact lenses, and everything is a strain to look at.</span>'
				);
			}
		}
		return text;
	}

	function decorateJournal() {
		if (overlayKey() !== "journal") return;
		var content = document.getElementById("customOverlayContent");
		if (!content) return;
		var list = content.querySelector("ul.journal");
		if (!list || list.querySelector("li.myopia-journal")) return;

		var item = document.createElement("li");
		item.className = "myopia-journal";
		item.innerHTML = journalHtml();
		list.insertBefore(item, list.firstChild);
	}

	function decorateTraits() {
		if (overlayKey() !== "traits") return;
		var lists = document.getElementById("traitLists");
		if (!lists) return;

		var box = lists.querySelector(".traitList .traits") || lists.querySelector(".traitListReducedText .traits");
		if (!box) {
			var heading = lists.querySelector("div > h4");
			if (heading) box = heading.parentNode;
		}
		if (!box) return;

		if (hasTrait() && !box.querySelector(".myopia-trait-myopia")) {
			var row = document.createElement("div");
			row.className = "trait myopia-trait-myopia";
			row.innerHTML = L(
				'<span class="red">近视</span> - <small>你的视力很差。睡觉之外，你必须佩戴眼镜或隐形眼镜，否则容易摔倒，读书也会变得吃力。</small>',
				'<span class="red">Myopic</span> - <small>Your eyesight is bad. Outside of sleep, you need glasses or contact lenses, or you will trip and struggle to read.</small>'
			);
			box.appendChild(row);
		}

		if (v_glassesFetish() && !box.querySelector(".myopia-trait-glasses")) {
			var glassesRow = document.createElement("div");
			glassesRow.className = "trait myopia-trait-glasses";
			glassesRow.innerHTML = L(
				'<span class="gold">眼镜控</span> - <small>你对戴眼镜的人更容易产生好感。</small>',
				'<span class="gold">Glasses Fetishist</span> - <small>You warm to people who wear glasses more easily.</small>'
			);
			box.appendChild(glassesRow);
		}
	}

	function v_glassesFetish() {
		var v = ensure();
		return !!(v && v.myopiaGlassesFetish);
	}

	function playPassage(passage) {
		try {
			var sc = window.SugarCube;
			if (sc && sc.Engine && typeof sc.Engine.play === "function") {
				sc.Engine.play(passage);
				return true;
			}
			if (typeof Engine !== "undefined" && Engine && typeof Engine.play === "function") {
				Engine.play(passage);
				return true;
			}
			if (window.Engine && typeof window.Engine.play === "function") {
				window.Engine.play(passage);
				return true;
			}
		} catch (e) {
			if (window.console) console.error("[Myopia] playPassage error", e);
		}
		return false;
	}

	// 镜子里的防雾喷雾：有 TweeReplacer 时由补丁直接生成，没有时在这里补上
	// 化妆品店里加上防雾喷雾的货架条目
	function injectClinicLink() {
		var passage = currentPassage();
		if (!passage || passage.querySelector("a.myopia-clinic-link")) return;

		var anchor = passage.querySelector('a[data-passage="Pharmacy"]');
		if (!anchor) {
			var links = passage.querySelectorAll("a");
			for (var i = 0; i < links.length; i++) {
				if (/药房|Pharmacy/i.test(links[i].textContent || "")) {
					anchor = links[i];
					break;
				}
			}
		}
		if (!anchor) return;

		var link = document.createElement("a");
		link.className = "link-internal macro-link myopia-clinic-link";
		link.setAttribute("data-passage", "Myopia Eye Clinic");
		var v = ensure();
		var icon = null;
		if (!v.options || v.options.images !== 0) {
			icon = document.createElement("img");
			icon.className = "icon";
			icon.src = "img/misc/icon/contacts.png";
			icon.alt = "";
		}
		link.appendChild(document.createTextNode(L("眼科诊所", "Eye clinic")));
		link.addEventListener("click", function (event) {
			event.preventDefault();
			playPassage("Myopia Eye Clinic");
		});

		var br = anchor.nextElementSibling;
		while (br && br.tagName !== "BR") br = br.nextElementSibling;
		if (br && br.parentNode) {
			br.parentNode.insertBefore(link, br.nextSibling);
			if (icon) {
				br.parentNode.insertBefore(icon, link);
				br.parentNode.insertBefore(document.createTextNode("\u00a0"), link);
			}
			br.parentNode.insertBefore(document.createElement("br"), link.nextSibling);
		} else if (anchor.parentNode) {
			anchor.parentNode.insertBefore(link, anchor.nextSibling);
			if (icon) {
				anchor.parentNode.insertBefore(icon, link);
				anchor.parentNode.insertBefore(document.createTextNode("\u00a0"), link);
			}
		}
	}

	function courtyardFall() {
		var title = typeof State !== "undefined" ? State.passage : "";
		if (title !== "Glasses Refuse" && title !== "Glasses Plead") return;
		var v = ensure();
		if (!hasTrait()) return;
		// 这一段会把脸上的眼镜弄坏：段落开始时戴着眼镜，段落结束后脸变成 naked
		if (!v.myopiaWasGlasses) return;
		if (!v.worn || !v.worn.face || v.worn.face.name !== "naked") return;

		// 先记下来，等玩家点 Next 离开踩碎事件、回到中庭时再摔
		v.myopiaCourtyardFallPending = 1;
	}

	function asylumLensEvent() {
		var v = ensure();
		if (!v.myopiaAsylumLensPending) return;
		if (!v.myopiaAsylumLensGiven && String(v.location) !== "asylum") return;
		if (v.myopiaAsylumLensGiven) {
			v.myopiaAsylumLensPending = 0;
			return;
		}

		v.myopiaAsylumLensPending = 0;
		v.myopiaAsylumLensGiven = 1;

		try {
			if (faceGlasses()) {
				window.SugarCube.Wikifier.wikifyEval('<<generalUndress "wardrobe" "face">>');
			}
		} catch (e) {
			if (window.console) console.error("[Myopia] asylum undress error", e);
		}

		v.makeup = v.makeup || {};
		v.makeup.eyelenses = { left: "black", right: "black" };
		v.makeup.owned = v.makeup.owned || {};
		if (!Array.isArray(v.makeup.owned.eyelenses)) v.makeup.owned.eyelenses = [];
		if (v.makeup.owned.eyelenses.indexOf("black") === -1) v.makeup.owned.eyelenses.push("black");

		var passage = currentPassage();
		if (!passage) return;
		var block = document.createElement("div");
		block.className = "myopia-asylum-lenses myopia-text";
		block.innerHTML = (lang() === "en"
			? "You fall. Before you can get up, an orderly is already at your side, helping you to your feet." +
				"<br><br>\"The doctor wants to see you.\"" +
				"<br><br>You are taken to a consulting room. The doctor has you sit down and looks at your face." +
				"<br><br>\"No glass in the asylum,\" the doctor says. \"It makes a fine knife.\"" +
				"<br><br>The doctor takes your glasses and hands you a small case. Inside is a pair of black contact lenses." +
				"<br><br>You put them in, and the world comes back into focus.<br><br>"
			: "你摔倒在地。还没等你爬起来，一名护工已经走到你身边，把你扶了起来。" +
				"<br><br>“医生要见你。”" +
				"<br><br>你被带到诊室。医生让你坐下，看了看你的脸。" +
				"<br><br>“精神病院里不能留眼镜腿。”医生说，“那东西能当刀子用。”" +
				"<br><br>医生收走了你的眼镜，递给你一个小小的镜盒。里面是一副黑色的隐形眼镜。" +
				"<br><br>你把它戴上，世界重新变得清晰。<br><br>");
		insertBlock(passage, block);
	}

	function statisticsTabActive() {
		var tabs = document.getElementById("overlayTabs");
		if (!tabs) return true;
		var buttons = tabs.querySelectorAll("button");
		var v = ensure();
		var index = v && v.options && v.options.closeButtonMobile ? 1 : 0;
		var target = buttons[index];
		if (!target) return true;
		return target.classList.contains("tab-selected");
	}

	function decorateStatistics() {
		if (overlayKey() !== "statistics") return;
		if (!statisticsTabActive()) return;
		var content = document.getElementById("customOverlayContent");
		if (!content || content.querySelector(".myopia-stats")) return;
		var $ = jq();
		if (!$) return;
		// 追加在原版数据的最后，样式和原版的 foldout 一致
		var holder = document.createElement("div");
		holder.className = "myopia-stats";
		content.appendChild(holder);
		try {
			$(holder).wiki("<<myopiaStatistics>>");
		} catch (e) {
			holder.parentNode.removeChild(holder);
			if (window.console) console.error("[Myopia] statistics error", e);
		}
	}

	// 战斗台词由原版的 combatspeech 输出：我们用 TweeReplacer 在
	// speech.twee 的对话链最前面插了一段眼镜分支，这里只负责开关。
	function armCombatSpeech() {
		var v = ensure();
		if (!v) return;
		if (!v.combat) {
			v.myopiaCombatLine = 0;
			v.myopiaGlassesSpeech = 0;
			return;
		}
		if (v.myopiaCombatLine || !hasTrait() || !faceGlasses()) return;
		var npc = v.NPCList && v.NPCList[0];
		var desc = npc ? String(npc.fullDescription || npc.name || "") : "";
		if (npc && npc.monster) return;
		if (/wraith|ghost|spectre|phantom|tentacle|slime|plant|beast|monster|machine|ivory|angel|demon/i.test(desc)) return;
		v.myopiaGlassesSpeech = 1;
	}

	function resetCombatSpeech() {
		var v = ensure();
		if (!v) return;
		if (!v.combat) {
			v.myopiaCombatLine = 0;
			v.myopiaGlassesSpeech = 0;
		}
	}

	// 街上有近视又戴着框架眼镜时，偶尔会有路人嘲讽
	function streetMock() {
		var v = ensure();
		if (!v) return;
		if (!hasTrait() || !faceGlasses()) return;
		if (v.combat || isSleeping()) return;
		if (typeof State === "undefined") return;
		if (State.passage === "Myopia Mock") return;

		var where = null;
		var chance = 0;
		var location = String(v.location || "");
		if (location === "town" && v.outside) {
			where = "street";
			chance = CONFIG.mockChanceStreet;
		} else if (location === "school" && State.passage === "Hallways") {
			where = "school";
			chance = CONFIG.mockChanceSchool;
		} else if (location === "school" && State.passage === "School Library") {
			where = "library";
			chance = CONFIG.mockChanceLibrary;
		}
		if (!where) return;
		if (!v.myopiaMockForce && Math.random() > chance) return;

		v.myopiaMockForce = 0;
		v.myopiaMockWhere = where;
		v.myopiaMockReturn = State.passage;
		window.setTimeout(function () {
			playPassage("Myopia Mock");
		}, 0);
	}

	function sydneyGlassesLine() {
		if (typeof State === "undefined" || State.passage !== "Sydney Shopping Glasses") return;
		if (!hasTrait()) return;
		var passage = currentPassage();
		if (!passage || passage.querySelector(".myopia-sydney-line")) return;

		var en = lang() === "en";
		var text = faceGlasses()
			? (en ? "Sydney glances at your glasses. \"Are you short-sighted too?\"" : "悉尼看了看你的眼镜。“你也近视吗？”")
			: (en ? "Sydney notices you squinting at the lenses on the shelf. \"Are you short-sighted too?\"" : "悉尼注意到你眯着眼看货架上的镜片。“你也近视吗？”");
		var block = document.createElement("div");
		block.className = "myopia-sydney-line myopia-text";
		block.innerHTML = text + "<br><br>";
		insertBlock(passage, block);
	}

	/* ---------- 诊所配镜 ---------- */

	var MYOPIA_FRAMES = ["glasses", "reading glasses", "half moon glasses", "low frame glasses", "deep frame glasses"];

	var MyopiaShop = {
		frames: MYOPIA_FRAMES,
		frameCost: function () {
			return CONFIG.frameCost;
		},
		lensCost: function (rx) {
			var value = Math.max(0, Math.min(CONFIG.maxDegree, Number(rx) || 0));
			for (var i = 0; i < CONFIG.lensTiers.length; i++) {
				if (value <= CONFIG.lensTiers[i].max) return CONFIG.lensTiers[i].cost;
			}
			return CONFIG.lensTiers[CONFIG.lensTiers.length - 1].cost;
		},
		costFor: function () {
			return MyopiaShop.frameCost() + MyopiaShop.lensCost(examinedDegree());
		},
		lensCostFor: function () {
			return MyopiaShop.lensCost(examinedDegree());
		},
		priceText: function (value) {
			var amount = Number(value) || 0;
			return "£" + (amount % 100 === 0 ? amount / 100 : (amount / 100).toFixed(2));
		},
		label: function (name) {
			var zh = {
				"glasses": "眼镜",
				"reading glasses": "阅读眼镜",
				"half moon glasses": "半月形眼镜",
				"low frame glasses": "低框眼镜",
				"deep frame glasses": "深框眼镜"
			};
			return lang() === "en" ? name : zh[name] || name;
		},
		examinedText: function () {
			var rx = examinedDegree();
			if (rx < 0) return L("未验光", "not tested");
			return L(rx + " 度", rx + " degrees");
		},
		// 同一副镜片换度数，比整副重配便宜
		canRelens: function () {
			var item = faceItem();
			if (!item || itemRx(item) === null) return false;
			return examinedDegree() >= 0 && itemRx(item) !== examinedDegree();
		},
		buy: function (name) {
			var v = ensure();
			if (!v || examinedDegree() < 0) return false;
			var cost = MyopiaShop.costFor();
			if (v.money < cost) return false;
			var base = null;
			try {
				base = setup.clothes.face.find(function (item) {
					return item.name === name;
				});
			} catch (e) {}
			if (!base) return false;
			v.money -= cost;
			var item = JSON.parse(JSON.stringify(base));
			item.myopiaRx = examinedDegree();
			item.myopiaFog = 0;
			item.myopiaFogNotice = 0;
			item.myopiaSprayUntil = 0;
			v.wardrobe = v.wardrobe || {};
			if (!Array.isArray(v.wardrobe.face)) v.wardrobe.face = [];
			v.wardrobe.face.push(item);
			queue(L("你把配好的眼镜收进了衣柜。", "You put the new glasses away in your wardrobe."));
			return true;
		},
		relens: function () {
			var v = ensure();
			var item = faceItem();
			if (!v || examinedDegree() < 0 || !item || itemRx(item) === null) return false;
			var cost = MyopiaShop.lensCostFor();
			if (v.money < cost) return false;
			v.money -= cost;
			var oldRx = itemRx(item);
			item.myopiaRx = examinedDegree();
			// 衣柜里同一副（同名、同旧度数）的镜片一起换掉，避免脱下后拿到旧的
			try {
				(v.wardrobe.face || []).forEach(function (other) {
					if (other !== item && other.name === item.name && itemRx(other) === oldRx) other.myopiaRx = item.myopiaRx;
				});
			} catch (e) {}
			queue(L("镜片换好了，世界重新变得清楚。", "The new lenses click into place, and the world sharpens."));
			return true;
		},
		/* 借用原版 v2 服装店页面：进入诊所配镜时把 5 副镜框挂到 "optician" 分类，
		   价格临时改成「镜框 + 当前处方镜片」，离开段落时还原。 */
		v2Active: false,
		setupTemplates: function () {
			try {
				return setup.clothes.face || [];
			} catch (e) {
				return [];
			}
		},
		prepareV2: function () {
			var v = ensure();
			if (!v) return;
			var lens = MyopiaShop.lensCostFor();
			MyopiaShop.setupTemplates().forEach(function (item) {
				if (MYOPIA_FRAMES.indexOf(item.name) < 0) return;
				if (item.__myopiaBaseCost === undefined) item.__myopiaBaseCost = item.cost;
				if (!Array.isArray(item.shop)) item.shop = [];
				if (item.shop.indexOf("optician") < 0) item.shop.push("optician");
				item.cost = CONFIG.frameCost + lens;
				item.myopiaOptician = 1;
				item.myopiaRx = -1;
			});
			MyopiaShop.v2Active = true;
			v.myopiaShopActive = 1;
			if (!v.wardrobes) v.wardrobes = {};
		},
		restoreV2: function () {
			var v = ensure();
			MyopiaShop.v2Active = false;
			if (v) v.myopiaShopActive = 0;
			MyopiaShop.setupTemplates().forEach(function (item) {
				if (MYOPIA_FRAMES.indexOf(item.name) < 0) return;
				if (item.__myopiaBaseCost !== undefined) {
					item.cost = item.__myopiaBaseCost;
					delete item.__myopiaBaseCost;
				}
				delete item.myopiaOptician;
				delete item.myopiaRx;
			});
		},
		stampItem: function (item) {
			var v = ensure();
			if (!v || v.myopiaShopActive !== 1) return;
			if (!item || item.myopiaOptician !== 1) return;
			var rx = examinedDegree();
			item.myopiaRx = rx >= 0 ? rx : 0;
			item.myopiaFog = 0;
			item.myopiaFogNotice = 0;
			item.myopiaSprayUntil = 0;
			item.myopiaSprayUses = 0;
			delete item.myopiaOptician;
			delete item.myopiaRxNew;
		},
		// 由补丁插在原版 shopbuyv2 的购买之后调用
		stampPurchase: function (slot) {
			var t0 = Date.now();
			var v = ensure();
			if (!v || v.myopiaShopActive !== 1) return;
			MyopiaShop.stampItem(v.worn && v.worn[slot]);
			Object.keys(v.wardrobes || {}).forEach(function (key) {
				var box = v.wardrobes[key];
				if (!box) return;
				Object.keys(box).forEach(function (slotName) {
					if (Array.isArray(box[slotName])) box[slotName].forEach(MyopiaShop.stampItem);
				});
			});
			Object.keys(v.wardrobe || {}).forEach(function (slotName) {
				if (Array.isArray(v.wardrobe[slotName])) v.wardrobe[slotName].forEach(MyopiaShop.stampItem);
			});
		}
	};
	if (typeof window !== "undefined") {
		window.MyopiaShop = MyopiaShop;
		// 供 twee 里的 widget 直接调用
		window.currentFog = currentFog;
		window.glassesRx = glassesRx;
		window.itemRx = itemRx;
		window.itemFog = itemFog;
	}

	/* ---------- 起雾的战斗惩罚 ---------- */

	function fogCombatPenalty() {
		if (!hasTrait()) return 0;
		var fog = currentFog();
		if (fog < CONFIG.fogCombatThreshold) return 0;
		return Math.round(CONFIG.fogCombatPenalty * fog / 100);
	}

	// 原版 combatSkillCheck 里 basedifficulty 越高越难命中，这里把雾折算成难度
	function hookCombatSkill() {
		var original = typeof window.combatSkillCheck === "function" ? window.combatSkillCheck : null;
		if (!original || original.__myopiaPatched) return;
		var patched = function (skillname, targetid, npc, basedifficulty, multiplier) {
			var penalty = 0;
			try {
				penalty = fogCombatPenalty();
			} catch (e) {}
			if (penalty > 0) {
				var args = Array.prototype.slice.call(arguments);
				args[3] = (typeof basedifficulty === "number" ? basedifficulty : 1000) + penalty;
				return original.apply(this, args);
			}
			return original.apply(this, arguments);
		};
		patched.__myopiaPatched = true;
		window.combatSkillCheck = patched;
	}

	/* ---------- 侧边栏提示 ---------- */

	function sidebarHtml() {
		if (!hasTrait() || isSleeping()) return "";
		var item = faceItem();
		if (!item) return "";

		var line = null;
		if (itemRx(item) === null) {
			line = L("这副眼镜只是装饰，不能矫正视力。", "Your glasses are only for show.");
		} else if (rxOutdated()) {
			line = L("你戴的镜片度数已经不够用了。", "Your lenses no longer match your eyes.");
		} else if (currentFog() >= CONFIG.fogFallThreshold) {
			line = L("你的镜片蒙着雾。", "Your lenses are fogged over.");
		}
		if (!line) return "";
		return '<div class="myopia-sidebar">' + line + '</div>';
	}
	window.myopiaSidebarHtml = sidebarHtml;

	/* ---------- 模组设置标签页 ---------- */

	function jq() {
		return window.jQuery || window.$;
	}

	function openSettingsPanel() {
		var $ = jq();
		if (!$) return;
		try {
			$("#customOverlayContent").empty().wiki("<<myopiaSettings>>");
		} catch (e) {
			if (window.console) console.error("[Myopia] settings panel error", e);
		}
	}

	function closeAnyOverlay() {
		try {
			if (typeof window.closeOverlay === "function") window.closeOverlay();
		} catch (e) {}
	}

	function debugDegree(value) {
		var v = ensure();
		if (!v) return;
		v.myopia = clampDegree(value);
		v.myopiaStudy = value * 2;
		openSettingsPanel();
	}

	function debugGo(passage) {
		closeAnyOverlay();
		if (passage === "Myopia Clinic Shop") MyopiaShop.prepareV2();
		else if (MyopiaShop.v2Active) MyopiaShop.restoreV2();
		playPassage(passage);
	}

	function debugSurgery() {
		var v = ensure();
		if (!v) return;
		if (!(v.myopia > 0)) v.myopia = 300;
		v.myopiaPhase = 0;
		debugGo("Myopia Eye Surgery");
	}

	function debugCourtyard() {
		var v = ensure();
		if (!v) return;
		try {
			var item = null;
			if (typeof setup !== "undefined" && setup.clothes && setup.clothes.face) {
				item = setup.clothes.face.find(function (clothes) { return clothes.name === "glasses"; });
			}
			if (item) {
				v.worn = v.worn || {};
				v.worn.face = JSON.parse(JSON.stringify(item));
			}
			v.myopiaWasGlasses = 1;
			v.myopia = Math.max(v.myopia || 0, 300);
			v.location = "school";
			v.outside = 1;
			// 这一段需要先有一个学生 NPC，否则 <<He>> 没有代词可用
			window.SugarCube.Wikifier.wikifyEval("<<generate1>><<person1>>");
		} catch (e) {
			if (window.console) console.error("[Myopia] debug courtyard error", e);
		}
		debugGo("Glasses Refuse");
	}

	function debugAsylum() {
		var v = ensure();
		if (!v) return;
		v.location = "asylum";
		v.outside = 0;
		v.myopia = Math.max(v.myopia || 0, 300);
		v.myopiaAsylumLensGiven = 0;
		v.myopiaAsylumLensPending = 1;
		debugGo("Asylum");
	}

	function debugFall() {
		var v = ensure();
		if (!v) return;
		v.myopia = Math.max(v.myopia || 0, 500);
		v.location = "town";
		v.outside = 1;
		// 调试用：没戴眼镜就先戴上一副，方便看“度数过期”的那一段
		try {
			if (!faceGlasses() && window.setup && setup.clothes && setup.clothes.face) {
				var face = setup.clothes.face.find(function (c) { return c.type && c.type.indexOf("glasses") >= 0; });
				if (face) v.worn.face = JSON.parse(JSON.stringify(face));
			}
		} catch (e) {}
		v.myopiaFallPending = 1;
		v.myopiaFallReason = (faceGlasses() || hasContacts()) ? "outdated" : "uncorrected";
		debugGo("Nightingale Street");
	}

	function debugMock() {
		var v = ensure();
		if (!v) return;
		try {
			var item = null;
			if (typeof setup !== "undefined" && setup.clothes && setup.clothes.face) {
				item = setup.clothes.face.find(function (clothes) { return clothes.name === "glasses"; });
			}
			if (item) {
				v.worn = v.worn || {};
				v.worn.face = JSON.parse(JSON.stringify(item));
			}
		} catch (e) {}
		v.myopia = Math.max(v.myopia || 0, 300);
		v.location = "town";
		v.outside = 1;
		v.myopiaMockForce = 1;
		debugGo("Nightingale Street");
	}

	function debugCombat() {
		var v = ensure();
		if (!v) return;
		try {
			var item = null;
			if (typeof setup !== "undefined" && setup.clothes && setup.clothes.face) {
				item = setup.clothes.face.find(function (clothes) { return clothes.name === "glasses"; });
			}
			if (item) {
				v.worn = v.worn || {};
				v.worn.face = JSON.parse(JSON.stringify(item));
			}
		} catch (e) {}
		v.myopia = Math.max(v.myopia || 0, 300);
		v.myopiaCombatLine = 0;
		v.myopiaDebugFightStart = 0;
		debugGo("Myopia Debug Fight");
	}

	function debugShop() {
		var v = ensure();
		if (!v) return;
		if (examinedDegree() < 0) v.myopiaExamined = Math.ceil(clampDegree(v.myopia || 300) / CONFIG.roundUnit) * CONFIG.roundUnit;
		debugGo("Myopia Clinic Shop");
	}

	function debugRx() {
		var v = ensure();
		if (!v) return;
		var item = faceItem();
		if (!item) {
			try {
				item = JSON.parse(JSON.stringify(setup.clothes.face.find(function (c) {
					return c.name === "glasses";
				})));
				v.worn = v.worn || {};
				v.worn.face = item;
			} catch (e) {}
		}
		if (item) {
			item.myopiaRx = examinedDegree() >= 0 ? examinedDegree() : Math.ceil(clampDegree(v.myopia || 300) / CONFIG.roundUnit) * CONFIG.roundUnit;
			item.myopiaFog = 0;
		}
	}

	function debugFog(value) {
		var v = ensure();
		if (!v) return;
		var item = faceItem();
		if (!item) {
			debugRx();
			item = faceItem();
		}
		if (item) setItemFog(item, Number(value) || 0);
	}

	function debugSydney() {
		var v = ensure();
		if (!v) return;
		v.myopia = Math.max(v.myopia || 0, 300);
		try {
			// 这一段默认 Sydney 已经在场，单独进去要先把她/他放好，否则没有代词
			window.SugarCube.Wikifier.wikifyEval("<<npc Sydney>><<person1>>");
		} catch (e) {
			if (window.console) console.error("[Myopia] debug sydney error", e);
		}
		debugGo("Sydney Shopping Glasses");
	}

	// 调试：直接给予或移除【眼镜控】
	function debugFetish(on) {
		var v = ensure();
		if (!v) return;
		if (on) {
			v.myopiaGlassesHours = Math.max(v.myopiaGlassesHours, CONFIG.glassesHoursNeeded);
			v.myopiaGlassesLoves = Math.max(v.myopiaGlassesLoves, CONFIG.glassesLovesNeeded);
			v.myopiaGlassesUnlocked = 1;
			v.myopiaGlassesFetish = true;
		} else {
			v.myopiaGlassesFetish = false;
		}
	}

	function debugOverlay(key) {
		closeAnyOverlay();
		try {
			window.SugarCube.Wikifier.wikifyEval('<<overlayReplace "' + key + '">>');
		} catch (e) {
			if (window.console) console.error("[Myopia] debug overlay error", e);
		}
	}

	function injectSettingsTab() {
		if (overlayKey() !== "options") return;
		if (typeof State === "undefined" || State.passage === "Start") return;
		var tabs = document.getElementById("overlayTabs");
		if (!tabs || tabs.querySelector(".myopia-settings-tab")) return;
		var $ = jq();
		if (!$) return;

		var btn = document.createElement("button");
		btn.className = "link-internal macro-button myopia-settings-tab";
		btn.type = "button";
		btn.setAttribute("role", "button");
		btn.setAttribute("tabindex", "0");
		btn.textContent = "Myopia 近视";
		btn.addEventListener("click", function (event) {
			event.preventDefault();
			try {
				var tab = window.T && window.T.tab;
				if (tab) {
					tab.tabs = $("#overlayTabs").find("button");
					tab.toggle($(btn));
				}
			} catch (e) {
				if (window.console) console.error("[Myopia] tab switch error", e);
			}
			openSettingsPanel();
		});
		tabs.appendChild(btn);
	}

	var hookErrors = {};

	function runHook(name, fn) {
		try {
			fn();
		} catch (e) {
			hookErrors[name] = String((e && e.message) || e);
			if (window.console) console.error("[Myopia] " + name + " failed", e);
		}
	}

	function onPassageDisplay() {
		// 配镜商店的价格是临时挂到原版模板上的，离开商店时兜底还原
		try {
			if (MyopiaShop.v2Active && (typeof State === "undefined" || State.passage !== "Myopia Clinic Shop")) {
				MyopiaShop.restoreV2();
			}
		} catch (e) {
			if (window.console) console.error("[Myopia] shop v2 restore", e);
		}
		ensure();
		hookTime();
		// 每个注入单独兜底，一个出错不影响其他文本
		runHook("fallScene", maybeFallScene);
		runHook("notices", showNotices);
		runHook("clinicLink", injectClinicLink);
		runHook("journal", decorateJournal);
		runHook("traits", decorateTraits);
		runHook("statistics", decorateStatistics);
		runHook("settingsTab", injectSettingsTab);
		runHook("courtyardFall", courtyardFall);
		runHook("streetMock", streetMock);
		runHook("sydneyLine", sydneyGlassesLine);
		runHook("asylumLenses", asylumLensEvent);
		runHook("combatSpeech", resetCombatSpeech);
	}

	function scheduleOverlayUpdate() {
		decorateJournal();
		decorateTraits();
		decorateStatistics();
		injectSettingsTab();
	}

	// 只观察 #customOverlay，不观察整个 body：故事文本每段都会大量改动 DOM，
	// 观察 body 会让回调在每次段落显示时被触发，代价很高。
	function observeOverlay() {
		if (!window.MutationObserver) return;
		var scope = document.getElementById("customOverlay");
		if (!scope) {
			setTimeout(observeOverlay, 500);
			return;
		}
		if (window.__myopiaObserver && window.__myopiaScope === scope) return;
		if (window.__myopiaObserver) {
			try {
				window.__myopiaObserver.disconnect();
			} catch (e) {}
		}
		window.__myopiaScope = scope;
		var scheduled = false;
		window.__myopiaObserver = new window.MutationObserver(function (mutations) {
			if (scheduled) return;
			var touched = false;
			for (var i = 0; i < mutations.length; i++) {
				var mutation = mutations[i];
				if (mutation.type === "childList" && (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0)) {
					touched = true;
					break;
				}
			}
			if (!touched) return;
			scheduled = true;
			var run = function () {
				scheduled = false;
				if (scope.classList.contains("hidden")) return;
				try {
					scheduleOverlayUpdate();
				} catch (e) {
					if (window.console) console.error("[Myopia] overlay hook error", e);
				}
			};
			if (typeof window.requestAnimationFrame === "function") {
				window.requestAnimationFrame(run);
			} else {
				window.setTimeout(run, 0);
			}
		});
		window.__myopiaObserver.observe(scope, { childList: true, subtree: true });
	}

	// 覆盖层被重建或观察器丢失时重新挂上
	function keepObserver() {
		if (!window.__myopiaObserver || window.__myopiaScope !== document.getElementById("customOverlay")) {
			observeOverlay();
		}
	}

	function overlayWatchdog() {
		keepObserver();
		var overlay = document.getElementById("customOverlay");
		if (!overlay || overlay.classList.contains("hidden")) return;
		if (!overlay.getAttribute("data-overlay")) return;
		try {
			scheduleOverlayUpdate();
		} catch (e) {
			if (window.console) console.error("[Myopia] overlay watchdog error", e);
		}
	}

	function boot() {
		if (window.__myopiaModBooted) return;
		window.__myopiaModBooted = true;
		ensure();
		hookTime();
		hookCombatSkill();
		if (typeof $ === "function") {
			$(document).on(":passageinit.myopia", onPassageInit);
			$(document).on(":passagedisplay.myopia", onPassageDisplay);
		}
		observeOverlay();
		document.addEventListener(
			"click",
			function () {
				window.setTimeout(overlayWatchdog, 0);
			},
			true
		);
		window.setInterval(overlayWatchdog, 2000);
		onPassageDisplay();
	}

	// 供调试或其他 Mod 使用
	window.myopiaMod = {
		config: CONFIG,
		testPassageInit: onPassageInit,
		degree: degree,
		hasTrait: hasTrait,
		hasCorrection: hasCorrection,
		isSleeping: isSleeping,
		lang: lang,
		setLang: function (value) {
			var v = vars();
			if (!v) return;
			v.myopiaLang = value === "en" ? "en" : "zh";
		},
		openSettings: openSettingsPanel,
		debugDegree: debugDegree,
		debugGo: debugGo,
		debugSurgery: debugSurgery,
		debugCourtyard: debugCourtyard,
		debugAsylum: debugAsylum,
		debugSydney: debugSydney,
		debugCombat: debugCombat,
		debugFall: debugFall,
		debugMock: debugMock,
		debugOverlay: debugOverlay,
		debugFetish: debugFetish,
		debugShop: debugShop,
		debugRx: debugRx,
		debugFog: debugFog,
		shop: MyopiaShop,
		hookErrors: hookErrors,
		hasGlassesPassage: function () {
			var v = vars();
			return !!(v && v.myopiaWasGlasses);
		}
	};

	if (typeof $ === "function") {
		$(document).one(":storyready.myopia", boot);
		$(document).one(":passageinit.myopia", boot);
	}
	if (document.readyState === "complete" || document.readyState === "interactive") {
		setTimeout(boot, 0);
	}
})();
