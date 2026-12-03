// تنظیمات اولیه و انتخاب عناصر HTML


const API_URL = "http://localhost:3000/books";


// انتخاب عناصر صفحه

const booksContainer = document.getElementById("books-container");

const searchInput = document.getElementById("search-input");
const clearSearchButton = document.getElementById("clear-search");

const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");

const resetFiltersButton = document.getElementById("reset-filters");

const loadingMessage = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");
const retryButton = document.getElementById("retry-button");

const emptyMessage = document.getElementById("empty-message");

const resultsCount = document.getElementById("results-count");

const cartContainer = document.getElementById("cart-items");

const cartCount = document.getElementById("cart-count");
const totalCount = document.getElementById("total-count");
const totalPrice = document.getElementById("total-price");

const clearCartButton = document.getElementById("clear-cart");

const toast = document.getElementById("toast");


// متغیرهای اصلی برنامه

let books = [];

let cart = [];

let searchTimer;

let toastTimer;

// تبدیل اعداد به فرمت فارسی

const toPersianNumber = (number) => {
    return Number(number).toLocaleString("fa-IR");
};


// نمایش قیمت

const formatPrice = (price) => {
    return `${toPersianNumber(price)} تومان`;
};


// یکسان سازی متن برای جستجوی فارسی و انگلیسی

const normalizeText = (text) => {

    return String(text)
        .toLowerCase()
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .trim();

};


// نمایش پیام کوتاه

const showToast = (message) => {

    clearTimeout(toastTimer);

    toast.textContent = message;

    toast.classList.add("show");

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

};


// دریافت کتاب ها از سرور

const fetchBooks = async () => {

    loadingMessage.classList.remove("hidden");

    errorMessage.classList.add("hidden");

    emptyMessage.classList.add("hidden");

    booksContainer.innerHTML = "";

    try {

        const response = await fetch(API_URL);

        // بررسی موفق بودن درخواست

        if (!response.ok) {
            throw new Error("خطا در دریافت اطلاعات");
        }

        const data = await response.json();

        // بررسی ساختار اطلاعات دریافتی

        const receivedBooks = Array.isArray(data)
            ? data
            : data.books;

        if (!Array.isArray(receivedBooks)) {
            throw new Error("ساختار اطلاعات نامعتبر است");
        }

        // آماده سازی اطلاعات کتاب ها

        books = receivedBooks
            .filter(book => book.id !== undefined && book.id !== null)
            .map(book => ({

                id: book.id,

                name: book.name || book.title || "بدون نام",

                price: Number(book.price),

                category: book.category || "سایر",

                image: book.image || "",

                description: book.description || "توضیحی ثبت نشده است"

            }))
            .filter(book =>
                Number.isFinite(book.price) && book.price >= 0
            );

        loadingMessage.classList.add("hidden");

        // ساخت گزینه های دسته بندی

        createCategoryOptions();

        // نمایش کتاب ها

        renderBooks();

    } catch (error) {

        console.error("API Error:", error);

        loadingMessage.classList.add("hidden");

        errorMessage.classList.remove("hidden");

    }

};



const createCategoryOptions = () => {

    // دریافت دسته بندی های بدون تکرار

    const categories = [
        ...new Set(books.map(book => book.category))
    ];

    categoryFilter.innerHTML = `
        <option value="all">همه دسته‌ها</option>
    `;

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        categoryFilter.appendChild(option);

    });

};


const getFilteredBooks = () => {

    const searchText = normalizeText(searchInput.value);

    const selectedCategory = categoryFilter.value;

    const selectedSort = sortFilter.value;


    // فیلتر بر اساس نام کتاب

    let filteredBooks = books.filter(book => {

        const bookName = normalizeText(book.name);

        return bookName.includes(searchText);

    });


    // فیلتر بر اساس دسته بندی

    if (selectedCategory !== "all") {

        filteredBooks = filteredBooks.filter(book => {

            return book.category === selectedCategory;

        });

    }


    if (selectedSort === "low") {

        filteredBooks = [...filteredBooks].sort(
            (a, b) => a.price - b.price
        );

    } else if (selectedSort === "high") {

        filteredBooks = [...filteredBooks].sort(
            (a, b) => b.price - a.price
        );

    } else if (selectedSort === "name") {

        filteredBooks = [...filteredBooks].sort(
            (a, b) => a.name.localeCompare(b.name, "fa")
        );

    }

    return filteredBooks;

};



const renderBooks = () => {

    const filteredBooks = getFilteredBooks();

    booksContainer.innerHTML = "";


    // نمایش تعداد نتایج

    resultsCount.textContent =
        `تعداد کتاب های پیدا شده: ${toPersianNumber(filteredBooks.length)}`;


    // بررسی خالی بودن نتایج

    if (filteredBooks.length === 0) {

        emptyMessage.classList.remove("hidden");

        return;

    }

    emptyMessage.classList.add("hidden");


    // ساخت کارت کتاب ها

    filteredBooks.forEach(book => {

        const card = document.createElement("article");

        card.className = "book-card";

        const image = document.createElement("img");

        image.src = book.image || "https://placehold.co/300x210?text=Book";

        image.alt = book.name;

        image.loading = "lazy";

        image.onerror = () => {

            image.onerror = null;

            image.src = "https://placehold.co/300x210?text=Book";

        };


        const info = document.createElement("div");

        info.className = "book-info";

        const title = document.createElement("h3");

        title.textContent = book.name;

        const category = document.createElement("p");

        category.textContent = `دسته بندی: ${book.category}`;

        const description = document.createElement("p");

        description.textContent = book.description;

        const price = document.createElement("p");

        price.className = "book-price";

        price.textContent = formatPrice(book.price);


        const addButton = document.createElement("button");

        addButton.className = "add-button";

        addButton.textContent = "افزودن به سبد خرید";

        addButton.addEventListener("click", () => {

            addToCart(book.id);

        });


        info.append(
            title,
            category,
            description,
            price,
            addButton
        );

        card.append(image, info);

        booksContainer.appendChild(card);

    });

};



// دریافت اطلاعات سبد خرید از حافظه مرورگر

const loadCart = () => {

    try {

        const savedCart = localStorage.getItem("bookCart");

        if (!savedCart) {
            return [];
        }

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) {
            return [];
        }

        // بررسی معتبر بودن اطلاعات ذخیره شده

        return parsedCart.filter(item => {

            return item &&
                item.id !== undefined &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0;

        });

    } catch (error) {

        console.error("LocalStorage Error:", error);

        localStorage.removeItem("bookCart");

        return [];

    }

};


// ذخیره سبد خرید

const saveCart = () => {

    try {

        localStorage.setItem("bookCart", JSON.stringify(cart));

    } catch (error) {

        console.error("Save Cart Error:", error);

        showToast("ذخیره سبد خرید با مشکل مواجه شد.");

    }

};


const addToCart = (bookId) => {

    const book = books.find(item => item.id === bookId);

    if (!book) {

        showToast("کتاب مورد نظر پیدا نشد.");

        return;

    }


    // بررسی وجود کتاب در سبد خرید

    const existingItem = cart.find(item => item.id === bookId);

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({

            id: bookId,

            quantity: 1

        });

    }


    // ذخیره و نمایش مجدد سبد خرید

    saveCart();

    renderCart();

    showToast("کتاب به سبد خرید اضافه شد.");

};



const changeQuantity = (bookId, change) => {

    const item = cart.find(item => item.id === bookId);

    if (!item) {
        return;
    }

    item.quantity += change;


    // اگر تعداد به صفر برسد کتاب حذف می شود

    if (item.quantity <= 0) {

        cart = cart.filter(item => item.id !== bookId);

        showToast("کتاب از سبد خرید حذف شد.");

    } else {

        showToast("تعداد کتاب تغییر کرد.");

    }


    saveCart();

    renderCart();

};


const removeFromCart = (bookId) => {

    cart = cart.filter(item => item.id !== bookId);

    saveCart();

    renderCart();

    showToast("کتاب از سبد خرید حذف شد.");

};



const renderCart = () => {

    cartContainer.innerHTML = "";


    // محاسبه تعداد کل کتاب ها با reduce

    const count = cart.reduce((sum, item) => {

        return sum + item.quantity;

    }, 0);


    // محاسبه مبلغ کل

    const total = cart.reduce((sum, item) => {

        const book = books.find(book => book.id === item.id);

        if (!book) {
            return sum;
        }

        return sum + (book.price * item.quantity);

    }, 0);


    // به روز رسانی اطلاعات بالای صفحه

    cartCount.textContent = toPersianNumber(count);

    totalCount.textContent = toPersianNumber(count);

    totalPrice.textContent = formatPrice(total);


    // بررسی خالی بودن سبد خرید

    if (cart.length === 0) {

        cartContainer.innerHTML = `
            <p class="empty-cart">
                سبد خرید شما خالی است.
            </p>
        `;

        return;

    }


    // نمایش اقلام سبد خرید

    cart.forEach(item => {

        const book = books.find(book => book.id === item.id);

        if (!book) {
            return;
        }

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        const information = document.createElement("div");

        const title = document.createElement("h3");

        title.textContent = book.name;

        const price = document.createElement("p");

        price.textContent = `قیمت: ${formatPrice(book.price)}`;

        const subtotal = document.createElement("p");

        subtotal.textContent =
            `مجموع: ${formatPrice(book.price * item.quantity)}`;

        information.append(title, price, subtotal);


        // دکمه های تغییر تعداد

        const controls = document.createElement("div");

        controls.className = "quantity-controls";


        const decreaseButton = document.createElement("button");

        decreaseButton.textContent = "-";

        decreaseButton.setAttribute("aria-label", "کاهش تعداد");

        decreaseButton.addEventListener("click", () => {

            changeQuantity(book.id, -1);

        });


        const quantity = document.createElement("span");

        quantity.textContent = toPersianNumber(item.quantity);


        const increaseButton = document.createElement("button");

        increaseButton.textContent = "+";

        increaseButton.setAttribute("aria-label", "افزایش تعداد");

        increaseButton.addEventListener("click", () => {

            changeQuantity(book.id, 1);

        });


        // دکمه حذف کتاب

        const removeButton = document.createElement("button");

        removeButton.className = "remove-button";

        removeButton.textContent = "حذف";

        removeButton.addEventListener("click", () => {

            removeFromCart(book.id);

        });


        controls.append(
            decreaseButton,
            quantity,
            increaseButton,
            removeButton
        );


        cartItem.append(information, controls);

        cartContainer.appendChild(cartItem);

    });

};


const clearCart = () => {

    if (cart.length === 0) {

        showToast("سبد خرید از قبل خالی است.");

        return;

    }

    cart = [];

    saveCart();

    renderCart();

    showToast("سبد خرید خالی شد.");

};


searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {

        renderBooks();

    }, 300);

});


// پاک کردن عبارت جستجو

clearSearchButton.addEventListener("click", () => {

    clearTimeout(searchTimer);

    searchInput.value = "";

    renderBooks();

});


// فیلتر دسته بندی

categoryFilter.addEventListener("change", () => {

    renderBooks();

});


// مرتب سازی

sortFilter.addEventListener("change", () => {

    renderBooks();

});


// بازنشانی تمام فیلترها

resetFiltersButton.addEventListener("click", () => {

    clearTimeout(searchTimer);

    searchInput.value = "";

    categoryFilter.value = "all";

    sortFilter.value = "default";

    renderBooks();

    showToast("فیلترها بازنشانی شدند.");

});



// خالی کردن سبد خرید

clearCartButton.addEventListener("click", clearCart);


// تلاش مجدد برای دریافت اطلاعات

retryButton.addEventListener("click", fetchBooks);



const initializeApp = async () => {

    renderCart();

    await fetchBooks();

    // پس از دریافت اطلاعات، سبد خرید نیز به روز می شود.

    renderCart();

};


// اجرای برنامه

initializeApp();