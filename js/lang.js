(function () {
  const STORAGE_KEY = "alex_asoevi_lang";
  const DEFAULT_LANG = "ka";
  const SUPPORTED_LANGS = ["ka", "en", "ru"];

  let isApplyingTranslations = false;

  const CATEGORY_TRANSLATIONS = {
    networking: { ka: "ქსელური", en: "Networking", ru: "Сети" },
    network: { ka: "ქსელური", en: "Network", ru: "Сеть" },
    laptop: { ka: "ლეპტოპი", en: "Laptop", ru: "Ноутбук" },
    laptops: { ka: "ლეპტოპები", en: "Laptops", ru: "Ноутбуки" },
    storage: { ka: "მეხსიერება", en: "Storage", ru: "Накопители" },
    "graphics card": {
      ka: "ვიდეობარათი",
      en: "Graphics Card",
      ru: "Видеокарта",
    },
    "graphics cards": {
      ka: "ვიდეობარათები",
      en: "Graphics Cards",
      ru: "Видеокарты",
    },
    gpu: { ka: "ვიდეობარათი", en: "GPU", ru: "Видеокарта" },
    monitors: { ka: "მონიტორები", en: "Monitors", ru: "Мониторы" },
    monitor: { ka: "მონიტორი", en: "Monitor", ru: "Монитор" },
    phones: { ka: "ტელეფონები", en: "Phones", ru: "Телефоны" },
    smartphones: { ka: "სმარტფონები", en: "Smartphones", ru: "Смартфоны" },
    audio: { ka: "აუდიო", en: "Audio", ru: "Аудио" },
    headphones: { ka: "ყურსასმენები", en: "Headphones", ru: "Наушники" },
    "headphones & audio": {
      ka: "ყურსასმენები და აუდიო",
      en: "Headphones & Audio",
      ru: "Наушники и аудио",
    },
    "keyboards & mice": {
      ka: "კლავიატურები და მაუსები",
      en: "Keyboards & Mice",
      ru: "Клавиатуры и мыши",
    },
    accessories: { ka: "აქსესუარები", en: "Accessories", ru: "Аксессуары" },
    components: { ka: "კომპონენტები", en: "Components", ru: "Комплектующие" },
    general: { ka: "ზოგადი", en: "General", ru: "Общее" },
    ზოგადი: { ka: "ზოგადი", en: "General", ru: "Общее" },
  };

  const TRANSLATIONS = {
    ka: {
      "title.index": "AlexAsoevi — მთავარი",
      "title.cart": "კალათა | AlexAsoevi",
      "title.login": "შესვლა | AlexAsoevi",
      "title.profile": "პროფილი | AlexAsoevi",
      "title.404": "404 — გვერდი ვერ მოიძებნა | AlexAsoevi",
      "lang.label": "ენა",
      "lang.ka": "ქარ",
      "lang.en": "ENG",
      "lang.ru": "РУС",
      "nav.openMenu": "მენიუს გახსნა",
      "nav.closeMenu": "მენიუს დახურვა",
      "nav.mainAria": "მთავარი ნავიგაცია",
      "nav.footerAria": "ქვედა ნავიგაცია",
      "nav.home": "მთავარი",
      "nav.cart": "კალათა",
      "nav.profile": "პროფილი",
      "nav.login": "შესვლა",
      "footer.copy": "© 2027 ყველა უფლება დაცულია.",
      "index.eyebrow": "კოლექცია",
      "index.title": "ჩვენი პროდუქტები",
      "index.subtitle": "შეარჩიე სასურველი პროდუქტი და დაამატე კალათაში.",
      "filters.aria": "პროდუქტების ძებნა და ფილტრი",
      "filters.searchLabel": "ძებნა",
      "filters.searchPlaceholder": "მაგ: iPhone, ყურსასმენი, ბრენდი...",
      "filters.categoryLabel": "კატეგორია",
      "filters.categoryAll": "ყველა კატეგორია",
      "filters.ratingLabel": "რეიტინგი",
      "filters.ratingAll": "ყველა რეიტინგი",
      "filters.rating45": "4.5 ★ და მეტი",
      "filters.rating40": "4.0 ★ და მეტი",
      "filters.rating35": "3.5 ★ და მეტი",
      "filters.minPrice": "მინ. ფასი (₾)",
      "filters.maxPrice": "მაქს. ფასი (₾)",
      "filters.sortLabel": "სორტირება",
      "filters.sortDefault": "სტანდარტული",
      "filters.sortPriceAsc": "ფასი: ზრდადობით",
      "filters.sortPriceDesc": "ფასი: კლებადობით",
      "filters.sortRatingAsc": "რეიტინგი: ზრდადობით",
      "filters.sortRatingDesc": "რეიტინგი: კლებადობით",
      "filters.reset": "ფილტრების გასუფთავება",
      "filters.found": "ნაპოვნია: {count} პროდუქტი",
      "index.loading": "იტვირთება პროდუქტები...",
      "index.empty": "შერჩეული ფილტრებით პროდუქტები ვერ მოიძებნა.",
      "index.retry": "თავიდან ცდა",
      "index.loadError": "პროდუქტები ვერ ჩაიტვირთა, სცადე თავიდან.",
      "index.connError": "კავშირის შეცდომა. სცადე თავიდან.",
      "index.loadMoreError": "მეტი პროდუქტის ჩატვირთვა ვერ მოხერხდა.",
      "index.prevPage": "წინა გვერდი",
      "index.nextPage": "შემდეგი გვერდი",
      "index.loadMore": "მეტის ჩატვირთვა",
      "index.productsAria": "პროდუქტების სია",
      "index.paginationAria": "გვერდების ნავიგაცია",
      "product.unnamed": "უსახელო პროდუქტი",
      "product.general": "ზოგადი",
      "product.addToCart": "კალათაში",
      "product.addToCartFull": "კალათაში დამატება",
      "product.adding": "ემატება...",
      "product.added": "დაემატა ✓",
      "product.error": "შეცდომა",
      "product.available": "ხელმისაწვდომია",
      "product.inStock": "მარაგშია ({count})",
      "product.outOfStock": "ამოწურულია",
      "modal.close": "ფანჯრის დახურვა",
      "modal.rating": "რეიტინგი",
      "modal.price": "ფასი",
      "modal.category": "კატეგორია",
      "modal.brand": "ბრენდი",
      "modal.status": "მდგომარეობა",
      "modal.id": "პროდუქტის ID",
      "modal.desc": "აღწერა",
      "cart.eyebrow": "შეკვეთა",
      "cart.title": "შენი კალათა",
      "cart.subtitle": "აქ გამოჩნდება კალათაში დამატებული პროდუქტები.",
      "cart.aria": "კალათის შიგთავსი",
      "cart.emptyTitle": "კალათა ცარიელია",
      "cart.emptyText":
        "ჯერ არცერთი პროდუქტი არ დაგიმატებია. გადადი მთავარ გვერდზე და აირჩიე სასურველი ნივთი.",
      "cart.emptyShort": "ჯერ არცერთი პროდუქტი არ დაგიმატებია.",
      "cart.viewProducts": "პროდუქტების ნახვა",
      "cart.loadErrorTitle": "კალათა ვერ ჩაიტვირთა",
      "cart.tryAgain": "სცადე თავიდან.",
      "cart.total": "ჯამი:",
      "cart.checkout": "შეკვეთის გაფორმება",
      "cart.orderDoneTitle": "შეკვეთა მიღებულია!",
      "cart.orderDoneText": "მადლობა შენაძენისთვის.",
      "cart.orderError": "შეკვეთა ვერ გაფორმდა.",
      "cart.actionError": "ოპერაცია ვერ შესრულდა.",
      "cart.authExpired": "ავტორიზაციის ვადა ამოიწურა (401)",
      "login.signInTitle": "შესვლა",
      "login.usernameOrEmail": "მომხმარებელი ან ელფოსტა",
      "login.password": "პაროლი",
      "login.signInBtn": "შესვლა",
      "login.noAccount": "არ გაქვს ანგარიში?",
      "login.signUpBtn": "რეგისტრაცია",
      "login.welcomeBack": "კეთილი<br /><em>დაბრუნება!</em>",
      "login.welcomeBackSub":
        "შედი ანგარიშზე და გააგრძელე შოპინგი იქიდან, სადაც გაჩერდი.",
      "login.registerTitle": "რეგისტრაცია",
      "login.username": "მომხმარებლის სახელი",
      "login.email": "ელფოსტა",
      "login.registerBtn": "რეგისტრაცია",
      "login.hasAccount": "უკვე გაქვს ანგარიში?",
      "login.welcome": "<em>მოგესალმებით!</em>",
      "login.welcomeSub": "შექმენი შენი ანგარიში წამებში.",
      "login.verifyTitle": "ელფოსტის დადასტურება",
      "login.verifyCode": "დადასტურების კოდი",
      "login.verifyBtn": "დადასტურება",
      "login.fillBoth": "შეავსე ორივე ველი.",
      "login.tokenMissing": "accessToken პასუხში ვერ მოიძებნა",
      "login.success": "წარმატებით შეხვედი!",
      "login.fail": "შესვლა ვერ მოხერხდა.",
      "login.regValidation":
        "შეამოწმე username, ელფოსტა და პაროლი (მინ. 6 სიმბოლო).",
      "login.regFail": "რეგისტრაცია ვერ მოხერხდა.",
      "login.regVerifySent":
        "რეგისტრაცია გაიარა! თუ ელფოსტაზე კოდი მოვიდა, ჩაწერე და დაადასტურე.",
      "login.regSuccess": "რეგისტრაცია წარმატებულია! ახლა შედი.",
      "login.enterCode": "ჩაწერე დადასტურების კოდი.",
      "login.verifySuccess": "ელფოსტა დადასტურდა! გადავდივართ შესვლაზე...",
      "login.verifyError": "ვერიფიკაციის შეცდომა: ",
      "login.errorPrefix": "შეცდომა",
      "profile.eyebrow": "ანგარიში",
      "profile.title": "ჩემი პროფილი",
      "profile.subtitle":
        "მონაცემების ნახვა, რედაქტირება, ფოტოს დამატება და პაროლის შეცვლა.",
      "profile.avatarAlt": "პროფილის ფოტო",
      "profile.loading": "იტვირთება...",
      "profile.userFallback": "მომხმარებელი",
      "profile.phoneLabel": "ტელეფონი:",
      "profile.addressLabel": "მისამართი:",
      "profile.ageLabel": "ასაკი:",
      "profile.notSet": "არ არის მითითებული",
      "profile.editBtn": "რედაქტირება",
      "profile.passBtn": "პაროლის შეცვლა",
      "profile.logoutBtn": "გამოსვლა",
      "profile.editTitle": "პროფილის რედაქტირება",
      "profile.firstName": "სახელი",
      "profile.lastName": "გვარი",
      "profile.email": "ელფოსტა",
      "profile.phone": "ტელეფონი",
      "profile.address": "მისამართი",
      "profile.age": "ასაკი",
      "profile.pictureUrl": "ფოტოს URL",
      "profile.picturePlaceholder": "https://...",
      "profile.save": "შენახვა",
      "profile.cancel": "გაუქმება",
      "profile.passTitle": "პაროლის შეცვლა",
      "profile.currentPass": "მიმდინარე პაროლი",
      "profile.newPass": "ახალი პაროლი",
      "profile.confirmPass": "გაიმეორე ახალი პაროლი",
      "profile.updatePass": "პაროლის განახლება",
      "profile.loadError": "პროფილი ვერ ჩაიტვირთა",
      "profile.saved": "ცვლილებები შენახულია!",
      "profile.passMismatch": "ახალი პაროლები არ ემთხვევა.",
      "profile.passUpdated": "პაროლი წარმატებით შეიცვალა!",
      "profile.passError": "პაროლის შეცდომა",
      "profile.offlineSaved":
        "სერვერთან კავშირი ვერ შედგა, ნაჩვენებია შენახული პროფილი.",
      "profile.apiRefusedSaved":
        "API-მ უარი თქვა. ცვლილებები შენახულია და გამოსვლა-შესვლისასაც დარჩება.",
      "404.title": "გვერდი ვერ მოიძებნა",
      "404.desc": "გვერდი, რომელსაც ეძებთ, ვერ მოიძებნა ან მისამართი შეიცვალა.",
      "404.backHome": "მთავარზე დაბრუნება",
    },
    en: {
      "title.index": "AlexAsoevi — Home",
      "title.cart": "Cart | AlexAsoevi",
      "title.login": "Sign In | AlexAsoevi",
      "title.profile": "Profile | AlexAsoevi",
      "title.404": "404 — Page Not Found | AlexAsoevi",
      "lang.label": "Language",
      "lang.ka": "ქარ",
      "lang.en": "ENG",
      "lang.ru": "РУС",
      "nav.openMenu": "Open menu",
      "nav.closeMenu": "Close menu",
      "nav.mainAria": "Main navigation",
      "nav.footerAria": "Footer navigation",
      "nav.home": "Home",
      "nav.cart": "Cart",
      "nav.profile": "Profile",
      "nav.login": "Sign In",
      "footer.copy": "© 2027 All rights reserved.",
      "index.eyebrow": "Collection",
      "index.title": "Our Products",
      "index.subtitle": "Choose your desired product and add it to your cart.",
      "filters.aria": "Product search and filter",
      "filters.searchLabel": "Search",
      "filters.searchPlaceholder": "e.g. iPhone, headphones, brand...",
      "filters.categoryLabel": "Category",
      "filters.categoryAll": "All categories",
      "filters.ratingLabel": "Rating",
      "filters.ratingAll": "All ratings",
      "filters.rating45": "4.5 ★ and above",
      "filters.rating40": "4.0 ★ and above",
      "filters.rating35": "3.5 ★ and above",
      "filters.minPrice": "Min. price (₾)",
      "filters.maxPrice": "Max. price (₾)",
      "filters.sortLabel": "Sort by",
      "filters.sortDefault": "Default",
      "filters.sortPriceAsc": "Price: Low to High",
      "filters.sortPriceDesc": "Price: High to Low",
      "filters.sortRatingAsc": "Rating: Low to High",
      "filters.sortRatingDesc": "Rating: High to Low",
      "filters.reset": "Clear filters",
      "filters.found": "Found: {count} products",
      "index.loading": "Loading products...",
      "index.empty": "No products found with the selected filters.",
      "index.retry": "Try again",
      "index.loadError": "Failed to load products, please try again.",
      "index.connError": "Connection error. Please try again.",
      "index.loadMoreError": "Failed to load more products.",
      "index.prevPage": "Previous page",
      "index.nextPage": "Next page",
      "index.loadMore": "Load more",
      "index.productsAria": "Product list",
      "index.paginationAria": "Pagination",
      "product.unnamed": "Unnamed product",
      "product.general": "General",
      "product.addToCart": "Add to cart",
      "product.addToCartFull": "Add to Cart",
      "product.adding": "Adding...",
      "product.added": "Added ✓",
      "product.error": "Error",
      "product.available": "Available",
      "product.inStock": "In stock ({count})",
      "product.outOfStock": "Out of stock",
      "modal.close": "Close modal",
      "modal.rating": "Rating",
      "modal.price": "Price",
      "modal.category": "Category",
      "modal.brand": "Brand",
      "modal.status": "Status",
      "modal.id": "Product ID",
      "modal.desc": "Description",
      "cart.eyebrow": "Order",
      "cart.title": "Your Cart",
      "cart.subtitle": "Products added to your cart will appear here.",
      "cart.aria": "Cart contents",
      "cart.emptyTitle": "Your cart is empty",
      "cart.emptyText":
        "You haven't added any products yet. Go to the home page and choose an item.",
      "cart.emptyShort": "You haven't added any products yet.",
      "cart.viewProducts": "Browse Products",
      "cart.loadErrorTitle": "Failed to load cart",
      "cart.tryAgain": "Please try again.",
      "cart.total": "Total:",
      "cart.checkout": "Place Order",
      "cart.orderDoneTitle": "Order received!",
      "cart.orderDoneText": "Thank you for your purchase.",
      "cart.orderError": "Could not complete the order.",
      "cart.actionError": "Action failed.",
      "cart.authExpired": "Session expired (401)",
      "login.signInTitle": "Sign In",
      "login.usernameOrEmail": "Username or Email",
      "login.password": "Password",
      "login.signInBtn": "Sign In",
      "login.noAccount": "Don't have an account?",
      "login.signUpBtn": "Sign Up",
      "login.welcomeBack": "Welcome<br /><em>Back!</em>",
      "login.welcomeBackSub": "Sign in to pick up right where you left off.",
      "login.registerTitle": "Register",
      "login.username": "Username",
      "login.email": "Email",
      "login.registerBtn": "Register",
      "login.hasAccount": "Already have an account?",
      "login.welcome": "<em>Welcome!</em>",
      "login.welcomeSub": "Create your account in seconds.",
      "login.verifyTitle": "Verify Email",
      "login.verifyCode": "Verification code",
      "login.verifyBtn": "Verify",
      "login.fillBoth": "Please fill in both fields.",
      "login.tokenMissing": "accessToken not found in response",
      "login.success": "Successfully signed in!",
      "login.fail": "Sign in failed.",
      "login.regValidation":
        "Check username, email, and password (min. 6 characters).",
      "login.regFail": "Registration failed.",
      "login.regVerifySent":
        "Registration complete! If a code arrived by email, enter it to verify.",
      "login.regSuccess": "Registration successful! Now sign in.",
      "login.enterCode": "Enter the verification code.",
      "login.verifySuccess": "Email verified! Redirecting to sign in...",
      "login.verifyError": "Verification error: ",
      "login.errorPrefix": "Error",
      "profile.eyebrow": "Account",
      "profile.title": "My Profile",
      "profile.subtitle":
        "View and edit your details, add a photo, and change your password.",
      "profile.avatarAlt": "Profile photo",
      "profile.loading": "Loading...",
      "profile.userFallback": "User",
      "profile.phoneLabel": "Phone:",
      "profile.addressLabel": "Address:",
      "profile.ageLabel": "Age:",
      "profile.notSet": "Not specified",
      "profile.editBtn": "Edit Profile",
      "profile.passBtn": "Change Password",
      "profile.logoutBtn": "Log Out",
      "profile.editTitle": "Edit Profile",
      "profile.firstName": "First Name",
      "profile.lastName": "Last Name",
      "profile.email": "Email",
      "profile.phone": "Phone",
      "profile.address": "Address",
      "profile.age": "Age",
      "profile.pictureUrl": "Photo URL",
      "profile.picturePlaceholder": "https://...",
      "profile.save": "Save",
      "profile.cancel": "Cancel",
      "profile.passTitle": "Change Password",
      "profile.currentPass": "Current Password",
      "profile.newPass": "New Password",
      "profile.confirmPass": "Confirm New Password",
      "profile.updatePass": "Update Password",
      "profile.loadError": "Could not load profile",
      "profile.saved": "Changes saved!",
      "profile.passMismatch": "New passwords do not match.",
      "profile.passUpdated": "Password changed successfully!",
      "profile.passError": "Password error",
      "profile.offlineSaved":
        "Could not connect to server, showing saved profile.",
      "profile.apiRefusedSaved":
        "API declined the request. Changes are saved locally and will persist.",
      "404.title": "PAGE NOT FOUND",
      "404.desc":
        "The page you are looking for could not be found or its address has changed.",
      "404.backHome": "Back to Home",
    },
    ru: {
      "title.index": "AlexAsoevi — Главная",
      "title.cart": "Корзина | AlexAsoevi",
      "title.login": "Вход | AlexAsoevi",
      "title.profile": "Профиль | AlexAsoevi",
      "title.404": "404 — Страница не найдена | AlexAsoevi",
      "lang.label": "Язык",
      "lang.ka": "ქარ",
      "lang.en": "ENG",
      "lang.ru": "РУС",
      "nav.openMenu": "Открыть меню",
      "nav.closeMenu": "Закрыть меню",
      "nav.mainAria": "Основная навигация",
      "nav.footerAria": "Нижняя навигация",
      "nav.home": "Главная",
      "nav.cart": "Корзина",
      "nav.profile": "Профиль",
      "nav.login": "Вход",
      "footer.copy": "© 2027 Все права защищены.",
      "index.eyebrow": "Коллекция",
      "index.title": "Наши продукты",
      "index.subtitle": "Выберите нужный товар и добавьте его в корзину.",
      "filters.aria": "Поиск и фильтр товаров",
      "filters.searchLabel": "Поиск",
      "filters.searchPlaceholder": "напр.: iPhone, наушники, бренд...",
      "filters.categoryLabel": "Категория",
      "filters.categoryAll": "Все категории",
      "filters.ratingLabel": "Рейтинг",
      "filters.ratingAll": "Все рейтинги",
      "filters.rating45": "4.5 ★ и выше",
      "filters.rating40": "4.0 ★ и выше",
      "filters.rating35": "3.5 ★ и выше",
      "filters.minPrice": "Мин. цена (₾)",
      "filters.maxPrice": "Макс. цена (₾)",
      "filters.sortLabel": "Сортировка",
      "filters.sortDefault": "По умолчанию",
      "filters.sortPriceAsc": "Цена: по возрастанию",
      "filters.sortPriceDesc": "Цена: по убыванию",
      "filters.sortRatingAsc": "Рейтинг: по возрастанию",
      "filters.sortRatingDesc": "Рейтинг: по убыванию",
      "filters.reset": "Сбросить фильтры",
      "filters.found": "Найдено: {count} товаров",
      "index.loading": "Загрузка товаров...",
      "index.empty": "По выбранным фильтрам товары не найдены.",
      "index.retry": "Попробовать снова",
      "index.loadError": "Не удалось загрузить товары, попробуйте снова.",
      "index.connError": "Ошибка соединения. Попробуйте снова.",
      "index.loadMoreError": "Не удалось загрузить больше товаров.",
      "index.prevPage": "Предыдущая страница",
      "index.nextPage": "Следующая страница",
      "index.loadMore": "Загрузить ещё",
      "index.productsAria": "Список товаров",
      "index.paginationAria": "Навигация по страницам",
      "product.unnamed": "Товар без названия",
      "product.general": "Общее",
      "product.addToCart": "В корзину",
      "product.addToCartFull": "Добавить в корзину",
      "product.adding": "Добавление...",
      "product.added": "Добавлено ✓",
      "product.error": "Ошибка",
      "product.available": "В наличии",
      "product.inStock": "В наличии ({count})",
      "product.outOfStock": "Нет в наличии",
      "modal.close": "Закрыть окно",
      "modal.rating": "Рейтинг",
      "modal.price": "Цена",
      "modal.category": "Категория",
      "modal.brand": "Бренд",
      "modal.status": "Статус",
      "modal.id": "ID товара",
      "modal.desc": "Описание",
      "cart.eyebrow": "Заказ",
      "cart.title": "Ваша корзина",
      "cart.subtitle": "Здесь появятся товары, добавленные в корзину.",
      "cart.aria": "Содержимое корзины",
      "cart.emptyTitle": "Корзина пуста",
      "cart.emptyText":
        "Вы ещё не добавили ни одного товара. Перейдите на главную страницу и выберите товар.",
      "cart.emptyShort": "Вы ещё не добавили ни одного товара.",
      "cart.viewProducts": "Смотреть товары",
      "cart.loadErrorTitle": "Не удалось загрузить корзину",
      "cart.tryAgain": "Попробуйте снова.",
      "cart.total": "Итого:",
      "cart.checkout": "Оформить заказ",
      "cart.orderDoneTitle": "Заказ принят!",
      "cart.orderDoneText": "Спасибо за покупку.",
      "cart.orderError": "Не удалось оформить заказ.",
      "cart.actionError": "Операция не выполнена.",
      "cart.authExpired": "Срок авторизации истёк (401)",
      "login.signInTitle": "Вход",
      "login.usernameOrEmail": "Имя пользователя или Email",
      "login.password": "Пароль",
      "login.signInBtn": "Войти",
      "login.noAccount": "Нет аккаунта?",
      "login.signUpBtn": "Регистрация",
      "login.welcomeBack": "С<br /><em>возвращением!</em>",
      "login.welcomeBackSub":
        "Войдите, чтобы продолжить с того места, где остановились.",
      "login.registerTitle": "Регистрация",
      "login.username": "Имя пользователя",
      "login.email": "Эл. почта",
      "login.registerBtn": "Зарегистрироваться",
      "login.hasAccount": "Уже есть аккаунт?",
      "login.welcome": "<em>Добро пожаловать!</em>",
      "login.welcomeSub": "Создайте свой аккаунт за секунды.",
      "login.verifyTitle": "Подтверждение почты",
      "login.verifyCode": "Код подтверждения",
      "login.verifyBtn": "Подтвердить",
      "login.fillBoth": "Заполните оба поля.",
      "login.tokenMissing": "accessToken не найден в ответе",
      "login.success": "Вы успешно вошли!",
      "login.fail": "Не удалось войти.",
      "login.regValidation":
        "Проверьте имя, эл. почту и пароль (мин. 6 символов).",
      "login.regFail": "Регистрация не удалась.",
      "login.regVerifySent":
        "Регистрация прошла! Если на почту пришёл код, введите его для подтверждения.",
      "login.regSuccess": "Регистрация успешна! Теперь войдите.",
      "login.enterCode": "Введите код подтверждения.",
      "login.verifySuccess": "Почта подтверждена! Переходим ко входу...",
      "login.verifyError": "Ошибка верификации: ",
      "login.errorPrefix": "Ошибка",
      "profile.eyebrow": "Аккаунт",
      "profile.title": "Мой профиль",
      "profile.subtitle":
        "Просмотр и редактирование данных, добавление фото и смена пароля.",
      "profile.avatarAlt": "Фото профиля",
      "profile.loading": "Загрузка...",
      "profile.userFallback": "Пользователь",
      "profile.phoneLabel": "Телефон:",
      "profile.addressLabel": "Адрес:",
      "profile.ageLabel": "Возраст:",
      "profile.notSet": "Не указано",
      "profile.editBtn": "Редактировать",
      "profile.passBtn": "Сменить пароль",
      "profile.logoutBtn": "Выйти",
      "profile.editTitle": "Редактирование профиля",
      "profile.firstName": "Имя",
      "profile.lastName": "Фамилия",
      "profile.email": "Эл. почта",
      "profile.phone": "Телефон",
      "profile.address": "Адрес",
      "profile.age": "Возраст",
      "profile.pictureUrl": "URL фото",
      "profile.picturePlaceholder": "https://...",
      "profile.save": "Сохранить",
      "profile.cancel": "Отмена",
      "profile.passTitle": "Смена пароля",
      "profile.currentPass": "Текущий пароль",
      "profile.newPass": "Новый пароль",
      "profile.confirmPass": "Повторите новый пароль",
      "profile.updatePass": "Обновить пароль",
      "profile.loadError": "Не удалось загрузить профиль",
      "profile.saved": "Изменения сохранены!",
      "profile.passMismatch": "Новые пароли не совпадают.",
      "profile.passUpdated": "Пароль успешно изменён!",
      "profile.passError": "Ошибка пароля",
      "profile.offlineSaved":
        "Нет связи с сервером, показан сохранённый профиль.",
      "profile.apiRefusedSaved":
        "API отклонил запрос. Изменения сохранены локально.",
      "404.title": "СТРАНИЦА НЕ НАЙДЕНА",
      "404.desc":
        "Страница, которую вы ищете, не найдена или её адрес изменился.",
      "404.backHome": "На главную",
    },
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch {}
    return DEFAULT_LANG;
  }

  function t(key, vars = {}) {
    const lang = getLang();
    let str =
      TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS[DEFAULT_LANG]?.[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  function translateCategory(value, lang = getLang()) {
    if (!value) return "";
    const raw = String(value).trim();
    const key = raw.toLowerCase();
    const entry = CATEGORY_TRANSLATIONS[key] || CATEGORY_TRANSLATIONS[raw];
    if (!entry) return raw;
    return entry[lang] || entry[DEFAULT_LANG] || raw;
  }

  function getCurrentPageKey() {
    const file = (
      window.location.pathname.split("/").pop() || "index.html"
    ).toLowerCase();
    if (file.includes("cart")) return "cart";
    if (file.includes("login")) return "login";
    if (file.includes("profile")) return "profile";
    if (file.includes("404")) return "404";
    return "index";
  }

  function setText(selector, key) {
    const el = document.querySelector(selector);
    if (el) el.textContent = t(key);
  }

  function setHTML(selector, key) {
    const el = document.querySelector(selector);
    if (el) el.innerHTML = t(key);
  }

  function setAttr(selector, attr, key) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, t(key));
  }

  function injectSwitcherStyles() {
    if (document.getElementById("lang-switcher-styles")) return;
    const style = document.createElement("style");
    style.id = "lang-switcher-styles";
    style.textContent = `
      .lang-switcher {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.25rem;
        border-radius: 999px;
        background: #064e3b38;
        border: 1px solid #d4af3773;
        backdrop-filter: blur(8px);
      }
      .lang-btn {
        appearance: none;
        border: 0;
        background: transparent;
        color: inherit;
        font: 600 0.78rem/1 inherit;
        padding: 0.42rem 0.72rem;
        border-radius: 999px;
        cursor: pointer;
        opacity: 0.78;
        transition: all 0.2s ease;
        letter-spacing: 0.03em;
      }
      .lang-btn:hover {
        opacity: 1;
        background: #d4af3729;
      }
      .lang-btn.active {
        opacity: 1;
        color: #161209;
        background: linear-gradient(135deg, #fbf0ce 0%, #e1bd5c 55%, #b98e2c 100%);
        box-shadow: 0 2px 10px #d4af3559;
      }
      .header-lang-wrap {
        display: inline-flex;
        align-items: center;
        margin-left: auto;
        margin-right: 0.5rem;
        color: #fbf0ce;
      }
      .nav-lang-wrap {
        margin-top: auto;
        padding-top: 1.1rem;
        border-top: 1px solid #f6e6b447;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 0.65rem;
        width: 100%;
        color: #f8f7f4;
      }
      .nav-lang-wrap .lang-switcher {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        width: 100%;
        padding: 0.3rem;
        gap: 0.3rem;
        background: #022c228c;
        border-color: #f6e6b473;
      }
      .nav-lang-wrap .lang-btn {
        width: 100%;
        text-align: center;
        padding: 0.55rem 0.4rem;
        color: #fbf0ce;
      }
      .nav-lang-label {
        font-size: 0.75rem;
        opacity: 0.85;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .home-lang-wrap {
        display: flex;
        justify-content: center;
        margin-top: 1rem;
      }
      .error-lang-wrap {
        display: flex;
        justify-content: center;
        margin-top: 1.25rem;
      }
      @media (max-width: 720px) {
        .header-lang-wrap,
        .home-lang-wrap,
        .lang-switcher--header {
          display: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createSwitcherElement(extraClass = "") {
    const wrap = document.createElement("div");
    wrap.className = `lang-switcher ${extraClass}`.trim();
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", t("lang.label"));

    SUPPORTED_LANGS.forEach((code) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-btn";
      btn.dataset.lang = code;
      btn.textContent = t(`lang.${code}`);
      if (code === getLang()) {
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.setAttribute("aria-pressed", "false");
      }
      btn.addEventListener("click", () => setLang(code));
      wrap.appendChild(btn);
    });

    return wrap;
  }

  function mountSwitchers() {
    injectSwitcherStyles();

    const navEl = document.querySelector(".nav");
    if (navEl && !navEl.querySelector(".nav-lang-wrap")) {
      const navWrap = document.createElement("div");
      navWrap.className = "nav-lang-wrap";

      const label = document.createElement("span");
      label.className = "nav-lang-label";
      label.dataset.i18n = "lang.label";
      label.textContent = t("lang.label");

      navWrap.appendChild(label);
      navWrap.appendChild(createSwitcherElement("nav-lang-switcher"));
      navEl.appendChild(navWrap);
    }

    const headerInner = document.querySelector(".header-inner");
    const burgerEl = headerInner?.querySelector(".burger");
    if (
      headerInner &&
      burgerEl &&
      !headerInner.querySelector(".header-lang-wrap")
    ) {
      const headerWrap = document.createElement("div");
      headerWrap.className = "header-lang-wrap";
      headerWrap.appendChild(createSwitcherElement("lang-switcher--header"));
      headerInner.insertBefore(headerWrap, burgerEl);
    }

    const pageKey = getCurrentPageKey();
    if (pageKey === "404") {
      const errorFooter = document.querySelector(".error-footer");
      if (errorFooter && !document.querySelector(".error-lang-wrap")) {
        const errWrap = document.createElement("div");
        errWrap.className = "error-lang-wrap";
        errWrap.appendChild(createSwitcherElement("error-lang-switcher"));
        errorFooter.after(errWrap);
      }
    }
  }

  function updateSwitcherStates() {
    const current = getLang();
    document.querySelectorAll(".lang-switcher").forEach((sw) => {
      sw.setAttribute("aria-label", t("lang.label"));
      sw.querySelectorAll(".lang-btn").forEach((btn) => {
        const active = btn.dataset.lang === current;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.textContent = t(`lang.${btn.dataset.lang}`);
      });
    });
    document.querySelectorAll('[data-i18n="lang.label"]').forEach((el) => {
      el.textContent = t("lang.label");
    });
  }

  function translateCategoriesInDom() {
    const select = document.getElementById("categoryFilter");
    if (select) {
      Array.from(select.options).forEach((opt) => {
        if (opt.value === "all") {
          opt.textContent = t("filters.categoryAll");
          return;
        }
        if (!opt.dataset.rawCategory) opt.dataset.rawCategory = opt.value;
        opt.textContent = translateCategory(opt.dataset.rawCategory);
      });
    }

    document.querySelectorAll(".card-badge, .modal-badge").forEach((badge) => {
      if (!badge.dataset.rawCategory) {
        badge.dataset.rawCategory = badge.textContent.trim();
      }
      badge.textContent = translateCategory(badge.dataset.rawCategory);
    });
  }

  function translateActionButtonsInDom() {
    document.querySelectorAll(".card-btn").forEach((btn) => {
      const state = btn.dataset.cartState;
      if (state === "adding") btn.textContent = t("product.adding");
      else if (state === "added") btn.textContent = t("product.added");
      else if (state === "error") btn.textContent = t("product.error");
      else if (!btn.disabled) btn.textContent = t("product.addToCart");
    });

    document.querySelectorAll(".modal-actions .btn").forEach((btn) => {
      const state = btn.dataset.cartState;
      if (state === "adding") btn.textContent = t("product.adding");
      else if (state === "added") btn.textContent = t("product.added");
      else if (state === "error") btn.textContent = t("product.error");
      else if (!btn.disabled) btn.textContent = t("product.addToCartFull");
    });
  }

  function translateDynamicMessagesInDom() {
    document.querySelectorAll("[data-i18n-key]").forEach((el) => {
      const key = el.dataset.i18nKey;
      const isError = el.dataset.i18nError === "1";
      const prefix = isError ? `${t("login.errorPrefix")}: ` : "";
      el.textContent = `${prefix}${t(key)}`;
    });
  }

  function translateProfileMetaRows() {
    const ROWS = [
      {
        labelKey: "profile.phoneLabel",
        prefixes: ["ტელეფონი", "phone", "телефон"],
      },
      {
        labelKey: "profile.addressLabel",
        prefixes: ["მისამართი", "address", "адрес"],
      },
      {
        labelKey: "profile.ageLabel",
        prefixes: ["ასაკი", "age", "возраст"],
      },
    ];

    const UNSET = new Set([
      "",
      "—",
      "-",
      "არ არის მითითებული",
      "not specified",
      "не указано",
    ]);

    const candidates = document.querySelectorAll(
      "#profilePhone, #profileAddress, #profileAge, .profile-card p, .profile-meta p, .profile-info p, .profile-section p, main p",
    );

    candidates.forEach((el) => {
      const raw = String(el.textContent || "").trim();
      if (!raw.includes(":")) return;

      const colonIdx = raw.indexOf(":");
      const left = raw.slice(0, colonIdx).trim().toLowerCase();
      const matched = ROWS.find((r) =>
        r.prefixes.some((p) => left.startsWith(p)),
      );
      if (!matched) return;

      const right = raw.slice(colonIdx + 1).trim();
      if (UNSET.has(right.toLowerCase())) {
        el.dataset.metaOrigValue = "";
      } else if (el.dataset.metaOrigValue === undefined) {
        el.dataset.metaOrigValue = right;
      }

      const label = t(matched.labelKey).replace(/:+$/, "");
      const value = el.dataset.metaOrigValue || t("profile.notSet");
      el.textContent = `${label}: ${value}`;
    });
  }

  function translateProfileForms() {
    const EXACT_OR_PARTIAL_MAP = [
      {
        key: "profile.firstName",
        match: ["სახელი", "first name", "firstname", "имя"],
      },
      {
        key: "profile.lastName",
        match: ["გვარი", "last name", "lastname", "фамилия"],
      },
      {
        key: "profile.email",
        match: ["ელფოსტა", "email", "эл. почта", "e-mail"],
      },
      { key: "profile.phone", match: ["ტელეფონი", "phone", "телефон"] },
      { key: "profile.address", match: ["მისამართი", "address", "адрес"] },
      { key: "profile.age", match: ["ასაკი", "age", "возраст"] },
      {
        key: "profile.pictureUrl",
        match: [
          "ფოტოს url",
          "photo url",
          "avatar url",
          "url фото",
          "სურათის url",
        ],
      },
      {
        key: "profile.currentPass",
        match: [
          "მიმდინარე პაროლი",
          "current password",
          "текущий пароль",
          "ძველი პაროლი",
        ],
      },
      {
        key: "profile.confirmPass",
        match: [
          "გაიმეორე ახალი პაროლი",
          "confirm new password",
          "repeat new password",
          "повторите новый пароль",
        ],
      },
      {
        key: "profile.newPass",
        match: ["ახალი პაროლი", "new password", "новый пароль"],
      },
    ];

    function findProfileKey(raw) {
      const clean = String(raw || "")
        .replace(/[*:#]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (!clean) return null;

      for (const item of EXACT_OR_PARTIAL_MAP) {
        if (item.match.some((m) => clean === m || clean.includes(m))) {
          return item.key;
        }
      }
      return null;
    }

    const roots = document.querySelectorAll(
      "#editProfileForm, #changePasswordForm, .profile-card, .profile-section, #profileSection, main",
    );
    const scope = roots.length ? roots : [document.body];

    scope.forEach((root) => {
      root
        .querySelectorAll("label, .field-label, .form-label")
        .forEach((el) => {
          if (el.querySelector("input, textarea, select")) {
            const textNode = Array.from(el.childNodes).find(
              (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
            );
            if (textNode) {
              if (!textNode._orig) textNode._orig = textNode.textContent;
              const key = findProfileKey(textNode._orig);
              if (key) textNode.textContent = ` ${t(key)} `;
            }
            return;
          }
          if (!el.dataset.origText) el.dataset.origText = el.textContent;
          const key = findProfileKey(el.dataset.origText);
          if (key) el.textContent = t(key);
        });

      root.querySelectorAll("input, textarea").forEach((input) => {
        const ph = input.getAttribute("placeholder");
        if (ph) {
          if (!input.dataset.origPh) input.dataset.origPh = ph;
          const key = findProfileKey(input.dataset.origPh);
          if (key) {
            input.setAttribute(
              "placeholder",
              key === "profile.pictureUrl"
                ? t("profile.picturePlaceholder")
                : t(key),
            );
          }
        }
      });
    });

    translateProfileMetaRows();
  }

  function observeProfileMutations() {
    if (getCurrentPageKey() !== "profile" || !document.body) return;
    if (window.__profileLangObserverAttached) return;
    window.__profileLangObserverAttached = true;

    let timer = null;
    const observer = new MutationObserver(() => {
      if (isApplyingTranslations) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        runWithObserverGuard(() => {
          translateProfileForms();
          translateDynamicMessagesInDom();
        });
      }, 40);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["hidden", "class", "style"],
    });
  }

  function runWithObserverGuard(fn) {
    isApplyingTranslations = true;
    try {
      fn();
    } finally {
      setTimeout(() => {
        isApplyingTranslations = false;
      }, 0);
    }
  }

  function applyCommonTranslations() {
    document.documentElement.lang = getLang();
    setAttr(".burger", "aria-label", "nav.openMenu");
    setAttr(".nav-close", "aria-label", "nav.closeMenu");
    setAttr(".nav", "aria-label", "nav.mainAria");
    setAttr(".footer-nav", "aria-label", "nav.footerAria");

    document
      .querySelectorAll(
        '.nav a[href*="index.html"], .footer-nav a[href*="index.html"], .error-footer a[href*="index.html"]',
      )
      .forEach((a) => (a.textContent = t("nav.home")));
    document
      .querySelectorAll(
        '.nav a[href*="cart.html"], .footer-nav a[href*="cart.html"], .error-footer a[href*="cart.html"]',
      )
      .forEach((a) => (a.textContent = t("nav.cart")));
    document
      .querySelectorAll(
        '.nav a[href*="profile.html"], .footer-nav a[href*="profile.html"]',
      )
      .forEach((a) => (a.textContent = t("nav.profile")));
    document
      .querySelectorAll(
        '.nav a[href*="login.html"], .footer-nav a[href*="login.html"], .error-footer a[href*="login.html"]',
      )
      .forEach((a) => (a.textContent = t("nav.login")));

    setText(".footer-copy", "footer.copy");
  }

  function applyPageTranslations() {
    const pageKey = getCurrentPageKey();
    document.title = t(`title.${pageKey}`);

    if (pageKey === "index") {
      setText(".page-head .eyebrow", "index.eyebrow");
      setText(".page-head .page-title", "index.title");
      setText(".page-head .page-subtitle", "index.subtitle");
      setAttr(".filters-bar", "aria-label", "filters.aria");
      setText('label[for="searchInput"]', "filters.searchLabel");
      setAttr("#searchInput", "placeholder", "filters.searchPlaceholder");
      setText('label[for="categoryFilter"]', "filters.categoryLabel");
      setText('#categoryFilter option[value="all"]', "filters.categoryAll");
      setText('label[for="ratingFilter"]', "filters.ratingLabel");
      setText('#ratingFilter option[value="0"]', "filters.ratingAll");
      setText('#ratingFilter option[value="4.5"]', "filters.rating45");
      setText('#ratingFilter option[value="4"]', "filters.rating40");
      setText('#ratingFilter option[value="3.5"]', "filters.rating35");
      setText('label[for="minPriceFilter"]', "filters.minPrice");
      setText('label[for="maxPriceFilter"]', "filters.maxPrice");
      setText('label[for="sortFilter"]', "filters.sortLabel");
      setText('#sortFilter option[value="default"]', "filters.sortDefault");
      setText('#sortFilter option[value="price-asc"]', "filters.sortPriceAsc");
      setText(
        '#sortFilter option[value="price-desc"]',
        "filters.sortPriceDesc",
      );
      setText(
        '#sortFilter option[value="rating-asc"]',
        "filters.sortRatingAsc",
      );
      setText(
        '#sortFilter option[value="rating-desc"]',
        "filters.sortRatingDesc",
      );
      setText("#resetFiltersBtn", "filters.reset");
      setText("#loader", "index.loading");
      setAttr("#products", "aria-label", "index.productsAria");
      setAttr("#paginationBar", "aria-label", "index.paginationAria");
      setAttr("#prevPageBtn", "aria-label", "index.prevPage");
      setAttr("#nextPageBtn", "aria-label", "index.nextPage");
      setText("#loadMoreBtn", "index.loadMore");
      setAttr("#modalClose", "aria-label", "modal.close");

      translateCategoriesInDom();
      translateActionButtonsInDom();

      const resultsEl = document.getElementById("resultsCount");
      if (resultsEl && resultsEl.textContent) {
        const match = resultsEl.textContent.match(/\d+/);
        if (match)
          resultsEl.textContent = t("filters.found", { count: match[0] });
      }
    } else if (pageKey === "cart") {
      setText(".page-head .eyebrow", "cart.eyebrow");
      setText(".page-head .page-title", "cart.title");
      setText(".page-head .page-subtitle", "cart.subtitle");
      setAttr("#cartItems", "aria-label", "cart.aria");
      setText(".empty-panel h2", "cart.emptyTitle");
      setText(".empty-panel p", "cart.emptyText");
      setText(".empty-panel .btn", "cart.viewProducts");
      setText("#checkoutBtn", "cart.checkout");

      const totalEl = document.querySelector(".cart-total");
      const strong = totalEl?.querySelector("strong");
      if (totalEl && strong) {
        totalEl.innerHTML = `${t("cart.total")} <strong>${strong.textContent}</strong>`;
      }
    } else if (pageKey === "login") {
      setText(".form-box.login .form-title", "login.signInTitle");
      setText('label[for="loginUsername"]', "login.usernameOrEmail");
      setText('label[for="loginPassword"]', "login.password");
      setText("#loginForm .btn-submit", "login.signInBtn");
      const loginSwitchRow = document.querySelector("#loginForm .switch-row");
      const toReg = loginSwitchRow?.querySelector("#toRegister");
      if (loginSwitchRow && toReg) {
        loginSwitchRow.firstChild.textContent = `${t("login.noAccount")} `;
        toReg.textContent = t("login.signUpBtn");
      }
      setHTML(".info-content.login .gold-heading", "login.welcomeBack");
      setText(".info-content.login .info-copy", "login.welcomeBackSub");
      setText(".form-box.register .form-title", "login.registerTitle");
      setText('label[for="regUsername"]', "login.username");
      setText('label[for="regEmail"]', "login.email");
      setText("#registerForm .btn-submit", "login.registerBtn");
      const regSwitchRow = document.querySelector("#registerForm .switch-row");
      const toLog = regSwitchRow?.querySelector("#toLogin");
      if (regSwitchRow && toLog) {
        regSwitchRow.firstChild.textContent = `${t("login.hasAccount")} `;
        toLog.textContent = t("login.signInBtn");
      }
      setHTML(".info-content.register .gold-heading", "login.welcome");
      setText(".info-content.register .info-copy", "login.welcomeSub");
      setText("#verifyBox .form-title", "login.verifyTitle");
      setText('label[for="verifyCode"]', "login.verifyCode");
      setText("#verifyForm .btn-submit", "login.verifyBtn");
    } else if (pageKey === "profile") {
      setText(".page-head .eyebrow", "profile.eyebrow");
      setText(".page-head .page-title", "profile.title");
      setText(".page-head .page-subtitle", "profile.subtitle");
      setAttr("#profileAvatar", "alt", "profile.avatarAlt");
      setText("#editProfileBtn", "profile.editBtn");
      setText("#togglePassBtn", "profile.passBtn");
      setText("#logoutProfileBtn", "profile.logoutBtn");
      setText("#editProfileForm h2", "profile.editTitle");
      setText('#editProfileForm button[type="submit"]', "profile.save");
      setText("#cancelEditBtn", "profile.cancel");
      setText("#changePasswordForm h2", "profile.passTitle");
      setText(
        '#changePasswordForm button[type="submit"]',
        "profile.updatePass",
      );
      setText("#cancelPassBtn", "profile.cancel");
      translateProfileForms();
      observeProfileMutations();
    } else if (pageKey === "404") {
      setAttr(".brand-logo", "aria-label", "nav.home");
      setText(".error-title", "404.title");
      setText(".error-description", "404.desc");
      setText(".gold-btn span", "404.backHome");
    }

    translateDynamicMessagesInDom();
  }

  function applyLanguage() {
    runWithObserverGuard(() => {
      applyCommonTranslations();
      applyPageTranslations();
      updateSwitcherStates();
    });
  }

  function setLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    applyLanguage();
    window.dispatchEvent(
      new CustomEvent("languageChanged", { detail: { lang } }),
    );
  }

  function init() {
    mountSwitchers();
    applyLanguage();
  }

  window.LANG = {
    get: getLang,
    set: setLang,
    t,
    translateCategory,
    apply: applyLanguage,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
