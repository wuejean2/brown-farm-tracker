/**
 * LINE 熊大農場 (LINE Brown Farm) 生產設備與產品預設資料庫
 * 全面使用 assets/ 目錄下的遊戲內部圖示，少數未收錄之近期更新品項以 Emoji 作為備援。
 */
(function (global) {
  'use strict';

  var DEFAULT_MACHINES = [
    {
      id: 'feed_maker',
      name: '飼料製造機',
      unlockLevel: 3,
      icon: '🌾',
      image: 'assets/feed_mill_icon.png',
      category: '基礎加工',
      color: '#16A34A',
      products: [
        { id: 'chicken_feed', name: '雞飼料', icon: '🐔', image: 'assets/chicken_feed_icon.png' },
        { id: 'cow_feed', name: '牛飼料', icon: '🐮', image: 'assets/cow_feed_icon.png' },
        { id: 'pig_feed', name: '豬飼料', icon: '🐷', image: 'assets/pig_feed_icon.png' }
      ]
    },
    {
      id: 'bakery',
      name: '麵包坊',
      unlockLevel: 2,
      icon: '🥐',
      image: 'assets/bakery_icon.png',
      category: '基礎加工',
      color: '#D97706',
      products: [
        { id: 'bread', name: '麵包', icon: '🍞', image: 'assets/bread_roll_icon.png' },
        { id: 'corn_bread', name: '玉米麵包', icon: '🌽', image: 'assets/corn_bread_icon.png' },
        { id: 'melon_bread', name: '菠蘿麵包', icon: '🥐', image: 'assets/melon_bread_icon.png' },
        { id: 'donut', name: '甜甜圈', icon: '🍩', image: 'assets/doughnut_icon.png' },
        { id: 'croquette', name: '可樂餅', icon: '🥔', image: 'assets/croquette_icon.png' },
        { id: 'panini', name: '帕尼尼', icon: '🥪', image: 'assets/panini_icon.png' },
        { id: 'macaron', name: '馬卡龍', icon: '🍪', image: 'assets/macaroon_icon.png' }
      ]
    },
    {
      id: 'dairy',
      name: '酪農工房',
      unlockLevel: 6,
      icon: '🧀',
      image: 'assets/dairy_icon.png',
      category: '基礎加工',
      color: '#EAB308',
      products: [
        { id: 'cream', name: '鮮奶油', icon: '🥛', image: 'assets/cream_icon.png' },
        { id: 'butter', name: '奶油', icon: '🧈', image: 'assets/butter_icon.png' },
        { id: 'cheese', name: '乳酪', icon: '🧀', image: 'assets/cheese_icon.png' }
      ]
    },
    {
      id: 'sugar_mill',
      name: '製糖機',
      unlockLevel: 8,
      icon: '🍬',
      image: 'assets/sugar_pot_icon.png',
      category: '基礎加工',
      color: '#EC4899',
      products: [
        { id: 'sugar', name: '砂糖', icon: '🧂', image: 'assets/sugar_icon.png' },
        { id: 'syrup', name: '糖漿', icon: '🍯', image: 'assets/syrup_icon.png' }
      ]
    },
    {
      id: 'food_stall',
      name: '路邊攤',
      unlockLevel: 9,
      icon: '🌭',
      image: 'assets/food_cart_icon.png',
      category: '初階餐飲',
      color: '#EA580C',
      products: [
        { id: 'egg_toast', name: '蛋吐司', icon: '🍞', image: 'assets/egg_toast_icon.png' },
        { id: 'hotdog', name: '熱狗', icon: '🌭', image: 'assets/hot_dog_icon.png' },
        { id: 'popcorn', name: '爆米花', icon: '🍿', image: 'assets/popcorn_icon.png' },
        { id: 'ham_egg_sandwich', name: '火腿蛋三明治', icon: '🥪', image: 'assets/ham_egg_sandwitch_icon.png' }
      ]
    },
    {
      id: 'crepe_shop',
      name: '可麗餅屋',
      unlockLevel: 14,
      icon: '🥞',
      image: 'assets/crepe_shop_icon.png',
      category: '甜點飲品',
      color: '#F43F5E',
      products: [
        { id: 'crepe', name: '可麗餅', icon: '🥞', image: 'assets/crepe_icon.png' },
        { id: 'apple_crepe', name: '蘋果肉桂可麗餅', icon: '🍎', image: 'assets/cinnamon_crepe_icon.png' },
        { id: 'bacon_crepe', name: '培根可麗餅', icon: '🥓', image: 'assets/bacon_crepe_icon.png' },
        { id: 'choco_crepe', name: '巧克力可麗餅', icon: '🍫', image: 'assets/cream_chocolate_crepe_icon.png' },
        { id: 'strawberry_crepe', name: '草莓可麗餅', icon: '🍓', image: 'assets/cream_strawberry_crepe_icon.png' },
        { id: 'strawberry_ice_crepe', name: '草莓冰淇淋可麗餅', icon: '🍨', image: 'assets/cream_strawberry_icecream_crepe_icon.png' }
      ]
    },
    {
      id: 'burger_shop',
      name: '漢堡屋',
      unlockLevel: 17,
      icon: '🍔',
      image: 'assets/fast_food_icon.png',
      category: '初階餐飲',
      color: '#DC2626',
      products: [
        { id: 'hamburger', name: '漢堡', icon: '🍔', image: 'assets/hamburger_icon.png' },
        { id: 'fries', name: '薯條', icon: '🍟', image: 'assets/french_fries_icon.png' },
        { id: 'spicy_burger', name: '辣起士漢堡', icon: '🌶️', image: 'assets/spicy_cheese_burger_icon.png' },
        { id: 'apple_pie', name: '蘋果派', icon: '🥧', image: 'assets/apple_pie_icon.png' }
      ]
    },
    {
      id: 'cafe',
      name: '咖啡館',
      unlockLevel: 19,
      icon: '☕',
      image: 'assets/coffee_shop_icon.png',
      category: '甜點飲品',
      color: '#78350F',
      products: [
        { id: 'espresso', name: '濃縮咖啡', icon: '☕', image: 'assets/gdoc_espresso.png' },
        { id: 'latte', name: '拿鐵咖啡', icon: '🥛', image: 'assets/gdoc_latte.png' },
        { id: 'hot_cocoa', name: '熱可可', icon: '🍫', image: 'assets/gdoc_hot_cocoa.png' },
        { id: 'vienna_coffee', name: '維也納咖啡', icon: '🧋', image: 'assets/gdoc_vienna_coffee.png' },
        { id: 'affogato', name: '冰淇淋咖啡', icon: '🍨', image: 'assets/gdoc_affogato.png' }
      ]
    },
    {
      id: 'cake_shop',
      name: '蛋糕店',
      unlockLevel: 21,
      icon: '🎂',
      image: 'assets/cake_bakery_icon.png',
      category: '甜點飲品',
      color: '#DB2777',
      products: [
        { id: 'cream_cake', name: '鮮奶油蛋糕', icon: '🍰', image: 'assets/gdoc_cream_cake.png' },
        { id: 'roll_cake', name: '瑞士卷', icon: '🍥', image: 'assets/gdoc_roll_cake.png' },
        { id: 'choco_cake', name: '巧克力蛋糕', icon: '🍫', image: 'assets/gdoc_choco_cake.png' },
        { id: 'strawberry_cake', name: '草莓蛋糕', icon: '🍓', image: 'assets/gdoc_strawberry_cake.png' },
        { id: 'cheese_cake', name: '輕乳酪蛋糕', icon: '🎂', image: 'assets/gdoc_cheese_cake.png' },
        { id: 'fruit_tart', name: '水果塔', icon: '🥧', image: 'assets/gdoc_fruit_tart.png' }
      ]
    },
    {
      id: 'fisher_house',
      name: '釣夫的家',
      unlockLevel: 22,
      icon: '🎣',
      image: 'assets/fisher_house_icon.png',
      category: '基礎加工',
      color: '#0284C7',
      products: [
        { id: 'bait_normal', name: '一般魚餌', icon: '🪱', image: 'assets/bait_1_icon.png' },
        { id: 'bait_fine', name: '上等魚餌', icon: '🦐', image: 'assets/bait_2_icon.png' },
        { id: 'bait_rich', name: '極品魚餌', icon: '🐟', image: 'assets/bait_3_icon.png' }
      ]
    },
    {
      id: 'smelter',
      name: '高爐',
      unlockLevel: 24,
      icon: '🔥',
      image: 'assets/furnace_icon.png',
      category: '工藝精品',
      color: '#64748B',
      products: [
        { id: 'brick', name: '磚塊', icon: '🧱', image: 'assets/gdoc_brick.png' },
        { id: 'silver_bar', name: '銀錠', icon: '🪙', image: 'assets/gdoc_silver_bar.png' },
        { id: 'gold_bar', name: '金錠', icon: '🥇', image: 'assets/gdoc_gold_bar.png' },
        { id: 'ruby', name: '紅寶石', icon: '♦️', image: 'assets/gdoc_ruby.png' },
        { id: 'sapphire', name: '藍寶石', icon: '💎', image: 'assets/gdoc_sapphire.png' }
      ]
    },
    {
      id: 'juice_shop',
      name: '果汁店',
      unlockLevel: 26,
      icon: '🧃',
      image: 'assets/juice_machine_icon.png',
      category: '甜點飲品',
      color: '#F97316',
      products: [
        { id: 'apple_juice', name: '蘋果汁', icon: '🍎', image: 'assets/gdoc_apple_juice.png' },
        { id: 'strawberry_juice', name: '草莓汁', icon: '🍓', image: 'assets/gdoc_strawberry_juice.png' },
        { id: 'carrot_juice', name: '胡蘿蔔汁', icon: '🥕', image: 'assets/gdoc_carrot_juice.png' },
        { id: 'tomato_juice', name: '蕃茄汁', icon: '🍅', image: 'assets/gdoc_tomato_juice.png' },
        { id: 'grape_juice', name: '葡萄汁', icon: '🍇', image: 'assets/gdoc_grape_juice.png' },
        { id: 'mixed_juice', name: '綜合果汁', icon: '🍹', image: 'assets/gdoc_mixed_juice.png' }
      ]
    },
    {
      id: 'sauce_shop',
      name: '醬料店',
      unlockLevel: 28,
      icon: '🫙',
      image: 'assets/sauce_maker_icon.png',
      category: '基礎加工',
      color: '#92400E',
      products: [
        { id: 'soy_sauce', name: '醬油', icon: '🍾', image: 'assets/gdoc_soy_sauce.png' },
        { id: 'miso', name: '味噌', icon: '🥣', image: 'assets/gdoc_miso.png' },
        { id: 'mayonnaise', name: '美乃滋', icon: '🥚' },
        { id: 'chili_sauce', name: '辣椒醬', icon: '🌶️' }
      ]
    },
    {
      id: 'ice_cream_shop',
      name: '冰淇淋屋',
      unlockLevel: 29,
      icon: '🍨',
      image: 'assets/icecream_shop_icon.png',
      category: '甜點飲品',
      color: '#06B6D4',
      products: [
        { id: 'vanilla_ice', name: '香草冰淇淋', icon: '🍦', image: 'assets/vanila_icecream_icon.png' },
        { id: 'choco_ice', name: '巧克力冰淇淋', icon: '🍫', image: 'assets/chocolate_icecream_icon.png' },
        { id: 'strawberry_ice', name: '草莓冰淇淋', icon: '🍨', image: 'assets/strawberry_icecream_icon.png' },
        { id: 'grape_sorbet', name: '葡萄雪酪', icon: '🍇', image: 'assets/grape_sherbet_icon.png' },
        { id: 'fruit_yogurt', name: '水果優格', icon: '🥣', image: 'assets/fruit_yogurt_icon.png' }
      ]
    },
    {
      id: 'chinese_restaurant',
      name: '中華料理店',
      unlockLevel: 29,
      icon: '🥟',
      image: 'assets/chinese_food_icon.png',
      category: '各國料理',
      color: '#B91C1C',
      products: [
        { id: 'fried_rice', name: '炒飯', icon: '🍚', image: 'assets/gdoc_fried_rice.png' },
        { id: 'mapo_tofu', name: '麻婆豆腐', icon: '🍲', image: 'assets/gdoc_mapo_tofu.png' },
        { id: 'tantanmen', name: '豆腐擔擔麵', icon: '🍜', image: 'assets/gdoc_tantanmen.png' },
        { id: 'chili_shrimp', name: '辣炒蝦仁', icon: '🍤', image: 'assets/gdoc_chili_shrimp.png' },
        { id: 'cold_noodles', name: '中華涼麵', icon: '🥢', image: 'assets/gdoc_cold_noodles.png' }
      ]
    },
    {
      id: 'flower_shop',
      name: '花店',
      unlockLevel: 30,
      icon: '💐',
      image: 'assets/flower_shop_icon.png',
      category: '工藝精品',
      color: '#10B981',
      products: [
        { id: 'rose_wreath', name: '玫瑰花環', icon: '🌹' },
        { id: 'carnation_brooch', name: '康乃馨胸針', icon: '🌺' },
        { id: 'rapeseed_pot', name: '油菜花花盆', icon: '🌼' }
      ]
    },
    {
      id: 'ramen_shop',
      name: '拉麵店',
      unlockLevel: 31,
      icon: '🍜',
      image: 'assets/snack_bar_icon.png',
      category: '各國料理',
      color: '#D97706',
      products: [
        { id: 'soy_ramen', name: '醬油拉麵', icon: '🍜', image: 'assets/gdoc_soy_ramen.png' },
        { id: 'miso_ramen', name: '味噌拉麵', icon: '🍲', image: 'assets/gdoc_miso_ramen.png' },
        { id: 'tonkotsu_ramen', name: '豚骨拉麵', icon: '🍥', image: 'assets/gdoc_tonkotsu_ramen.png' },
        { id: 'gyoza', name: '煎餃', icon: '🥟', image: 'assets/gdoc_gyoza.png' }
      ]
    },
    {
      id: 'donburi_shop',
      name: '丼飯專賣店',
      unlockLevel: 35,
      icon: '🍛',
      image: 'assets/donburi_shop_icon.png',
      category: '各國料理',
      color: '#B45309',
      products: [
        { id: 'pork_don', name: '豬肉蓋飯', icon: '🥩', image: 'assets/gdoc_pork_don.png' },
        { id: 'katsudon', name: '豬排丼', icon: '🍛', image: 'assets/gdoc_katsudon.png' },
        { id: 'tendon', name: '炸蝦蓋飯', icon: '🍤', image: 'assets/gdoc_tendon.png' },
        { id: 'eel_don', name: '鰻魚蓋飯', icon: '🐟', image: 'assets/gdoc_eel_don.png' },
        { id: 'tuna_don', name: '鮪魚蓋飯', icon: '🍣', image: 'assets/gdoc_tuna_don.png' },
        { id: 'seafood_don', name: '海鮮蓋飯', icon: '🦐', image: 'assets/gdoc_seafood_don.png' }
      ]
    },
    {
      id: 'taiwan_stall',
      name: '台灣路邊攤',
      unlockLevel: 37,
      icon: '🍢',
      image: 'assets/taiwan_stall_icon.png',
      category: '初階餐飲',
      color: '#F97316',
      products: [
        { id: 'stinky_tofu', name: '臭豆腐', icon: '🍱', image: 'assets/tw_stinky_tofu_icon.png' },
        { id: 'rice_cake', name: '年糕', icon: '🍡', image: 'assets/tw_rice_cake_icon.png' },
        { id: 'mooncake', name: '月餅', icon: '🥮', image: 'assets/tw_mooncake_icon.png' },
        { id: 'zongzi', name: '粽子', icon: '🍙', image: 'assets/tw_zongzi_icon.png' },
        { id: 'pepper_bun', name: '胡椒餅', icon: '🥐', image: 'assets/tw_pepper_bun_icon.png' },
        { id: 'cheese_potato', name: '起司馬鈴薯', icon: '🥔', image: 'assets/tw_cheese_potato_icon.png' }
      ]
    },
    {
      id: 'jewelry_shop',
      name: '珠寶店',
      unlockLevel: 38,
      icon: '💍',
      image: 'assets/jeweler_icon.png',
      category: '工藝精品',
      color: '#7C3AED',
      products: [
        { id: 'necklace', name: '項鍊', icon: '📿', image: 'assets/gdoc_necklace.png' },
        { id: 'earrings', name: '耳環', icon: '✨', image: 'assets/gdoc_earrings.png' },
        { id: 'ring', name: '戒指', icon: '💍', image: 'assets/gdoc_ruby_ring.png' },
        { id: 'tiara', name: '藍寶石頭冠', icon: '👑', image: 'assets/gdoc_tiara.png' }
      ]
    },
    {
      id: 'wagashi_shop',
      name: '和菓子屋',
      unlockLevel: 41,
      icon: '🍡',
      image: 'assets/wagashi_shop_icon.png',
      category: '甜點飲品',
      color: '#059669',
      products: [
        { id: 'daifuku', name: '草莓大福', icon: '🍓', image: 'assets/gdoc_daifuku.png' },
        { id: 'yokan', name: '水羊羹', icon: '🍮', image: 'assets/gdoc_yokan.png' },
        { id: 'oshiruko', name: '紅豆湯', icon: '🥣', image: 'assets/gdoc_oshiruko.png' },
        { id: 'dorayaki', name: '銅鑼燒', icon: '🥞', image: 'assets/gdoc_dorayaki.png' },
        { id: 'taiyaki', name: '鯛魚燒', icon: '🐟', image: 'assets/gdoc_taiyaki.png' },
        { id: 'dango', name: '糯米糰子', icon: '🍡', image: 'assets/gdoc_dango.png' }
      ]
    },
    {
      id: 'teppanyaki',
      name: '鐵板燒餐廳',
      unlockLevel: 44,
      icon: '🥩',
      image: 'assets/teppanyaki_icon.png',
      category: '各國料理',
      color: '#991B1B',
      products: [
        { id: 'yakisoba', name: '炒麵', icon: '🍝', image: 'assets/gdoc_yakisoba.png' },
        { id: 'okonomiyaki', name: '大阪燒', icon: '🥞', image: 'assets/gdoc_okonomiyaki.png' },
        { id: 'salmon_steak', name: '鮭魚排', icon: '🐟', image: 'assets/gdoc_salmon_steak.png' }
      ]
    },
    {
      id: 'italian_restaurant',
      name: '義式餐廳',
      unlockLevel: 46,
      icon: '🍝',
      image: 'assets/italian_restaurant_icon.png',
      category: '各國料理',
      color: '#15803D',
      products: [
        { id: 'pizza', name: '披薩', icon: '🍕', image: 'assets/gdoc_pizza.png' },
        { id: 'gratin', name: '義式焗飯', icon: '🧀', image: 'assets/gdoc_gratin.png' },
        { id: 'pasta', name: '奶油培根義大利麵', icon: '🍝', image: 'assets/gdoc_pasta.png' },
        { id: 'chili_pizza', name: '辣醬洋芋披薩', icon: '🌶️', image: 'assets/gdoc_chili_pizza.png' },
        { id: 'risotto', name: '番茄鮮蝦燉飯', icon: '🍲', image: 'assets/gdoc_risotto.png' },
        { id: 'lasagna', name: '千層麵', icon: '🧈', image: 'assets/gdoc_lasagna.png' }
      ]
    },
    {
      id: 'sushi_shop',
      name: '壽司屋',
      unlockLevel: 50,
      icon: '🍣',
      image: 'assets/sushi_shop_icon.png',
      category: '各國料理',
      color: '#0284C7',
      products: [
        { id: 'shrimp_sushi', name: '鮮蝦壽司', icon: '🍤', image: 'assets/gdoc_shrimp_sushi.png' },
        { id: 'eel_sushi', name: '鰻魚壽司', icon: '🐟', image: 'assets/gdoc_eel_sushi.png' },
        { id: 'salmon_sushi', name: '鮭魚壽司', icon: '🍣', image: 'assets/gdoc_salmon_sushi.png' },
        { id: 'tuna_sushi', name: '鮪魚壽司', icon: '🍣', image: 'assets/gdoc_tuna_sushi.png' },
        { id: 'egg_sushi', name: '蛋壽司', icon: '🟨', image: 'assets/gdoc_egg_sushi.png' }
      ]
    },
    {
      id: 'salad_shop',
      name: '沙拉商店',
      unlockLevel: 63,
      icon: '🥗',
      image: 'assets/salad_shop_icon.png',
      category: '各國料理',
      color: '#65A30D',
      products: [
        { id: 'potato_salad', name: '薯泥沙拉', icon: '🥔' },
        { id: 'pumpkin_salad', name: '南瓜泥沙拉', icon: '🎃' },
        { id: 'fruit_salad', name: '水果沙拉', icon: '🥗' },
        { id: 'salmon_salad', name: '鮭魚沙拉', icon: '🐟' }
      ]
    }
  ];

  global.BROWN_FARM_DATA = {
    DEFAULT_MACHINES: DEFAULT_MACHINES
  };
})(window);
