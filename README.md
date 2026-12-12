# Myopia Mod

A myopia system for Degrees of Lewdity 0.5.12.x. Studying, lessons and arcade time gradually worsen the player's eyesight; a high prescription grants the Myopic trait, which requires glasses or contact lenses to avoid slower studying and frequent falls.

What it adds: a prescription that grows with study time and the Myopic trait, a hospital eye clinic with eye tests and laser surgery, degree-based falls and the scenes around them, fogging lenses with an anti-fog spray, a glasses fetish, glasses-related lines in town, school and combat, Chinese and English text with a settings tab, and debug shortcuts.

## Language

Options → `Myopia 近视` switches the mod text between English and Chinese. Both sets are packed in the same zip; the settings tab shows only the current language and updates immediately, while story text changes on its next display.

The choice is stored per save (`$myopiaLang`) and defaults to the language of the game's own text. Pronouns use the game's macros.

## Prescription and correction

The prescription lives in `$myopia` (0–1000) and accumulated study time in `$myopiaStudy`. Growth is non-linear: almost nothing at first, a clear rise after about ten hours, faster at higher prescriptions and easing off near the cap. Studying in the library, classrooms, the asylum or with Robin all count; lesson time counts at half strength.

Above 100 degrees the player gains the Myopic trait. Outside of sleep they then need a face item tagged `glasses`, or the contact lenses sold at the pharmacy; sunglasses and goggles do not count. While uncorrected, studying is half as effective and falls are twice as likely, with a red note in the journal.

## Eye tests and the eye clinic

The hospital foyer gains an eye clinic below the pharmacy, with Harper as the doctor; the text uses the game's pronoun macros.

- Eye test (£5): measures the current prescription and records it in the journal. The journal shows only the last test, rounded up to 50 degrees, and reads "never had your eyes tested" before that. The live value is never displayed.
- Laser surgery: priced per 50 degrees; takes an hour and resets the prescription, accumulated study time and eye test.

Sydney's glasses-fitting scene gains an extra line for a Myopic player.

## Fog and anti-fog spray

Frame glasses fog up below freezing. An unprotected pair has an hourly chance to fog over in cold weather, and a fogged player can fall even while corrected; the scene suggests anti-fog spray. The spray is sold at the cosmetics shop in the shopping centre: £8 a bottle, twenty uses, two hours per use. It is applied from the mirror like sunscreen, can be set to apply automatically once the temperature drops below freezing, and only works while wearing glasses.

## Glasses fetish

After wearing framed glasses for a hundred hours and gaining a glasses-wearing NPC's affection ten times, an option appears under Attitudes. Turning it on grants the Glasses Fetishist trait: affection with people in glasses rises slightly faster. The trait text does not mention the exact rate.

## Falls

Falls are checked only while awake and in ordinary locations: town streets, the park, forest, beach, plains, school, home, prison and the asylum. Underwater and scripted sequences do not trigger them, and only the Myopic trait can cause a vision-related fall. A fall opens a separate scene and returns the player where they were going afterwards. The courtyard fall happens after the glasses are crushed and the player leaves the event, not while it is still going on. Pain is fixed, matching the vanilla trip's `<<pain 4>>`, and uses the vanilla red marker. The hourly chance is `0.30 × (degrees / 1000)²`, doubled while uncorrected.

Wearing any face item tagged `glasses` or contact lenses prevents falls. The lenses can stop matching, though: if the live prescription exceeds the last eye test by 150 degrees or more, the player falls even with correction, and the scene prompts a new eye test. A player who has never been tested is treated the same way. Fogged lenses can do the same; see Fog and anti-fog spray.

Two fixed events also exist: other students taking and crushing the glasses in the school courtyard causes one guaranteed fall after that event ends, and the first fall in the asylum has the doctor confiscate the glasses and hand over black contact lenses, once per save.

## Other events

- Mockery: a Myopic player wearing framed glasses may be mocked in town streets, school hallways or the school library, raising stress; it opens a separate scene and returns to the same place.
- Arcade: time spent there counts as screen time and raises the prescription, but not study time.
- Combat: a branch is inserted at the head of the vanilla combat speech chain through the ModLoader replace patch, letting the enemy comment on the player's glasses once per fight; the tone follows enemy anger, and clearly inapplicable non-humans are skipped.

## Statistics and debug

The statistics overlay gains a collapsible "Myopia" section matching the vanilla style, listing the last eye test, accumulated study hours, falls and surgeries.

With debug enabled (`$debug is 1`), the mod settings tab gains a debug section to set the prescription, jump to the clinic and surgery stages, trigger the courtyard and asylum events, preview the fall and mockery scenes, check the combat line, open the journal and statistics panel, and grant or remove the glasses fetish. It stays hidden in normal play.

## Installation

For 0.5.12.x; requires ModLoader, no other addons. Drop `MyopiaMod-1.8.0.zip` into `mods` or sideload it in the mod manager; do not extract.

## 中文

面向 Degrees of Lewdity 0.5.12.x 的近视系统。长时间读书、上课或在游戏厅消磨时间会让视力逐渐变差；度数过高时获得【近视】特质，需要眼镜或隐形眼镜矫正，否则学习效率下降、容易摔倒。

主要内容：随学习累积的度数、【近视】特质、医院的眼科诊所（验光与手术）、按度数判定的摔倒与相关场景、镜片起雾与防雾喷雾、【眼镜控】特质、街头与学校及战斗中的眼镜台词、中英双语文本与设置页，以及 debug 预览入口。

### 语言

Options 里的 `Myopia 近视` 标签页用于切换模组文本的中英文。两种文本打包在同一个 zip 内；设置页只显示当前语言，切换后立即更新，剧情文本在下次显示时生效。

语言按存档保存（`$myopiaLang`），首次进入时跟随游戏自身的语言；人称代词使用原版宏。

### 度数与矫正

度数存于 `$myopia`（0–1000），累计学习时间存于 `$myopiaStudy`。增长是非线性的：最初几个小时几乎不动，累计约十小时后明显上涨，度数越高涨得越快，接近上限时逐渐放缓。图书馆、教室、精神病院、与 Robin 一起学习都会累计；上课期间经过的时间按一半强度计算。

超过 100 度获得【近视】特质。此后除睡觉外需要佩戴带 `glasses` 属性的面部衣物，或药房出售的隐形眼镜；墨镜、泳镜不算矫正。未矫正时学习效率减半、摔倒概率翻倍，日志中另有红字提示。

### 验光与眼科诊所

医院大厅“药房”下方新增“眼科诊所”，医生为 Harper，文本使用原版人称宏。

- 验光（£5）：测量当前度数并记入日志。日志只显示最近一次验光结果，按 50 度向上取整；未验光时显示“从未验光”，实时度数不在任何界面展示。
- 激光手术：按度数分档计价，每 50 度一档；耗时一小时，完成后度数、累计学习时间与验光记录一并清零。

在 Sydney 配眼镜的剧情里，有【近视】特质时会多一句相关对话。

### 镜片起雾与防雾喷雾

气温低于零度时，框架眼镜可能起雾。没有做防雾处理的镜片在冷天每小时都有概率起雾，起雾期间即使戴着眼镜也可能摔倒，场景里会提示去喷防雾喷雾。喷雾在商业街的化妆品店出售，£8 一瓶、二十次用量、每次两小时；在镜子里像防晒霜一样使用，可以设为自动补喷（仅在气温低于零度时触发），只有戴着眼镜时才能使用。

### 态度：眼镜控

累计佩戴框架眼镜一百小时、并与戴眼镜的 NPC 增加十次好感之后，态度页会出现对应选项；勾选即获得【眼镜控】特质，对戴眼镜的人好感增加略快。特质描述里不写具体数值。

### 摔倒

只在清醒且位于合理场景时判定：城镇街道、公园、森林、海滩、平原、学校、家、监狱和精神病院，水下与连续剧情不触发；并且只有具备【近视】特质才会因视力摔倒。触发后进入单独的摔倒场景，爬起来后回到原本要去的地方。疼痛为固定值，与原版绊倒的 `<<pain 4>>` 一致，使用原版红字标记。每小时概率为 `0.30 × (度数 / 1000)²`，未矫正时翻倍。

佩戴任意带 `glasses` 属性的面饰或隐形眼镜时不会摔倒。但镜片可能不再匹配：实时度数比上次验光高出 150 度以上时，戴眼镜也会因视线发虚摔倒，场景提示改为提醒重新验光；从未验光时按同样规则处理。镜片起雾时同理，见上一节。

另有两处固定事件：学校中庭被抢走并踩碎眼镜时，等玩家离开踩碎事件、回到中庭之后必定摔倒一次；精神病院首次摔倒后会被医生收走眼镜，换上一副黑色隐形眼镜，每存档一次。

### 其他事件

- 街头嘲讽：有【近视】特质且戴着框架眼镜时，在城镇街道、学校走廊或学校图书馆有几率被嘲讽并增加压力，触发后进入单独场景，结束后回到原地点。
- 游戏厅：停留在游戏厅的时间按屏幕用眼计算，同样增加度数，但不计入学习时间。
- 战斗台词：通过 ModLoader 自带的文本替换在原版战斗语音的对话链前插入一段分支，让敌人就角色的眼镜说一句，每场战斗一次；语气随敌人愤怒程度变化，明显不适用的人外不会触发。

### 统计与调试

统计面板末尾新增可折叠的“Myopia”分栏，写法与原版一致，列出最近一次验光、累计学习小时、摔倒次数和手术次数。

开启 debug（`$debug` 为 1）后，模组设置页会多出调试栏，可设置度数、跳转诊所与手术阶段、触发中庭与精神病院事件、预览摔倒与嘲讽场景、查看战斗台词、打开日志和统计面板，以及直接获得或移除【眼镜控】。正常游玩时不出现。

### 安装

适用于 0.5.12.x，只需要 ModLoader，不需要其他插件。将 `MyopiaMod-1.8.0.zip` 放入 `mods` 文件夹，或在 Mod 管理器中侧载，请勿解压。
