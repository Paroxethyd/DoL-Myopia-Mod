# Myopia Mod

A myopia system for Degrees of Lewdity 0.5.12.x. Reading, lessons and time spent at screens slowly worsen the player's eyesight. Past a certain point they become Myopic, and from then on they need glasses or contact lenses to get by; the rest of the game starts to notice.

## What it adds

- A prescription that grows with study and screen time, and the Myopic trait that comes with it.
- Glasses as real items: every pair carries its own prescription and its own fog.
- A hospital eye clinic with eye tests, prescription glasses and laser surgery.
- Anti-fog spray sold at the cosmetics shop.
- Degree-based falls and the scenes around them.
- A glasses fetish, and glasses-related lines in town, school and combat.
- English and Chinese text with a settings tab.

## Language

Options → `Myopia 近视` switches the mod text between English and Chinese. Story text changes on its next display. The choice is stored per save.

## Prescription and correction

The prescription grows fastest while reading in the library or classroom, during lessons, and while spending time at the arcade. It never appears as a number in the interface; only an eye test reveals it.

Above the threshold the player gains the Myopic trait. Outside of sleep they then need framed glasses or the contact lenses sold at the pharmacy; sunglasses and goggles do not count. Going without correction makes studying slower and makes falls more likely, and the journal notes it.

Glasses are physical. A pair bought at the clinic remembers the prescription it was made for, and that number stays on the item when it is taken off and put back in the wardrobe. Frames bought elsewhere are decorative and carry no prescription. The wardrobe labels every pair with its prescription, or as decorative, next to its condition.

## The eye clinic

The hospital foyer gains an eye clinic below the pharmacy. Harper is the doctor there.

- Eye test: measures the current prescription and records it in the journal. The journal shows only the last test, rounded; before that it says the player has never had their eyes tested.
- Prescription glasses: after an eye test the clinic opens the vanilla clothing shop page, with the same category icons, search, page size, colours and try-on as the clothing shops, but only frames in stock. The frames cost a fixed amount and the lenses are priced by prescription. A finished pair goes into the wardrobe, labelled with its prescription. If the pair being worn no longer matches, a re-glaze option appears for the price of the lenses alone.
- Laser surgery: priced by prescription, takes an hour, and resets the prescription, the accumulated study time and the eye test.

Sydney's glasses-fitting scene gains an extra line for a Myopic player.

## Fog and anti-fog spray

Fog belongs to the glasses, not to the player. Each pair carries its own fog, which builds up outdoors in freezing weather and clears indoors or in the warm. Taking a pair off leaves its fog where it was, so swapping glasses in the wardrobe swaps the fog with them.

Heavy fog makes the lenses opaque enough to cause falls and to make studying and fighting harder. The journal, the sidebar and the mirror name the state, and the mirror shows the exact amount.

The anti-fog spray is sold at the cosmetics shop in the shopping centre. It is applied from the mirror like sunscreen, coats the pair currently worn, and can be set to apply automatically when the temperature drops below freezing. Taking the glasses off does not remove the coating; wiping does.

## Glasses fetish

After enough time spent wearing framed glasses, and enough affection gained from people who wear them, an option appears under Attitudes. Turning it on grants the Glasses Fetishist trait, which lets affection with people in glasses rise a little faster.

## Falls

Falls are checked only while awake and in ordinary locations such as town streets, the park, forest, beach, school, home, prison and the asylum. Underwater and scripted sequences do not trigger them, and only the Myopic trait can cause a vision-related fall. A fall opens a separate scene and returns the player where they were going afterwards. The courtyard fall happens after the glasses are crushed and the player leaves the event, not while it is still going on.

Wearing a pair with a matching prescription, or contact lenses, prevents falls. Lenses can stop matching, though: if the prescription has moved on far enough, the player falls even while wearing them, and the scene prompts a new eye test or a re-glaze. Decorative glasses never correct anything and count as going without. Fog can do the same.

Two fixed events also exist: other students taking and crushing the glasses in the school courtyard causes one guaranteed fall after that event ends, and the first fall in the asylum has the doctor confiscate the glasses and hand over black contact lenses, once per save.

## Other events

- Mockery: a Myopic player wearing framed glasses may be mocked in town streets, school hallways or the school library, raising stress; it opens a separate scene and returns to the same place.
- Arcade: time spent there counts as screen time and raises the prescription, but not study time.
- Combat: an enemy may comment on the player's glasses once per fight; the tone follows enemy anger, and clearly inapplicable non-humans are skipped.

## Statistics and debug

The statistics overlay gains a collapsible Myopia section in the vanilla style, listing the last eye test, accumulated study hours, falls and surgeries.

With debug mode on, the mod settings tab gains a debug section for setting the prescription, jumping to the clinic and surgery stages, triggering the courtyard and asylum events, previewing the fall and mockery scenes, checking the combat line, opening the journal and statistics panel, and granting or removing the glasses fetish. It stays hidden in normal play.

## Installation

For 0.5.12.x. Requires ModLoader and TweeReplacer.

Drop `MyopiaMod-1.10.8.zip` into `mods`, or sideload it in the mod manager. Do not extract it.

## 中文

面向 Degrees of Lewdity 0.5.12.x 的近视系统。读书、上课、在游戏厅消磨时间都会让视力慢慢变差；超过一定度数后获得【近视】特质，需要眼镜或隐形眼镜才能正常生活，游戏里的其他部分也会跟着有反应。

### 主要内容

- 随学习和用眼累积的度数，以及由此而来的【近视】特质。
- 作为实物存在的眼镜：每一副都有自己的度数和自己的雾。
- 医院的眼科诊所，可以验光、配处方眼镜、做激光手术。
- 化妆品店出售的防雾喷雾。
- 按度数判定的摔倒和相关场景。
- 【眼镜控】特质，以及街头、学校和战斗里的眼镜台词。
- 中英双语文本与设置页。

### 语言

选项 → `Myopia 近视` 可以在中文和 English 之间切换。剧情文本在下次显示时更新，选择按存档保存。

### 度数与矫正

在图书馆、教室读书、上课，或者在游戏厅久坐，度数都会慢慢上涨。度数本身不会显示在界面上，只有验光才能知道。

超过阈值后获得【近视】特质，之后除睡觉外都需要戴框架眼镜，或药房出售的隐形眼镜；墨镜、泳镜不算矫正。没有矫正时学习变慢、更容易摔倒，日志里会有提示。

眼镜是实物。在诊所配的每一副都记着自己的度数，脱下收进衣柜后这个数字仍留在那副眼镜上；在别处买的装饰镜框没有度数。衣柜里每一副眼镜都会在状态旁边标出它的度数，没有度数的标为“装饰”。

### 眼科诊所

医院大厅“药房”下方新增眼科诊所，医生是哈珀。

- 验光：测出当前度数并记入日志。日志只显示最近一次验光的结果，并按度数取整；在此之前显示“从未验光”。
- 处方眼镜：验光之后可以配镜，打开的是原版服装店的页面，分类图标、搜索、每页件数、颜色和试穿都和原版一致，只是商品换成了镜框。镜框价格固定，镜片按度数计价；配好的眼镜会放进衣柜并标注度数。已经戴着的那副度数对不上时，页面顶部会出现“给现在这副换镜片”，只算镜片钱。
- 激光手术：按度数计价，耗时一小时，完成后度数、累计学习时间和验光记录一并清零。

在悉尼配眼镜的剧情里，有【近视】特质时会多一句相关对话。

### 镜片起雾与防雾喷雾

雾属于眼镜本身，而不是玩家。每一副眼镜都带着自己的雾：在寒冷的室外会慢慢积起来，回到室内或天气转暖时慢慢散去。摘下眼镜不会让雾消失，所以在衣柜里换一副眼镜，等于连雾一起换掉。

雾重到一定程度，镜片会糊到让人摔倒，学习与战斗也会受影响。日志、侧边栏和镜子里都会写明状态，镜子还会显示具体的量。

防雾喷雾在商业街的化妆品店出售，在镜子里像防晒霜一样使用，处理的是当前戴着的那副，也可以设为气温低于零度时自动补喷。脱下眼镜不会让涂层消失，擦掉才会。

### 态度：眼镜控

累计佩戴框架眼镜足够久、并从戴眼镜的人那里获得足够多的好感之后，态度页会出现对应选项；勾选即获得【眼镜控】特质，对戴眼镜的人好感增加略快。

### 摔倒

只在清醒且位于合理场景时判定，例如城镇街道、公园、森林、海滩、学校、家、监狱和精神病院；水下与连续剧情不会触发，并且只有具备【近视】特质才会因视力摔倒。触发后进入单独的摔倒场景，爬起来后回到原本要去的地方。学校中庭踩碎眼镜的事件结束后必定摔倒一次；精神病院首次摔倒后会被医生收走眼镜，换上一副黑色隐形眼镜，每存档一次。

佩戴度数匹配的眼镜或隐形眼镜时不会摔倒。但镜片可能不再匹配：度数涨到远超镜片本身的度数时，戴着它也会因为视线发虚而摔倒，场景会提示重新验光或换镜片。装饰眼镜不矫正任何东西，按未矫正处理。镜片起雾时同理。

### 其他事件

- 街头嘲讽：有【近视】特质且戴着框架眼镜时，在城镇街道、学校走廊或学校图书馆有几率被嘲讽并增加压力；触发后进入单独场景，结束后回到原地点。
- 游戏厅：停留在游戏厅的时间按屏幕用眼计算，同样增加度数，但不计入学习时间。
- 战斗台词：敌人可能就角色的眼镜说一句，每场战斗一次；语气随敌人愤怒程度变化，明显不适用的人外不会触发。

### 统计与调试

统计面板末尾新增可折叠的“Myopia”分栏，列出最近一次验光、累计学习小时、摔倒次数和手术次数。

开启调试模式后，模组设置页会多出调试栏，可以设置度数、跳转诊所与手术阶段、触发中庭与精神病院事件、预览摔倒与嘲讽场景、查看战斗台词、打开日志和统计面板，以及直接获得或移除【眼镜控】。正常游玩时不出现。

### 安装

适用于 0.5.12.x，需要 ModLoader 和 TweeReplacer。将 `MyopiaMod-1.10.8.zip` 放入 `mods` 文件夹，或在模组管理器中侧载，请勿解压。
