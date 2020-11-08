// 각 매장 id는 저장 목록과 추천 결과에서 공통으로 사용합니다.
// tile은 오프라인 메뉴 시트(4열)의 위치로, 매장 정렬 순서와 무관합니다.
const shops = [
  {
    id: 'chuncheon', name: '신림춘천집 본점', category: '한식', menu: '치즈 닭갈비',
    address: '남부순환로 1600-8 1층', description: '매콤한 철판 닭갈비에 치즈를 길게 늘려 한입! 마지막 볶음밥을 위한 자리도 남겨 두세요.',
    source: '9hG0snZP37Yt', photo: '750_750_20240327043717_photo1_dea7d47efa94.jpg', tile: 0
  },
  {
    id: 'rave', name: '카페레이브', category: '카페·디저트', menu: '쑥밀크케이크',
    address: '남부순환로 1591 1층', description: '향긋한 쑥과 부드러운 크림의 조합. 산책을 마치고 고소한 흑임자 라떼에 케이크 한 조각 어때요?',
    source: '7zTJastvglpM', photo: '750_750_20250215063815_photo1_b25a2588480c.webp', tile: 1
  },
  {
    id: 'menji', name: '멘지 신림역점', category: '일식', menu: '토리파이탄 라멘',
    address: '신림로59길 15-12 1층', description: '진한 닭 육수에 면을 풀어 후루룩. 혼자서도 뜨끈한 한 그릇에 집중하기 좋은 라멘집이에요.',
    source: 'cUWXLuFGxwss', photo: '750_750_20250801104629497_photo_e7e0cd39007d.webp', tile: 2
  },
  {
    id: 'jinhwaro', name: '진화로', category: '술집', menu: '모둠 꼬치',
    address: '신림동길 10 1층', description: '참숯 향이 밴 야키토리를 한 꼬치씩 나눠 보세요. 밤이 깊어지는 줄 모르고 이야기가 이어질 거예요.',
    source: '7P23eSFpXVZL', photo: '300_300_20251222022602007_photo_5fada43815bc.webp', tile: 3
  },
  {
    id: 'samchon', name: '삼촌네', category: '한식', menu: '원조백순대곱창',
    address: '신림로59길 14 민속순대타운 306호', description: '신림에 왔다면 고소한 백순대 한 판! 깻잎 위에 순대와 곱창을 얹고 양념장을 살짝 찍어 싸 먹어 보세요.',
    source: 'rhHAUMTXzQLN', photo: '300_300_20251201010319601_photo_ab59dacdb2d7.webp', tile: 4
  },
  {
    id: 'lumpen', name: '룸펜', category: '양식', menu: '이태리 화덕피자',
    address: '신림로68길 8 2층', description: '화덕에서 갓 나온 피자 한 조각에 바삭한 도우까지. 친구와 느긋한 저녁을 보내고 싶을 때 들러 보세요.',
    source: 'GvQU1mN4uHJu', photo: '750_750_20240304121357_photo2_9857112e0f27.webp', tile: 5
  },
  {
    id: 'douda', name: '도우다 베이커리', category: '카페·디저트', menu: '시오빵 (소금빵)',
    address: '봉천로6길 11 1층', description: '짭짤한 소금 알갱이와 버터 향이 매력적인 빵집. 산책길 간식 하나, 내일 아침 몫으로 하나 더!',
    source: 'jjTXk0wyMV4Y', photo: '750_750_20260322093855968_menu_33658953578c.webp', tile: 6
  },
  {
    id: 'sushi', name: '서울초밥 신림점', category: '일식', menu: '모둠초밥',
    address: '신림동7길 15 1층', description: '한 점씩 골라 먹는 재미가 있는 모둠초밥. 다채로운 생선의 맛을 비교하며 나만의 최애 한 점을 찾아보세요.',
    source: 'wfYAvjts6TjQ', photo: '750_750_20260613012843535_photo_c3c1b2b00ea0.webp', tile: 7
  },
  {
    id: 'gogi', name: '고기박사 신림점', category: '한식', menu: '숙성 삼겹살',
    address: '남부순환로 1633 1층', description: '지글지글 익는 숙성 삼겹살을 앞에 두고 친구들과 한 상을 채워 보세요. 첫 점은 소금만 살짝!',
    source: 'wiXi1W1k5jU5', photo: '300_300_20261103084018018_photo_711ea3bbb320.webp', tile: 8
  },
  {
    id: 'twostep', name: '투스텝', category: '술집', menu: '칵테일',
    address: '신림로 344 SK허브그린 207호', description: '오늘의 기분에 어울리는 칵테일을 골라 보세요. 저녁 약속을 조금 더 이어 가고 싶은 날을 위한 곳이에요.',
    source: 'z8ar54enS3eX', photo: '300_300_20220511010026_photo1_lHz5QdJ5o8sp.webp', tile: 9
  },
  {
    id: 'moon', name: '디저트문', category: '카페·디저트', menu: '수제 브라우니 케이크',
    address: '신림로67길 9', description: '진한 초콜릿이 당기는 날엔 꾸덕한 브라우니 케이크. 쌉싸름한 커피를 곁들여 달콤하게 쉬어 가세요.',
    source: 'uQPW0Cfa6Fdh', photo: '300_300_20261208011219_photo1_ead41925a257.webp', tile: 10
  },
  {
    id: 'recipe', name: '소년의레시피', category: '양식', menu: '알리오 올리오',
    address: '신원로 26 신림동부아파트 상가 128호', description: '마늘 향이 가득한 오일 파스타부터 뚝배기 파스타까지. 서로 다른 메뉴를 골라 한 입씩 나눠 보세요.',
    source: 'nbiFTwuXtqdP', photo: '300_300_20240814110548194_photo_75637b91f7d4.webp', tile: 11
  },
  {
    id: 'saigon', name: '사이공본가 신림점', category: '아시안', menu: '소고기 쌀국수',
    address: '남부순환로 1595 1층', description: '깔끔한 국물에 얇은 쌀국수를 듬뿍. 뜨끈하게 속을 채우고 싶은 날에는 소고기 한 점을 면에 감아 보세요.',
    source: 'fwbtkWaqbcCA', photo: '300_300_20261026104244_photo2_78271dfae0c3.webp', tile: 12
  },
  {
    id: 'bobae', name: '보배반점 신림점', category: '중식', menu: '보배짜장면',
    address: '신림로64길 9 1층', description: '수제 짜장 소스와 쫀득한 면을 고루 비벼 한입! 짬뽕파 친구와 나눠 먹으면 영원한 난제도 해결돼요.',
    source: 'PDLW9kzYjZR8', photo: '300_300_20250201115004_photo1_eFfGbStBhhAN.webp', tile: 13
  },
  {
    id: 'burger', name: '플러팅버거', category: '양식', menu: '플러팅 더블치즈버거',
    address: '신림로65길 10 1층 2호', description: '한 손으로는 아쉬운 더블치즈버거. 치즈와 패티를 한입 가득 즐긴 뒤 골목 산책을 떠나 보세요.',
    source: '8W5yrBUQNFPs', photo: '300_300_20260131102603006_photo_5fada43815bc.webp', tile: 14
  },
  {
    id: 'mala', name: '라공방 신림점', category: '중식', menu: '마라탕',
    address: '신림로 340 1층', description: '채소에 버섯, 쫄깃한 면까지. 오늘 먹고 싶은 재료를 한 그릇에 담아 얼얼한 한 끼를 만들어 보세요.',
    source: 'dDVgYTmDX03o', photo: '300_300_20260730102711_photo1_1aa45b9ba31c.webp?v=1', tile: 15
  },
  {
    id: 'hwangso', name: '신림황소곱창', category: '한식', menu: '한우곱창구이',
    address: '신림로65길 42', description: '노릇하게 익은 곱창이 오늘 저녁의 주인공. 고소한 기름이 남은 불판은 볶음밥에 양보해 보세요.',
    source: 'EHYgPaAprKRY', photo: '300_300_20250215063614_photo1_b25a2588480c.webp', tile: 16
  },
  {
    id: 'dalda', name: '달다어요', category: '카페·디저트', menu: '플레인 스콘',
    address: '신림로68길 38 1층', description: '담백한 스콘을 반으로 쪼개 커피와 번갈아 한입씩. 골목 산책을 잠시 멈추고 쉬어 가기 좋은 조합이에요.',
    source: 'Qj39czi5tolP', photo: '300_300_20260730035003_photo1_f5ce38070f67.webp', tile: 17
  },
  {
    id: 'naeng', name: '육쌈냉면 신림점', category: '한식', menu: '물냉면과 숯불고기',
    address: '신림로59길 15-13', description: '시원한 물냉면에 불향 나는 고기를 돌돌 말아 보세요. 면과 고기 사이에서 고민하는 날에 딱이에요.',
    source: 'n17D9VM44g9G', photo: '300_300_20260713091549_photo3_fd46a3640ebf.webp', tile: 18
  },
  {
    id: 'kinoya', name: '우동키노야 신림점', category: '일식', menu: '장어튀김 붓카케우동',
    address: '신림로 317 1층, 2층 3호', description: '그릇을 가로지르는 긴 장어튀김과 탱탱한 우동 면을 함께 즐겨 보세요. 바삭함과 쫄깃함을 한 번에 맛볼 수 있어요.',
    source: 'YMnOvjvmAyt7', photo: '300_300_20260429080537_photo1_b06a39b9b1ff.webp', tile: 19
  },
  {
    id: 'shabu', name: '샤브로21 신림', category: '일식', menu: '샤브로21 샤브샤브',
    address: '신림로 356 1층 8호', description: '가쓰오부시 육수에 채소와 고기를 한 점씩 익혀 보세요. 내 속도에 맞춰 천천히 즐기기 좋아요.',
    source: 'kRzWi79zDjAn', photo: '300_300_20260108103745_photo1_9d59c50a56ce.webp', tile: 20
  },
  {
    id: 'ginza', name: '긴자료코 신림점', category: '일식', menu: '데미그라스 돈까스',
    address: '남부순환로 1630 1층', description: '바삭한 튀김옷과 진한 데미그라스 소스가 만났어요. 식사 메뉴를 빠르게 결정하고 싶을 때 든든한 선택이에요.',
    source: 'AYb8TQ8MEL7c', photo: '300_300_20251209100854244_photo_ca43cde980f3.webp', tile: 21
  },
  {
    id: 'sorim', name: '소림사', category: '카페·디저트', menu: '소큼빵스크림',
    address: '신림로59길 14 1층 103호', description: '소금빵과 아이스크림이 만나는 단짠 조합. 아이스크림이 녹기 전에 빵과 함께 크게 한입 베어 보세요.',
    source: 'nqWNzYqxjBHI', photo: '750_750_20260429075256_photo3_b06a39b9b1ff.webp', tile: 22
  },
  {
    id: 'itsumo', name: '이츠모라멘 신림점', category: '일식', menu: '돈코츠라멘',
    address: '신림로68길 7 1층', description: '진한 돼지뼈 육수가 생각나는 날엔 돈코츠 한 그릇. 면을 국물에 직접 찍어 먹는 츠케멘도 있어요.',
    source: 'cRFgq2ioRVsv', photo: '300_300_20250519094907_photo1_0be737a322c7.webp', tile: 23
  },
  {
    id: 'bukchon', name: '북촌서서갈비 신림점', category: '한식', menu: '목살돼지갈비',
    address: '신림로65길 31', description: '양념갈비 앞에선 집게 담당도 바빠져요. 노릇한 가장자리부터 한 점씩 나눠 보세요.',
    source: 'Borftm8aFolc', photo: '300_300_20241113104625350_photo_beba577aa05d.webp', tile: 24
  },
  {
    id: 'matisse', name: '마티스커피', category: '카페·디저트', menu: '핸드드립커피',
    address: '신림로59길 15-6 2층', description: '잠깐 휴대폰을 내려놓고 커피 향부터 느껴 보세요. 신림로59길에서 쉬어 가는 한 잔이에요.',
    source: 'xISE9OjH6mmX', photo: '300_300_20260706080702_photo1_0be737a322c7.webp', tile: 40
  },
  {
    id: 'outback', name: '아웃백스테이크하우스 신림타임스트림점', category: '양식', menu: '토마호크 스테이크',
    address: '신림로 330 타임스트림 8층', description: '친구들과 특별한 날을 기념하고 싶다면 큼직한 스테이크 한 접시를 중심으로 식탁을 채워 보세요.',
    source: 'gZgfMqYIE5CL', photo: '300_300_20260301104816801_photo_98a269f9ef34.webp', tile: 58
  },
  {
    id: 'duri', name: '두리닭발앤쪽갈비', category: '한식', menu: '국물닭발 세트',
    address: '신림로59길 8 2층', description: '국물닭발의 매운맛을 주먹밥과 계란찜으로 잠시 쉬어 가는 세트예요.',
    source: 'jSqEw3yy8GI8', photo: '300_300_20260806015155_photo1_f845b5a58a5c.webp', tile: 29
  },
  {
    id: 'eosa', name: '어사출또', category: '한식', menu: '활어물회',
    address: '남부순환로 1597-8', description: '새콤하고 시원한 국물에 회를 풀어 한입. 바삭한 튀김을 곁들이면 서로 다른 식감을 즐길 수 있어요.',
    source: 'h5iTJYudoARx', photo: '300_300_20250513071901_photo1_50d191a28b45.webp', tile: 50
  },
  {
    id: 'rok', name: '록갈비 신림본점', category: '한식', menu: '양념쪽갈비',
    address: '봉천로6길 18 1층', description: '손으로 잡고 뜯는 갈비가 생각나는 날. 양념과 매운맛 사이에는 날치알 주먹밥도 준비해 보세요.',
    source: 'o5ERPN3FDRSi', photo: '300_300_20260719030126_photo1_6449563afef2.webp', tile: 24
  },
  {
    id: 'namhyang', name: '남향티하우스', category: '중식', menu: '오리지날 차슈덮밥',
    address: '남부순환로 1587 2층', description: '홍콩식 덮밥으로 골목에서 떠나는 짧은 여행. 차슈에 가지튀김을 곁들여도 좋아요.',
    source: '4WJGDgg2FRpO', photo: '300_300_20261126104832102_photo_dc413f71d4d6.webp', tile: 34
  },
  {
    id: 'ssada', name: '싸다김밥 신림역점', category: '분식', menu: '돈까스김밥',
    address: '남부순환로 1603 1층 104호', description: '김밥 한 줄에 돈까스를 넣어 바삭함을 더했어요. 국물떡볶이와 나눠 먹어도 좋아요.',
    source: 'fFcK31xQlZgT', photo: '300_300_20260308010807778_photo_9a4249aa3638.webp', tile: 46
  },
  {
    id: 'shinju', name: '신주옥미 신림역점', category: '한식', menu: '갓순대국',
    address: '신림로65길 16 1층', description: '순대타운 옆 골목엔 국물파를 위한 한 그릇도 있어요. 든든한 갓순대국으로 출발!',
    source: 'A0iUpODl4rOr', photo: '300_300_20260724012533_photo1_eFfGbStBhhAN.webp', tile: 26
  },
  {
    id: 'sunchang', name: '순창', category: '한식', menu: '양념순대곱창',
    address: '신림로59길 14 원조민속순대타운 3층 303호', description: '백순대만 먹어 봤다면 오늘은 양념으로 방향 전환. 곱창을 좋아하는 친구와 한 판을 나눠 보세요.',
    source: 'VRlWu3w6RcQa', photo: '300_300_20260322044911159_photo_2389149df413.webp', tile: 35
  },
  {
    id: 'kando', name: '스시노칸도 신림포도몰점', category: '일식', menu: '회전초밥',
    address: '신림로 330', description: '돌아오는 접시마다 잠깐의 결단이 필요해요. 가장 좋아하는 초밥이 보일 때까지 기다려 볼까요?',
    source: 'TJQSlssbeJUZ', photo: '300_300_20240303104442_photo2_223b49c3cf0d.webp', tile: 7
  },
  {
    id: 'lamb', name: '신림양꼬치', category: '중식', menu: '양꼬치',
    address: '신림로 370 1층', description: '양꼬치와 두툼한 양갈비 사이에서 고민하는 날. 두 메뉴의 식감을 비교하며 나눠 먹어도 좋아요.',
    source: 'ZLnlSRNwx3O8', photo: '300_300_20251223110518666_photo_5fada43815bc.webp', tile: 30
  },
  {
    id: 'manyo', name: '마뇨떡볶이', category: '분식', menu: '즉석떡볶이',
    address: '신원로 35 삼모더프라임타워 2층', description: '떡볶이 한 냄비를 앞에 두고 누구의 조합이 더 맛있을지 겨뤄 보는 건 어때요?',
    source: 's7YKy1GE7S6a', photo: '300_300_20241013014146_photo1_eFfGbStBhhAN.webp', tile: 52
  },
  {
    id: 'honam', name: '호남댁', category: '한식', menu: '양념순대볶음',
    address: '신림로59길 12 양지빌딩 3층 305호', description: '양지빌딩 3층에서 양념순대볶음 한 판. 국물이 당기는 일행을 위해 순대전골도 함께 살펴보세요.',
    source: 'Crs9nXgxru6I', photo: '300_300_20250211075553039_photo_9a4249aa3638.webp', tile: 35
  },
  {
    id: 'sulbing', name: '설빙', category: '카페·디저트', menu: '생딸기설빙',
    address: '남부순환로 1598', description: '딸기를 한 알씩 나눠 먹으며 빙수 산을 정복해 보세요. 과일 메뉴는 계절에 따라 달라질 수 있어요.',
    source: 'IG46ekxawELz', photo: '300_300_20260125043944_photo1_b24ddcb0bffa.webp', tile: 39
  },
  {
    id: 'baebu', name: '배부장찌개 신림점', category: '한식', menu: '김치찌개',
    address: '신림동길 18 1층', description: '김치찌개와 돼지짜글이 중 밥에 올리고 싶은 쪽을 골라 보세요. 두 명 이상 주문하는 메뉴예요.',
    source: 'O5hIusaSlicD', photo: '750_750_20241201162035_photo1_be536599d76f.webp', tile: 59
  },
  {
    id: 'bbq', name: 'BBQ치킨 신림역점', category: '한식', menu: '황금올리브치킨',
    address: '남부순환로180길 6 1층(101호)', description: '바삭한 튀김옷이 당기는 날엔 치킨 한 상. 첫 조각으로 다리를 고를지 날개를 고를지 정해 두세요.',
    source: 'LIqwMfbWvefE', photo: '300_300_20251026103142_photo1_ccd7e1a78225.webp', tile: 28
  },
  {
    id: 'heungbu', name: '흥부보쌈', category: '한식', menu: '흥부보쌈',
    address: '신림로59길 15-13 1층', description: '수육과 김치를 한 쌈에 올려 보세요. 흥부와 놀부 중 어떤 이름으로 주문할지 고르는 재미도 있어요.',
    source: 'Au2ZyTMSikJg', photo: '300_300_20260814115543493_photo_379434e559f2.webp', tile: 48
  },
  {
    id: 'seokam', name: '석암생소금구이 신림점', category: '한식', menu: '삼겹살',
    address: '남부순환로 1600-11 1층', description: '삼겹살 한 점을 쫄깃한 떡쌈에 올려 보세요. 매번 먹던 쌈과 다른 식감을 만날 수 있어요.',
    source: '9xfOIyOceuPI', photo: '300_300_20260719052823_photo1_6449563afef2.webp', tile: 8
  },
  {
    id: 'mori', name: '손칼국수잘하는집 모리국수', category: '한식', menu: '비빔국수',
    address: '신림동5가길 23', description: '매콤새콤한 양념에 면을 비벼 한 젓가락. 뜨거운 국물파 친구에게는 칼만두국을 추천해요.',
    source: 'c1bCrzdYPlnW', photo: '300_300_20250217011449_photo1_41345567aa3a.webp', tile: 33
  },
  {
    id: 'shinjo', name: '신조짬뽕', category: '중식', menu: '고기짬뽕과 미니탕수육',
    address: '신림동7길 8 1층', description: '면이냐 튀김이냐 고민될 때 둘 다 담은 한 끼. 고기짬뽕 국물에 미니탕수육을 곁들여 보세요.',
    source: 'AQn5Jdn5LIjm', photo: '300_300_20250215113602916_photo_1b72f44956fe.webp', tile: 54
  },
  {
    id: 'daewon', name: '대원갈비', category: '한식', menu: '돼지갈비',
    address: '신림로67길 5 금호빌딩', description: '오늘 고기는 달짝지근한 양념파? 돼지갈비를 굽다가 LA갈비와 한 점씩 비교해 보세요.',
    source: 'qZT8t3fCUaNe', photo: '300_300_20240829094650_photo1_17e4a39da9a5.webp', tile: 24
  },
  {
    id: 'orr', name: '오르커피로스터스', category: '카페·디저트', menu: '시나몬롤',
    address: '신림로58길 20 2층', description: '겹겹이 말린 시나몬롤을 바깥부터 풀어 먹는 재미! 얼그레이 휘낭시에도 곁들여 보세요.',
    source: '0qLC1gYGSgJI', photo: '300_300_20250709035044_photo1_4f29965b2826.webp', tile: 41
  },
  {
    id: 'knotted', name: '노티드 신림점', category: '카페·디저트', menu: '우유생크림 도넛',
    address: '신림로 364 우장빌딩 1층', description: '푹신한 빵 사이로 크림이 가득. 한입마다 크림이 빠져나오기 전에 냅킨을 챙겨 두세요.',
    source: 'QwFhYV1yl8Gg', photo: '300_300_20260831010436_photo1_c040717d8728.webp', tile: 44
  },
  {
    id: 'gaya', name: '가야불닭발', category: '한식', menu: '무뼈닭발',
    address: '신원로 26 1층 가야불닭발', description: '손에 양념 묻힐 일 없는 무뼈닭발. 매운맛 사이에는 치즈콘을 한 숟갈 떠 보세요.',
    source: 'FuhQE72jNjkx', photo: '300_300_20231126054902_photo1_328c75ebd276.webp', tile: 29
  },
  {
    id: 'jongno', name: '종로빈대떡 신림점', category: '한식', menu: '해물빈대떡',
    address: '남부순환로 1587 1층', description: '비 오는 날엔 바삭한 가장자리부터 한 조각씩 떼어 먹는 빈대떡이 생각나죠.',
    source: 'sfyJoPySGIzW', photo: '300_300_20230601010522674_photo_1869409b13f0.webp', tile: 51
  },
  {
    id: 'bong', name: '봉구비어 신림역2호점', category: '술집', menu: '궁물봉떡이',
    address: '신림로68길 9', description: '친구와 떡볶이를 나눠 먹으며 저녁 수다를 이어 가기 좋은 곳. 튀김쥐포도 함께 살펴보세요.',
    source: 'pZ8FbDsoLA6g', photo: '300_300_20240301115058_photo1_be536599d76f.webp', tile: 52
  },
  {
    id: 'somang', name: '소망제과', category: '카페·디저트', menu: '클래식 휘낭시에',
    address: '신림로65길 35', description: '구움과자를 한 종류만 고를 수 있을까요? 휘낭시에와 까눌레를 반으로 갈라 나눠 보세요.',
    source: 'ri6tb6Op4aSq', photo: '300_300_20260511111143_photo1_964a0f5f009e.webp', tile: 36
  },
  {
    id: 'mildam', name: '밀담', category: '술집', menu: '아롱사태스지전골',
    address: '신원로 40-11 B01호', description: '천천히 끓는 전골 옆에서 길어지는 수다. 뜨끈한 국물을 나누고 싶은 저녁에 들러 보세요.',
    source: 'Te5HsytzWHEh', photo: '300_300_20260430071722_photo1_75d97bd9c539.webp', tile: 56
  },
  {
    id: 'yukjeon', name: '육전국밥 신림역점', category: '한식', menu: '모둠전',
    address: '남부순환로 1631 (신림동)', description: '육전 하나로 끝내기 아쉽다면 모둠전으로. 친구와 제일 먼저 집는 한 조각을 비교해 보세요.',
    source: 'QqMmZQrgSe5v', photo: '300_300_20260201023008053_photo_2ab46e76d287.webp', tile: 51
  },
  {
    id: 'ttosoon', name: '또순이 원조 순대', category: '한식', menu: '백순대볶음',
    address: '신림로59길 14', description: '순대타운에서 담백한 백순대와 색다른 오징어백순대 사이, 오늘은 어느 쪽인가요?',
    source: 'OCUNkTmPAuAs', photo: '300_300_20250517062228826_photo_2396b69de04a.webp', tile: 4
  },
  {
    id: 'rock', name: '스시락', category: '일식', menu: '직화계란새우 초밥',
    address: '신림로 356 1층', description: '새우와 계란을 한 점에 담은 초밥부터 시작해 참치와 광어까지 좋아하는 순서로 즐겨 보세요.',
    source: 'yX2quFxlnhMf', photo: '300_300_20240823125210_photo1_3c232e2fcc86.webp', tile: 7
  },
  {
    id: 'gyeong', name: '경성양꼬치 신림점', category: '중식', menu: '마라양꼬치',
    address: '신림동7길 47', description: '익숙한 꼬치에 얼얼함을 더해 볼까요? 기본 양꼬치와 마라양꼬치를 나란히 놓고 골라 보세요.',
    source: 'peCRdZQIQjji', photo: '300_300_20240410113908_photo1_41345567aa3a.webp', tile: 30
  },
  {
    id: 'nunu', name: '누누타코야끼', category: '분식', menu: '오리지널 타코야끼',
    address: '신림로 344 1층 148호', description: '동그란 한 알 속에 뜨거움이 숨어 있어요. 버터갈릭과 매콤한 맛도 한 번씩 도전해 보세요.',
    source: 'itYs3AU85rxc', photo: '300_300_20261109065941441_photo_711ea3bbb320.webp', tile: 47
  },
  {
    id: 'mokpo', name: '장가계 목포', category: '한식', menu: '백순대 볶음',
    address: '신림로59길 12 202호', description: '양지순대타운에서 친구와 백순대 한 판을 나눠 보세요. 양념파라면 양념순대 볶음도 있어요.',
    source: 'oNfjvof1wdVZ', photo: '300_300_20230601114703144_photo_7e931ac0bfcf.webp', tile: 4
  },
  {
    id: 'todayice', name: '오늘도빙수 신림점', category: '카페·디저트', menu: '자몽눈꽃빙수',
    address: '신림로 296 1층', description: '쌉싸름한 과일과 달콤한 눈꽃빙수가 만나는 조합. 팥을 좋아한다면 우유팥눈꽃빙수도 살펴보세요.',
    source: 'l1kAeKbEFUGM', photo: '300_300_20250618133625_photo1_b31163104d72.webp', tile: 39
  },
  {
    id: 'tokyo', name: '도쿄스테이크', category: '양식', menu: '등심 스테이크',
    address: '신림로 330 타임스트림 9층', description: '등심 스테이크를 썰어 한 점씩 즐겨 보세요. 친구가 밥을 원한다면 명란마요규동도 있어요.',
    source: 'Mphx6z515DXc', photo: '300_300_20260730110803_photo1_d46d0afd9938.webp', tile: 58
  },
  {
    id: 'kkoko', name: '꼬꼬아찌', category: '한식', menu: '시그니처 숯불양념',
    address: '남부순환로176길 6 1층', description: '둘이서 숯불 향 가득한 닭 요리를 나눠 보세요. 양념이 묻은 마지막 한 점은 가위바위보로!',
    source: 'e5WRdYuxgCNg', photo: '300_300_20260329112427985_photo_16ac5c698b06.webp', tile: 53
  },
  {
    id: 'haein', name: '해인어시장 신림본점', category: '한식', menu: '광어 세꼬시',
    address: '남부순환로 1587', description: '쫄깃한 회와 오독한 식감을 함께 좋아한다면 광어 세꼬시로 저녁을 시작해 보세요.',
    source: 'uJWjUTofIj44', photo: '300_300_20260728072444_photo1_c4a24d9f77bf.webp', tile: 49
  },
  {
    id: 'iron', name: '진짜무쇠삼겹 서울신림점', category: '한식', menu: '숙성 삼겹살',
    address: '신림로59길 10 1층', description: '무쇠 위에서 구운 삼겹살을 한 점씩 나눠 먹고 마지막에는 물냉면으로 입가심해 보세요.',
    source: 'w6ODqYAhWgPV', photo: '300_300_20251226224313_photo1_e51421615276.webp', tile: 8
  },
  {
    id: 'brothers', name: '형제홍두깨손칼국수', category: '한식', menu: '손칼국수',
    address: '신림로59길 24 1층', description: '골목을 걷다가 쫄깃한 손칼국수가 당기면 이곳으로. 만두까지 넣은 칼만두국도 있어요.',
    source: 'wd5lX3C3WQyq', photo: '300_300_20260202041229_photo1_eFfGbStBhhAN.webp', tile: 32
  },
  {
    id: 'bondong', name: '본동소바', category: '일식', menu: '본동소바',
    address: '신림로 312 2층', description: '가볍게 면을 즐기거나 돈까스까지 든든하게. 냉소바와 돈까스 조합으로 두 가지 식감을 만나 보세요.',
    source: 'tdytG6rAMEZQ', photo: '300_300_20260324075127026_photo_4d79dbe14d35.webp', tile: 55
  },
  {
    id: 'bone', name: '서울뼛국', category: '한식', menu: '뼛국',
    address: '관천로 36-1', description: '국물이 먼저냐 살코기가 먼저냐. 관천로에서 뼈 한 대를 앞에 두고 행복한 고민을 해보세요.',
    source: 'SgtmT6a0VQ74', photo: '300_300_20260729033125_photo1_bc7fc8d19bf4.webp', tile: 25
  },
  {
    id: 'design', name: '디자이너리 카페', category: '카페·디저트', menu: '블루베리치즈숲 케이크',
    address: '관천로 71-1 4층', description: '블루베리와 치즈의 조합에 라떼 아인슈페너까지. 관천로에서 친구와 디저트 사진을 남겨 보세요.',
    source: 'IFz4itJ2JA8c', photo: '300_300_20260719025535634_photo_51b4735176a8.webp', tile: 42
  },
  {
    id: 'foam', name: '폼앤노말', category: '카페·디저트', menu: '바나나푸딩',
    address: '신림로67길 25 1층', description: '부드러운 바나나푸딩에 상큼한 레몬 음료를 곁들여 골목 산책을 잠깐 쉬어 가세요.',
    source: '893mYvylriEi', photo: '300_300_20261219045754_photo1_ec456fd8ae0d.webp', tile: 45
  },
  {
    id: 'hongmi', name: '홍미닭발', category: '한식', menu: '국물닭발',
    address: '신림로68길 7 1층', description: '국물에 푹 젖은 닭발부터 직접 뜯는 통닭발까지, 취향 따라 매운 밤을 골라 보세요.',
    source: 'uhF90Mh0maZQ', photo: '300_300_20200624111740_photo1_8167677144d8.webp', tile: 29
  },
  {
    id: 'sool', name: '술이남', category: '술집', menu: '밀푀유나베',
    address: '신림동길 5 2층', description: '채소와 고기가 겹겹이 쌓인 전골. 국물이 끓기 전 가장 예쁜 한 장을 먼저 남겨 두세요.',
    source: 'Evj71luBzyZp', photo: '300_300_20260809010822_photo2_75d97bd9c539.webp', tile: 56
  },
  {
    id: 'sabu', name: '사부링', category: '양식', menu: '수제 바질 새우 오일파스타',
    address: '남부순환로 1591 2층', description: '바질 향과 새우가 만나는 파스타에 매콤한 라구 리조또를 더해 두 접시를 나눠 보세요.',
    source: '4jGsFnNAGWYP', photo: '300_300_20260701063910_photo1_babe6108ca30.webp', tile: 11
  },
  {
    id: 'baskin', name: '배스킨라빈스 신림역사거리점', category: '카페·디저트', menu: '싱글레귤러 아이스크림',
    address: '남부순환로 1601 1층', description: '한 가지 맛만 골라야 진짜 취향이 보이죠. 친구와 동시에 고른 뒤 서로의 선택을 공개해 보세요.',
    source: 'aYmNT0xAwfWb', photo: '300_300_20250223114703_photo1_EKvyNfsTB5dN.webp', tile: 37
  },
  {
    id: 'shinba', name: '신바야시쇼쿠도', category: '일식', menu: '이에케 라멘',
    address: '신림로64길 11 1층', description: '짙은 국물의 라멘을 찾는 날 들러 보세요. 면을 다 먹고 남은 국물에 밥을 더할지도 고민해 보고요.',
    source: 'DEfhVOInGMvf', photo: '300_300_20260816044900564_photo_7d9bfdd2aeee.webp', tile: 23
  },
  {
    id: 'unsan', name: '운산국밥 신림점', category: '한식', menu: '순대국',
    address: '신림로59길 8 1층', description: '신림로59길을 걷다 국물이 생각나면 순대국과 맑은 곰탕 중 오늘의 한 그릇을 골라 보세요.',
    source: 'hnXjZy9FsJIA', photo: '300_300_20260912062126_photo1_eFfGbStBhhAN.webp', tile: 26
  },
  {
    id: 'youngmi', name: '호남집영미네', category: '한식', menu: '백순대',
    address: '신림로59길 14 원빌딩', description: '순대타운 골목에서 만나는 고소한 백순대. 다음에는 같은 자리에서 양념순대곱창과 비교해 보세요.',
    source: 'Rl2Oz5nokpiz', photo: '300_300_20250513112448269_photo_7463425a3ddd.webp', tile: 4
  },
  {
    id: 'clear', name: '맑은시간', category: '술집', menu: '김치미나리만두전골',
    address: '관천로 60 1층 맑은시간', description: '미나리 향이 더해진 만두전골을 가운데 두고 산책 후 차가워진 손을 녹여 보세요.',
    source: '7W5S8oU4p9pd', photo: '300_300_20250929071515_photo1_41345567aa3a.webp', tile: 56
  },
  {
    id: 'konthai', name: '콘타이 타임스트림점', category: '아시안', menu: '쇠고기 쌀국수',
    address: '신림로 330 타임스트림 9층', description: '신림역에서 만나는 태국식 한 끼. 쌀국수와 새우 팟타이를 주문해 국물과 볶음면을 나눠 보세요.',
    source: '9G0pY9nTMRGX', photo: '300_300_20260302011659_photo1_fd46a3640ebf.webp', tile: 12
  },
  {
    id: 'namja', name: '나는남자닭 신림본점', category: '한식', menu: '닭도리탕',
    address: '신림로68길 6 1층', description: '닭볶음탕과 국물닭발을 합친 닭도리발까지. 매콤한 한 냄비를 나눠 먹고 싶은 날 추천해요.',
    source: 'nFELWr2xV9Ko', photo: '300_300_20241013070127_photo1_85fb6cc7fca6.webp', tile: 53
  },
  {
    id: 'yangji', name: '양지 전주집 백순대신림', category: '한식', menu: '양념순대곱창',
    address: '신림로59길 12 2층', description: '순대와 곱창을 매콤한 양념으로 한번에. 친구와 가장 좋아하는 한 점씩 나눠 보세요.',
    source: 'CivJxaqAlzjW', photo: '300_300_20260506085521_photo1_465545536e42.webp', tile: 35
  },
  {
    id: 'bing', name: '빙츄르 신림점', category: '카페·디저트', menu: '딸기품은 초코빙수',
    address: '관천로 52 1층', description: '딸기와 초콜릿을 한 숟갈에 함께 담아 보세요. 관천로에서 차가운 디저트로 쉬어 가기 좋은 선택이에요.',
    source: 'pxXqJLr2AaD6', photo: '300_300_20250707181452_photo1_b31163104d72.webp', tile: 39
  },
  {
    id: 'heavy', name: '헤비스테이크 신림역점', category: '양식', menu: '비프스테이크',
    address: '신림로 328 101호', description: '오늘 점심의 주인공은 소고기. 비프스테이크와 치즈불고기 사이에서 행복한 선택을 해 보세요.',
    source: 'B2upDUqGIieT', photo: '300_300_20260608094924401_photo_711ea3bbb320.webp', tile: 58
  },
  {
    id: 'bodram', name: '보드람치킨 신림역점', category: '한식', menu: '오리지널 후라이드',
    address: '신림로 310', description: '담백하게 뜯는 후라이드 한 마리. 다리파와 날개파가 만나는 날엔 반반 조합도 좋아요.',
    source: 'i6Wfnc4zNSKK', photo: '300_300_20260130042550_photo1_3c232e2fcc86.webp', tile: 28
  },
  {
    id: 'gil', name: '길회센터', category: '한식', menu: '광어와 우럭',
    address: '관천로 61 1층', description: '광어 한 점, 우럭 한 점을 번갈아 먹으며 오늘 더 당기는 식감을 골라 보세요.',
    source: '8Ui73VfDRRwm', photo: '300_300_20260422024646031_photo_e9a1379aadbd.webp', tile: 49
  },
  {
    id: 'pig', name: '그집돼지 신림직영점', category: '한식', menu: '초벌숙성삼겹살',
    address: '남부순환로 1597-12 1층', description: '삼겹살과 목살 중 어디에 한 표? 초벌구이와 김치짜글이를 곁들여 저녁을 즐겨 보세요.',
    source: 'j3mnXyO2tRmA', photo: '300_300_20260109125408_photo1_5026ad128614.webp', tile: 8
  },
  {
    id: 'deung', name: '등촌샤브칼국수 신림점', category: '한식', menu: '얼큰 버섯 칼국수',
    address: '신림로 309 2층', description: '버섯 향이 우러난 얼큰한 국물에 면을 넣어 보세요. 두 명 이상이 함께할 때 어울려요.',
    source: 'mPD7guxIdVOk', photo: '300_300_20260719124223_photo1_db3cbcf91132.webp', tile: 32
  },
  {
    id: 'udonday', name: '우동데이', category: '분식', menu: '쫄면',
    address: '봉천로6길 43 지하1층', description: '쫄깃한 면에 양념을 비빈 뒤 유부우동 국물 한 모금이 생각나는 조합이에요.',
    source: 'JGMXspk6BEcO', photo: '300_300_20260106122544473_photo_5fada43815bc.webp', tile: 33
  },
  {
    id: 'hana', name: '하나감자탕', category: '한식', menu: '뼈해장국',
    address: '신림로65길 24 1층', description: '따끈한 뼈해장국에 밥을 말아 한술. 면이 끌린다면 뼈칼국수도 눈여겨보세요.',
    source: 'vWcGaxQLyLbj', photo: '300_300_20261218070204806_photo_dc413f71d4d6.webp', tile: 25
  },
  {
    id: 'jeonju', name: '전주익산', category: '한식', menu: '원조백순대곱창',
    address: '신림로59길 14 민속순대타운 302·304호', description: '순대타운의 클래식부터 만나 볼까요? 깻잎에 고소한 백순대를 올려 둘이 나누기 좋은 한 판이에요.',
    source: '2CAUVYhvfPuc', photo: '300_300_20260709051507_photo1_75d97bd9c539.webp', tile: 4
  },
  {
    id: 'tim', name: '팀홀튼 신림역점', category: '카페·디저트', menu: '콜드브루 메이플 라떼',
    address: '남부순환로 1619 1층', description: '메이플의 달콤함을 더한 차가운 라떼. 커피와 디저트를 한 잔으로 즐기고 싶은 날 추천해요.',
    source: '0vCrDNbpkQg4', photo: '300_300_20260713093700_photo1_fd46a3640ebf.webp', tile: 43
  },
  {
    id: 'sungmin', name: '성민양꼬치 신림역점', category: '중식', menu: '양꼬치',
    address: '신림로59길 28', description: '불 위에서 돌아가는 양꼬치를 보며 오늘 못다 한 이야기를 나눠 보세요. 마무리는 볶음밥으로!',
    source: 'mxE20s0z7a3R', photo: '300_300_20250520105930941_photo_a981b7896903.webp', tile: 30
  },
  {
    id: 'gogo', name: '고고즉석떡볶이', category: '분식', menu: '즉석떡볶이 2인세트',
    address: '신림로 358-1 2층', description: '테이블 위에서 보글보글 끓여 먹는 떡볶이. 친구와 꼬마김밥을 곁들여 보세요.',
    source: 'bSQ4lCjLsNmP', photo: '300_300_20260406093914_photo1_fd46a3640ebf.webp', tile: 52
  },
  {
    id: 'island', name: '마라섬 신림점', category: '중식', menu: '프리미엄 마라탕',
    address: '신림로 356 2층 201호', description: '마라탕으로 시작해 로제 마라샹궈와 핑크 소룡포까지. 익숙한 맛 옆에 새로운 조합도 있어요.',
    source: 'YXBPPN4xNijY', photo: '300_300_20260313081330_photo1_85fb6cc7fca6.webp', tile: 15
  },
  {
    id: 'd39', name: '디저트39 신림역점', category: '카페·디저트', menu: '대용량 아메리카노',
    address: '신원로 39', description: '별빛내린천을 길게 걸을 날엔 커다란 아메리카노 한 잔을 챙겨 출발해 보세요.',
    source: 'KoV847iN3yiN', photo: '300_300_20260308101505541_photo_b0ef6725dad9.webp', tile: 38
  },
  {
    id: 'liberation', name: '해방촌 부대찌개 타임스트림점', category: '한식', menu: '쑥갓 부대찌개',
    address: '신림로 330 9층', description: '햄과 소시지가 든 찌개에 향긋한 쑥갓까지. 둘이 나눠 먹는 뜨끈한 식사로 골라 보세요.',
    source: 'pEeuHe84nhj0', photo: '300_300_20250801022939_photo1_78271dfae0c3.webp', tile: 57
  },
  {
    id: 'jinguk', name: '더진국 신림점', category: '한식', menu: '진국수육국밥',
    address: '남부순환로 1598', description: '수육 한 점에 국물 한 숟갈. 밥을 따로 먹다가 중간에 말면 한 그릇으로 두 가지 기분을 낼 수 있어요.',
    source: 'hjMcBDijpuHg', photo: '300_300_20250216104234733_photo_e7e0cd39007d.webp', tile: 27
  },
  {
    id: 'mija', name: '미자네', category: '한식', menu: '원조백순대',
    address: '신림로59길 14 원조순대타운 318호', description: '백순대의 고소함을 즐기다가 곱창의 식감이 궁금해진다면 원조백곱창도 살펴보세요.',
    source: 'hKVmfPEoeQyB', photo: '300_300_20240716101752_photo1_5dc11b90245f.webp', tile: 4
  },
  {
    id: 'sopyo', name: '소표국수 신림역점', category: '한식', menu: '비빔국수',
    address: '남부순환로 1618 1층', description: '멸치국수와 비빔국수를 하나씩 주문하고 날치알주먹밥을 둘이 나누면 한 상이 완성돼요.',
    source: 'tq1COZf9PZ9x', photo: '300_300_20260103112802272_photo_4d79dbe14d35.webp', tile: 33
  },
  {
    id: 'curry', name: '카레마치 포도몰점', category: '일식', menu: '그릴 치킨 카레',
    address: '신림로 330', description: '카레 위에 구운 닭고기 한 점. 토핑에 따라 달라지는 카레를 신림역 앞에서 맛보세요.',
    source: 'o0yHXw3vm00s', photo: '300_300_20260331054758_photo1_17e4a39da9a5.webp', tile: 31
  },
  {
    id: 'gwansa', name: '불맛전문 관사부 간짬뽕 신림본점', category: '중식', menu: '간짬뽕',
    address: '남부순환로 1629 1층 2호', description: '국물보다 면에 밴 불맛이 궁금하다면 간짬뽕을 골라 보세요. 통삼겹을 더한 메뉴도 있어요.',
    source: 'WWIECFvUf6yY', photo: '300_300_20260406124711176_photo_2abba4b6a714.webp', tile: 54
  }
];

// 추천, 속보, 저장 목록이 모두 같은 가게를 참조하므로 ID는 고유하고 영구적이어야 합니다.
const shopById = new Map(shops.map(shop => [shop.id, shop]));
const categories = ['전체', '한식', '일식', '양식', '중식', '아시안', '분식', '카페·디저트', '술집'];
const addressOf = shop => '서울 관악구 ' + shop.address;
// 사용 허가를 받은 로컬 사진이 있으면 우선합니다. 외부 사진 로드 실패 처리는 views.js와 CSS에서 담당합니다.
const photoOf = shop => shop.localPhoto || 'https://d12zq4w4guyljn.cloudfront.net/' + shop.photo;
const sourceOf = shop => 'https://www.diningcode.com/profile.php?rid=' + shop.source;
// 동명 매장과 구분하기 위해 검색어에 지역을 붙이고 한글과 특수 문자를 URL 경로로 인코딩합니다.
const mapOf = shop => 'https://map.naver.com/p/search/' + encodeURIComponent('신림 ' + shop.name);
