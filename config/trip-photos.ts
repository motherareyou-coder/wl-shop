/**
 * 行程照片的说明文字与署名。
 * 站内图片统一存在对象存储，这里按文件名记录：alt 给读屏和搜索引擎用，credit 是摄影师署名。
 * 没有登记的照片 alt 回退为行程标题，不显示署名。
 */
export interface TripPhotoMeta {
	alt: string
	/** 摄影师姓名 */
	credit?: string
	/** 原图页面 */
	source?: string
}

/** 键为图片地址里的文件名（不含路径），如 silkroad-1.jpg */
export const tripPhotoMeta: Record<string, TripPhotoMeta> = {
	'silk-road-crescent-lake-dunhuang-1600.jpg': { alt: 'Aerial view of Crescent Moon Lake and its pavilions in the dunes at Dunhuang', credit: 'Yu Wang', source: 'https://unsplash.com' },
	'silk-road-crescent-lake-dunhuang-800.jpg': { alt: 'Aerial view of Crescent Moon Lake and its pavilions in the dunes at Dunhuang', credit: 'Yu Wang', source: 'https://unsplash.com' },
	'silk-road-zhangye-danxia-1600.jpg': { alt: 'Rainbow-striped hills of the Zhangye Danxia landform park under a blue sky', credit: 'Sun J.W', source: 'https://unsplash.com' },
	'silk-road-zhangye-danxia-800.jpg': { alt: 'Rainbow-striped hills of the Zhangye Danxia landform park under a blue sky', credit: 'Sun J.W', source: 'https://unsplash.com' },
	'silk-road-jiayuguan-fort-1600.jpg': { alt: 'Jiayuguan fort towers on the western end of the Great Wall', credit: 'Heliao', source: 'https://unsplash.com' },
	'silk-road-jiayuguan-fort-800.jpg': { alt: 'Jiayuguan fort towers on the western end of the Great Wall', credit: 'Heliao', source: 'https://unsplash.com' },
	'xian-terracotta-army-1600.jpg': { alt: 'Rows of Terracotta Warriors in the pit near Xi\'an', credit: 'Alexander Schimmeck', source: 'https://unsplash.com' },
	'xian-terracotta-army-800.jpg': { alt: 'Rows of Terracotta Warriors in the pit near Xi\'an', credit: 'Alexander Schimmeck', source: 'https://unsplash.com' },
	'yunnan-lijiang-old-town-1600.jpg': { alt: 'Rooftops of Lijiang old town with Jade Dragon Snow Mountain behind', credit: 'Joe Yu', source: 'https://unsplash.com' },
	'yunnan-lijiang-old-town-800.jpg': { alt: 'Rooftops of Lijiang old town with Jade Dragon Snow Mountain behind', credit: 'Joe Yu', source: 'https://unsplash.com' },
	'yunnan-lijiang-street-1600.jpg': { alt: 'Cobblestone street with wooden shopfronts in Lijiang', credit: 'ce amtic', source: 'https://unsplash.com' },
	'yunnan-lijiang-street-800.jpg': { alt: 'Cobblestone street with wooden shopfronts in Lijiang', credit: 'ce amtic', source: 'https://unsplash.com' },
	'yunnan-lijiang-black-dragon-pool-1600.jpg': { alt: 'Pavilion and bridge at Black Dragon Pool in Lijiang, snow mountain behind', credit: 'Noppon Meenuch', source: 'https://unsplash.com' },
	'yunnan-lijiang-black-dragon-pool-800.jpg': { alt: 'Pavilion and bridge at Black Dragon Pool in Lijiang, snow mountain behind', credit: 'Noppon Meenuch', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-palace-1600.jpg': { alt: 'The Potala Palace in Lhasa under a deep blue sky', credit: 'Wanghao SANG', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-palace-800.jpg': { alt: 'The Potala Palace in Lhasa under a deep blue sky', credit: 'Wanghao SANG', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-dusk-1600.jpg': { alt: 'The Potala Palace floodlit at dusk', credit: 'jony Y', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-dusk-800.jpg': { alt: 'The Potala Palace floodlit at dusk', credit: 'jony Y', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-clouds-1600.jpg': { alt: 'Side view of the Potala Palace with dramatic clouds', credit: 'Mauricio Manzato', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-clouds-800.jpg': { alt: 'Side view of the Potala Palace with dramatic clouds', credit: 'Mauricio Manzato', source: 'https://unsplash.com' },
	'shanghai-lujiazui-skyline-dusk-1600.jpg': { alt: 'Lujiazui skyline at dusk reflected in the Huangpu River, Shanghai', credit: 'Freeman Zhou', source: 'https://unsplash.com' },
	'shanghai-lujiazui-skyline-dusk-800.jpg': { alt: 'Lujiazui skyline at dusk reflected in the Huangpu River, Shanghai', credit: 'Freeman Zhou', source: 'https://unsplash.com' },
	'shanghai-pudong-skyline-day-1600.jpg': { alt: 'Pudong skyline in daytime with a boat on the Huangpu River', credit: 'Rich Xu', source: 'https://unsplash.com' },
	'shanghai-pudong-skyline-day-800.jpg': { alt: 'Pudong skyline in daytime with a boat on the Huangpu River', credit: 'Rich Xu', source: 'https://unsplash.com' },
	'team-retreat-hands-together-1600.jpg': { alt: 'A team stacking hands together outdoors during a retreat', credit: 'Hannah Busing', source: 'https://unsplash.com' },
	'team-retreat-hands-together-800.jpg': { alt: 'A team stacking hands together outdoors during a retreat', credit: 'Hannah Busing', source: 'https://unsplash.com' },
	'jiangnan-suzhou-garden-pavilion-1600.jpg': { alt: 'Pavilion over a lotus pond in a classical Suzhou garden', credit: 'Sacha Canivet', source: 'https://unsplash.com' },
	'jiangnan-suzhou-garden-pavilion-800.jpg': { alt: 'Pavilion over a lotus pond in a classical Suzhou garden', credit: 'Sacha Canivet', source: 'https://unsplash.com' },
	'jiangnan-hangzhou-west-lake-1600.jpg': { alt: 'Tour boat on West Lake in Hangzhou with Leifeng Pagoda in the mist', credit: 'Sam Sabri', source: 'https://unsplash.com' },
	'jiangnan-hangzhou-west-lake-800.jpg': { alt: 'Tour boat on West Lake in Hangzhou with Leifeng Pagoda in the mist', credit: 'Sam Sabri', source: 'https://unsplash.com' },
	'jiangnan-wuzhen-canal-night-1600.jpg': { alt: 'Canal-side houses and an arched bridge lit at night in Wuzhen water town', credit: 'Calvin Wong', source: 'https://unsplash.com' },
	'jiangnan-wuzhen-canal-night-800.jpg': { alt: 'Canal-side houses and an arched bridge lit at night in Wuzhen water town', credit: 'Calvin Wong', source: 'https://unsplash.com' },
	'chengdu-panda-cubs-1600.jpg': { alt: 'Two young giant pandas lying on a wooden platform in Chengdu', credit: 'Pascal Müller', source: 'https://unsplash.com' },
	'chengdu-panda-cubs-800.jpg': { alt: 'Two young giant pandas lying on a wooden platform in Chengdu', credit: 'Pascal Müller', source: 'https://unsplash.com' },
	'chengdu-panda-in-tree-1600.jpg': { alt: 'A young giant panda sitting in a tree among green leaves', credit: 'Bruce Hong', source: 'https://unsplash.com' },
	'chengdu-panda-in-tree-800.jpg': { alt: 'A young giant panda sitting in a tree among green leaves', credit: 'Bruce Hong', source: 'https://unsplash.com' },
	'chengdu-chongqing-sichuan-hotpot-1600.jpg': { alt: 'A bubbling Sichuan hotpot on a restaurant table', credit: 'Yihan Wang', source: 'https://unsplash.com' },
	'chengdu-chongqing-sichuan-hotpot-800.jpg': { alt: 'A bubbling Sichuan hotpot on a restaurant table', credit: 'Yihan Wang', source: 'https://unsplash.com' },
	'sanya-palm-beach-boat-1600.jpg': { alt: 'Fishing boat on a palm-lined beach with the Sanya skyline behind', credit: 'Conny Schneider', source: 'https://unsplash.com' },
	'sanya-palm-beach-boat-800.jpg': { alt: 'Fishing boat on a palm-lined beach with the Sanya skyline behind', credit: 'Conny Schneider', source: 'https://unsplash.com' },
	'sanya-beach-turquoise-sea-1600.jpg': { alt: 'Empty sand beach and turquoise sea in Sanya', credit: 'Bells Mayer', source: 'https://unsplash.com' },
	'sanya-beach-turquoise-sea-800.jpg': { alt: 'Empty sand beach and turquoise sea in Sanya', credit: 'Bells Mayer', source: 'https://unsplash.com' },
	'sanya-beach-sunset-1600.jpg': { alt: 'A beach at sunset along the Hainan coast', credit: 'Weichao Deng', source: 'https://unsplash.com' },
	'sanya-beach-sunset-800.jpg': { alt: 'A beach at sunset along the Hainan coast', credit: 'Weichao Deng', source: 'https://unsplash.com' },
	'beijing-temple-of-heaven-1600.jpg': { alt: 'The Hall of Prayer for Good Harvests at the Temple of Heaven, Beijing', credit: 'Victor He', source: 'https://unsplash.com' },
	'beijing-temple-of-heaven-800.jpg': { alt: 'The Hall of Prayer for Good Harvests at the Temple of Heaven, Beijing', credit: 'Victor He', source: 'https://unsplash.com' },
	'beijing-hutong-red-lanterns-1600.jpg': { alt: 'A hutong alley with red lanterns and grey-brick houses in Beijing', credit: 'Markus Winkler', source: 'https://unsplash.com' },
	'beijing-hutong-red-lanterns-800.jpg': { alt: 'A hutong alley with red lanterns and grey-brick houses in Beijing', credit: 'Markus Winkler', source: 'https://unsplash.com' },
	'beijing-forbidden-city-1600.jpg': { alt: 'A hall of the Forbidden City in Beijing with visitors on the square', credit: 'Ling Tang', source: 'https://unsplash.com' },
	'beijing-forbidden-city-800.jpg': { alt: 'A hall of the Forbidden City in Beijing with visitors on the square', credit: 'Ling Tang', source: 'https://unsplash.com' },
	'beijing-great-wall-mountains-1600.jpg': { alt: 'The Great Wall winding over green mountains near Beijing', credit: 'Jamie Street', source: 'https://unsplash.com' },
	'beijing-great-wall-mountains-800.jpg': { alt: 'The Great Wall winding over green mountains near Beijing', credit: 'Jamie Street', source: 'https://unsplash.com' },
	'beijing-tianjin-business-handshake-1600.jpg': { alt: 'Business colleagues shaking hands in a high-rise office', credit: 'Felix Viray', source: 'https://unsplash.com' },
	'beijing-tianjin-business-handshake-800.jpg': { alt: 'Business colleagues shaking hands in a high-rise office', credit: 'Felix Viray', source: 'https://unsplash.com' },
	'guilin-li-river-bend-1600.jpg': { alt: 'Aerial view of a bend in the Li River between karst peaks at sunset', credit: 'Willian Justen de Vasconcellos', source: 'https://unsplash.com' },
	'guilin-li-river-bend-800.jpg': { alt: 'Aerial view of a bend in the Li River between karst peaks at sunset', credit: 'Willian Justen de Vasconcellos', source: 'https://unsplash.com' },
	'guilin-li-river-mist-1600.jpg': { alt: 'The horseshoe bend of the Li River among misty karst peaks', credit: 'yanhui xue', source: 'https://unsplash.com' },
	'guilin-li-river-mist-800.jpg': { alt: 'The horseshoe bend of the Li River among misty karst peaks', credit: 'yanhui xue', source: 'https://unsplash.com' },
	'guilin-karst-cliffs-li-river-1600.jpg': { alt: 'Karst cliffs rising along the Li River near Guilin', credit: 'Camillo Corsetti Antonini', source: 'https://unsplash.com' },
	'guilin-karst-cliffs-li-river-800.jpg': { alt: 'Karst cliffs rising along the Li River near Guilin', credit: 'Camillo Corsetti Antonini', source: 'https://unsplash.com' },
	'china-trip-preparation-passport-1600.jpg': { alt: 'Passport, map, camera and sunglasses laid out for a trip', credit: 'Charlotte Noelle', source: 'https://unsplash.com' },
	'china-trip-preparation-passport-800.jpg': { alt: 'Passport, map, camera and sunglasses laid out for a trip', credit: 'Charlotte Noelle', source: 'https://unsplash.com' },
	'china-high-speed-train-1600.jpg': { alt: 'A China Railway high-speed train on a curved viaduct', credit: 'logojackmowo Yao', source: 'https://unsplash.com' },
	'china-high-speed-train-800.jpg': { alt: 'A China Railway high-speed train on a curved viaduct', credit: 'logojackmowo Yao', source: 'https://unsplash.com' },
	'china-pay-qr-code-phone-1600.jpg': { alt: 'A hand holding a phone showing a QR payment code', credit: 'Markus Winkler', source: 'https://unsplash.com' },
	'china-pay-qr-code-phone-800.jpg': { alt: 'A hand holding a phone showing a QR payment code', credit: 'Markus Winkler', source: 'https://unsplash.com' },
	'beijing-temple-of-heaven-plaza-1600.jpg': { alt: 'The Temple of Heaven under a deep blue sky with visitors on the plaza', credit: 'krzhck', source: 'https://unsplash.com' },
	'beijing-temple-of-heaven-plaza-800.jpg': { alt: 'The Temple of Heaven under a deep blue sky with visitors on the plaza', credit: 'krzhck', source: 'https://unsplash.com' },
	'chengdu-panda-cub-climbing-1600.jpg': { alt: 'A giant panda cub climbing in a tree in Chengdu', credit: 'Jiachen Lin', source: 'https://unsplash.com' },
	'chengdu-panda-cub-climbing-800.jpg': { alt: 'A giant panda cub climbing in a tree in Chengdu', credit: 'Jiachen Lin', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-hill-1600.jpg': { alt: 'The Potala Palace on its hill above Lhasa', credit: 'HONG', source: 'https://unsplash.com' },
	'tibet-lhasa-potala-hill-800.jpg': { alt: 'The Potala Palace on its hill above Lhasa', credit: 'HONG', source: 'https://unsplash.com' },
	'china-temple-red-lanterns-1600.jpg': { alt: 'Red lanterns hanging under painted temple eaves', credit: 'Krzysztof Kowalik', source: 'https://unsplash.com' },
	'china-temple-red-lanterns-800.jpg': { alt: 'Red lanterns hanging under painted temple eaves', credit: 'Krzysztof Kowalik', source: 'https://unsplash.com' },
	'harbin-ice-sculptures-1600.jpg': { alt: 'Ice sculptures and a Ferris wheel at sunset at the Harbin Ice Festival', credit: 'lin zhaohai', source: 'https://unsplash.com' },
	'harbin-ice-sculptures-800.jpg': { alt: 'Ice sculptures and a Ferris wheel at sunset at the Harbin Ice Festival', credit: 'lin zhaohai', source: 'https://unsplash.com' },
	'xian-terracotta-army-pit-1600.jpg': { alt: 'Wide view of Pit 1 at the Terracotta Army near Xi\'an, ranks of warriors between earthen ramps', credit: 'Aaron Greenwood', source: 'https://unsplash.com' },
	'xian-terracotta-army-pit-800.jpg': { alt: 'Wide view of Pit 1 at the Terracotta Army near Xi\'an, ranks of warriors between earthen ramps', credit: 'Aaron Greenwood', source: 'https://unsplash.com' },
	'xian-terracotta-warriors-rows-1600.jpg': { alt: 'Closer ranks of terracotta warriors standing in the pit near Xi\'an', credit: 'Aaron Greenwood', source: 'https://unsplash.com' },
	'xian-terracotta-warriors-rows-800.jpg': { alt: 'Closer ranks of terracotta warriors standing in the pit near Xi\'an', credit: 'Aaron Greenwood', source: 'https://unsplash.com' },
	'xian-city-wall-walkway-1600.jpg': { alt: 'The wide walkway on top of the Ming city wall in Xi\'an, with gate towers and red lanterns', credit: 'Kunal Kalra', source: 'https://unsplash.com' },
	'xian-city-wall-walkway-800.jpg': { alt: 'The wide walkway on top of the Ming city wall in Xi\'an, with gate towers and red lanterns', credit: 'Kunal Kalra', source: 'https://unsplash.com' },
	'huashan-cliff-stairway-1600.jpg': { alt: 'A steep stone stairway cut into a bare granite cliff on Mount Hua, climbers holding chains', credit: 'FEI XIE', source: 'https://unsplash.com' },
	'huashan-cliff-stairway-800.jpg': { alt: 'A steep stone stairway cut into a bare granite cliff on Mount Hua, climbers holding chains', credit: 'FEI XIE', source: 'https://unsplash.com' },
	'huashan-chess-pavilion-summit-1600.jpg': { alt: 'A small pavilion on a bare granite summit of Mount Hua, with steep stairs and green peaks around', credit: 'FEI XIE', source: 'https://unsplash.com' },
	'huashan-chess-pavilion-summit-800.jpg': { alt: 'A small pavilion on a bare granite summit of Mount Hua, with steep stairs and green peaks around', credit: 'FEI XIE', source: 'https://unsplash.com' },
	'chongqing-hongyadong-night-1600.jpg': { alt: 'The stilt-house complex of Hongya Cave in Chongqing lit up at night, with a skyscraper behind', credit: 'Jeslyn Xie', source: 'https://unsplash.com' },
	'chongqing-hongyadong-night-800.jpg': { alt: 'The stilt-house complex of Hongya Cave in Chongqing lit up at night, with a skyscraper behind', credit: 'Jeslyn Xie', source: 'https://unsplash.com' },
	'chongqing-liziba-monorail-1600.jpg': { alt: 'A monorail train passing through a residential building at Liziba in Chongqing', credit: 'MChe Lee', source: 'https://unsplash.com' },
	'chongqing-liziba-monorail-800.jpg': { alt: 'A monorail train passing through a residential building at Liziba in Chongqing', credit: 'MChe Lee', source: 'https://unsplash.com' },
	'chongqing-qiansimen-bridge-dusk-1600.jpg': { alt: 'The Qiansimen cable-stayed bridge over the river in Chongqing at dusk', credit: 'L H', source: 'https://unsplash.com' },
	'chongqing-qiansimen-bridge-dusk-800.jpg': { alt: 'The Qiansimen cable-stayed bridge over the river in Chongqing at dusk', credit: 'L H', source: 'https://unsplash.com' },
	'sichuan-skewered-snacks-stall-1600.jpg': { alt: 'Skewered snacks served in cups at a street stall', credit: 'Fenghua', source: 'https://unsplash.com' },
	'sichuan-skewered-snacks-stall-800.jpg': { alt: 'Skewered snacks served in cups at a street stall', credit: 'Fenghua', source: 'https://unsplash.com' },
	'chengdu-park-teahouse-1600.jpg': { alt: 'An open-air teahouse in a Chengdu park, with bamboo chairs and wooden tables under awnings', credit: 'Luc L', source: 'https://unsplash.com' },
	'chengdu-park-teahouse-800.jpg': { alt: 'An open-air teahouse in a Chengdu park, with bamboo chairs and wooden tables under awnings', credit: 'Luc L', source: 'https://unsplash.com' },
	'chinese-tea-teapot-1600.jpg': { alt: 'A white teapot and cups of tea on a dark wooden table', credit: 'ORIENTO', source: 'https://unsplash.com' },
	'chinese-tea-teapot-800.jpg': { alt: 'A white teapot and cups of tea on a dark wooden table', credit: 'ORIENTO', source: 'https://unsplash.com' },
	'zhangjiajie-sandstone-pillars-1600.jpg': { alt: 'Tall sandstone pillars of Zhangjiajie against misty, layered peaks', credit: 'Robynne O', source: 'https://unsplash.com' },
	'zhangjiajie-sandstone-pillars-800.jpg': { alt: 'Tall sandstone pillars of Zhangjiajie against misty, layered peaks', credit: 'Robynne O', source: 'https://unsplash.com' },
	'zhangjiajie-tianmen-cave-1600.jpg': { alt: 'Tianmen Cave, a natural arch in the cliff of Tianmen Mountain, with the walkway below', credit: 'Viacheslav Tretiakov', source: 'https://unsplash.com' },
	'zhangjiajie-tianmen-cave-800.jpg': { alt: 'Tianmen Cave, a natural arch in the cliff of Tianmen Mountain, with the walkway below', credit: 'Viacheslav Tretiakov', source: 'https://unsplash.com' },
	'fenghuang-old-town-night-1600.jpg': { alt: 'Fenghuang old town at night, its lit stilt houses and bridges lining the river', credit: 'Hieu Do Quang', source: 'https://unsplash.com' },
	'fenghuang-old-town-night-800.jpg': { alt: 'Fenghuang old town at night, its lit stilt houses and bridges lining the river', credit: 'Hieu Do Quang', source: 'https://unsplash.com' },
	'shanghai-wukang-road-lane-house-1600.jpg': { alt: 'A brick lane-house corner under plane trees on Wukang Road in the former French Concession, Shanghai', credit: 'billow926', source: 'https://unsplash.com' },
	'shanghai-wukang-road-lane-house-800.jpg': { alt: 'A brick lane-house corner under plane trees on Wukang Road in the former French Concession, Shanghai', credit: 'billow926', source: 'https://unsplash.com' },
	'shanghai-zhujiajiao-canal-boats-1600.jpg': { alt: 'Wooden boats moored along a canal in Zhujiajiao water town near Shanghai, with white houses and a stone bridge', credit: 'Alicja z', source: 'https://unsplash.com' },
	'shanghai-zhujiajiao-canal-boats-800.jpg': { alt: 'Wooden boats moored along a canal in Zhujiajiao water town near Shanghai, with white houses and a stone bridge', credit: 'Alicja z', source: 'https://unsplash.com' },
	'shanghai-wukang-mansion-dusk-1600.jpg': { alt: 'Wukang Mansion in the former French Concession of Shanghai at dusk', credit: 'Jaydee Zhang', source: 'https://unsplash.com' },
	'shanghai-wukang-mansion-dusk-800.jpg': { alt: 'Wukang Mansion in the former French Concession of Shanghai at dusk', credit: 'Jaydee Zhang', source: 'https://unsplash.com' },
	'shanghai-bund-pudong-night-1600.jpg': { alt: 'The Pudong skyline seen from the Bund in Shanghai at night', credit: 'ly0ns', source: 'https://unsplash.com' },
	'shanghai-bund-pudong-night-800.jpg': { alt: 'The Pudong skyline seen from the Bund in Shanghai at night', credit: 'ly0ns', source: 'https://unsplash.com' },
	'harbin-saint-sophia-cathedral-1600.jpg': { alt: 'Saint Sophia Cathedral in Harbin, with people on the square in front', credit: 'Hongwei FAN', source: 'https://unsplash.com' },
	'harbin-saint-sophia-cathedral-800.jpg': { alt: 'Saint Sophia Cathedral in Harbin, with people on the square in front', credit: 'Hongwei FAN', source: 'https://unsplash.com' },
	'harbin-ice-castles-1600.jpg': { alt: 'Castles made from blocks of ice at the Harbin Ice and Snow World', credit: 'Erica Li', source: 'https://unsplash.com' },
	'harbin-ice-castles-800.jpg': { alt: 'Castles made from blocks of ice at the Harbin Ice and Snow World', credit: 'Erica Li', source: 'https://unsplash.com' },
	'yunnan-erhai-lake-1600.jpg': { alt: 'Trees standing in the water of Erhai Lake in Dali, with mountains behind', credit: 'Zhijian Wu', source: 'https://unsplash.com' },
	'yunnan-erhai-lake-800.jpg': { alt: 'Trees standing in the water of Erhai Lake in Dali, with mountains behind', credit: 'Zhijian Wu', source: 'https://unsplash.com' },
	'dali-three-pagodas-1600.jpg': { alt: 'The Three Pagodas of Chongsheng Temple in Dali, reflected in a pond with mountains behind', credit: 'chongmingliu', source: 'https://unsplash.com' },
	'dali-three-pagodas-800.jpg': { alt: 'The Three Pagodas of Chongsheng Temple in Dali, reflected in a pond with mountains behind', credit: 'chongmingliu', source: 'https://unsplash.com' },
	'yunnan-indigo-tie-dye-1600.jpg': { alt: 'Squares of indigo tie-dyed cloth hanging at a workshop in Yunnan', credit: 'Jimmy Liu', source: 'https://unsplash.com' },
	'yunnan-indigo-tie-dye-800.jpg': { alt: 'Squares of indigo tie-dyed cloth hanging at a workshop in Yunnan', credit: 'Jimmy Liu', source: 'https://unsplash.com' },
	'yangshuo-bamboo-raft-sunset-1600.jpg': { alt: 'A man on a bamboo raft on a calm river near Yangshuo at sunset, karst hills reflected', credit: 'Joshua Earle', source: 'https://unsplash.com' },
	'yangshuo-bamboo-raft-sunset-800.jpg': { alt: 'A man on a bamboo raft on a calm river near Yangshuo at sunset, karst hills reflected', credit: 'Joshua Earle', source: 'https://unsplash.com' },
	'guilin-li-river-sunset-boats-1600.jpg': { alt: 'Boats on the Li River among karst peaks at sunset' },
	'guilin-li-river-sunset-boats-800.jpg': { alt: 'Boats on the Li River among karst peaks at sunset' },
	'longji-rice-terraces-village-1600.jpg': { alt: 'Green rice terraces with a village in the hills above Guilin' },
	'longji-rice-terraces-village-800.jpg': { alt: 'Green rice terraces with a village in the hills above Guilin' },
	'beijing-great-wall-snow-1600.jpg': { alt: 'The Great Wall near Beijing with its watchtowers in snow, in low winter light', credit: 'Max van den Oetelaar', source: 'https://unsplash.com' },
	'beijing-great-wall-snow-800.jpg': { alt: 'The Great Wall near Beijing with its watchtowers in snow, in low winter light', credit: 'Max van den Oetelaar', source: 'https://unsplash.com' },
	'phone-map-navigation-1600.jpg': { alt: 'Hands holding a phone that shows a map', credit: 'CardMapr.nl', source: 'https://unsplash.com' },
	'phone-map-navigation-800.jpg': { alt: 'Hands holding a phone that shows a map', credit: 'CardMapr.nl', source: 'https://unsplash.com' },
	'cherry-blossom-city-park-1600.jpg': { alt: 'Cherry blossom in a city park in spring', credit: 'Jerry Wang', source: 'https://unsplash.com' },
	'cherry-blossom-city-park-800.jpg': { alt: 'Cherry blossom in a city park in spring', credit: 'Jerry Wang', source: 'https://unsplash.com' },
	'hotel-room-1600.jpg': { alt: 'A modern hotel room with a double bed and warm lamps', credit: 'Vojtech Bruzek', source: 'https://unsplash.com' },
	'hotel-room-800.jpg': { alt: 'A modern hotel room with a double bed and warm lamps', credit: 'Vojtech Bruzek', source: 'https://unsplash.com' },
	'family-walking-sunset-1600.jpg': { alt: 'A family walking together at sunset', credit: 'Kevin Delvecchio', source: 'https://unsplash.com' },
	'family-walking-sunset-800.jpg': { alt: 'A family walking together at sunset', credit: 'Kevin Delvecchio', source: 'https://unsplash.com' },
	'dumplings-bamboo-steamer-1600.jpg': { alt: 'Steaming dumplings in a bamboo steamer', credit: 'Pooja Chaudhary', source: 'https://unsplash.com' },
	'dumplings-bamboo-steamer-800.jpg': { alt: 'Steaming dumplings in a bamboo steamer', credit: 'Pooja Chaudhary', source: 'https://unsplash.com' },
	'camera-lens-mountain-lake-1600.jpg': { alt: 'A hand holding a camera lens, with a mountain lake behind', credit: 'Paul Skorupskas', source: 'https://unsplash.com' },
	'camera-lens-mountain-lake-800.jpg': { alt: 'A hand holding a camera lens, with a mountain lake behind', credit: 'Paul Skorupskas', source: 'https://unsplash.com' },
}

/** 从图片地址取文件名（去掉路径和查询串） */
export function photoFileName(url: string): string {
	const path = String(url || '').split(/[?#]/)[0]
	return path.slice(path.lastIndexOf('/') + 1)
}

export function photoMeta(url: string): TripPhotoMeta {
	const meta = tripPhotoMeta[photoFileName(url)]
	if (meta)
		return meta
	return { alt: '' }
}

/**
 * 同一张照片存了两档：大图文件名以 -1600 结尾，小图以 -800 结尾（如 silk-road-1-1600.jpg / silk-road-1-800.jpg）。
 * 数据里记的是大图地址，这里按命名约定推出小图地址给卡片用；不符合约定的图片返回空串，只用原图
 */
export function smallPhotoUrl(url: string): string {
	const name = photoFileName(url)
	const dot = name.lastIndexOf('.')
	if (dot === -1 || !name.slice(0, dot).endsWith('-1600'))
		return ''
	return url.replace(name, `${name.slice(0, dot - 5)}-800${name.slice(dot)}`)
}

/** 一组照片的摄影师署名（去重、保持出现顺序），用于页面底部的「图片署名」 */
export function photoCredits(urls: string[]): Array<{ name: string, source?: string }> {
	const seen = new Set<string>()
	const credits: Array<{ name: string, source?: string }> = []
	for (const url of urls) {
		const meta = tripPhotoMeta[photoFileName(url)]
		if (meta?.credit && !seen.has(meta.credit)) {
			seen.add(meta.credit)
			credits.push({ name: meta.credit, source: meta.source })
		}
	}
	return credits
}
